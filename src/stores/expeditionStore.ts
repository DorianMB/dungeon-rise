import { create } from 'zustand';
import type { ActiveExpeditionSave, ExpeditionState, RoomDefinition } from '../game/models/dungeon';
import type { CombatSpeed } from '../game/models/combat';
import { isDungeonUnlocked } from '../game/models/dungeon';
import { DUNGEONS, getTreasureReward } from '../data/dungeons';
import { MONSTERS } from '../data/monsters';
import { MONSTER_PASSIVE_ABILITIES } from '../data/monsterAbilities';
import { PLAYER } from '../data/player';
import { adjustedLootSale, adjustedMonsterGold, adjustedMonsterXp, adjustedPotionPrice, calculatePlayerStats } from '../game/formulas/stats';
import { CONSUMABLES, EQUIPMENT } from '../data/equipment';
import { generateRooms } from '../game/systems/exploration/dungeonGenerator';
import { createCombatant, predictCombatOutcome } from '../game/systems/combat/engine';
import { useCombatStore } from './combatStore';
import { LOOT_ITEMS, LOOT_TABLES } from '../data/loot';
import type { Inventory, LootDrop } from '../game/models/item';
import type { GuildUpgradeId } from '../game/models/guild';
import { addItems, inventoryValue } from '../game/systems/inventory/inventory';
import { rollLoot } from '../game/systems/loot/loot';
import { deleteSavedGame, getEncryptedSave, loadGame, saveGame, validateSaveFile } from '../services/save/saveService';
import { resaleValue } from '../game/systems/economy/transactions';
import { TALENTS } from '../data/talents';
import { canUnlockTalent, getAvailableTalentPoints, getLevelFromXp, getTalentBonuses, getUnlockedCombatSpeeds } from '../game/systems/progression/progression';
import { createEmptyGuildState, createEmptyGuildRewardPool, type GuildState } from '../game/models/guild';
import { GUILD_CREATION_COST, GUILD_UPGRADES, RECRUITMENT_REFRESH_COST_PER_RANK } from '../data/guild';
import { advanceGuildState, canAssignExplorer, generateRecruitmentSelection, getDungeonProgression, getGuildCapacity, getGuildDungeon, getExplorerProgression, getMissionDurationMs, makeExplorerState } from '../game/systems/guild/guild';
import { withGuildInitializationLock } from '../game/systems/guild/guildLeadership';
import { DEFAULT_AUTOMATION_SETTINGS, type AutomationSettings, type CombatPrediction } from '../game/models/automation';

const OFFLINE_PROGRESS_CAP_MS = 24 * 60 * 60 * 1000;
export interface OfflineProgressSummary {
  realElapsedMs: number;
  simulatedMs: number;
  capped: boolean;
  completedMissions: number;
  netGold: number;
  playerXp: number;
  lootValue: number;
  commissions: number;
  levelUps: Array<{ explorerId: string; name: string; fromLevel: number; toLevel: number }>;
}
let processedGuildTimeMs = Date.now();
let performingAutomationTransition = false;

interface ExpeditionStore {
  totalXp: number; gold: number; combatSpeed: CombatSpeed; completedDungeonIds: string[]; ownedEquipment: typeof PLAYER.initialState.ownedEquipment;
  equippedWeaponId: string; equippedArmorId: string; level: number; availableTalentPoints: number; unlockedTalents: string[];
  expedition: ExpeditionState | null; activeExpeditionMarker: ActiveExpeditionSave | null; expeditionAbandoned: boolean;
  guild: GuildState; guildWriterActive: boolean;
  guildProcessedAtMs: number; offlineProgressCalculating: boolean; offlineProgressError: string | null; offlineSummary: OfflineProgressSummary | null;
  automationSettings: AutomationSettings; automationArmed: boolean; automationNotice: string | null; automationPrediction: { roomIndex: number; prediction: CombatPrediction } | null; automationTransitionDueAt: number | null;
  needsSaveMigration: boolean;
  lastSavedAt: string | null; inventory: Inventory; consumables: Inventory; lastLoot: Inventory; lastLostLoot: Inventory; lootValue: number;
  hydrated: boolean; saveStatus: 'idle' | 'saving' | 'success' | 'error'; saveError: string | null;
  hydrate: () => Promise<void>; persist: () => Promise<boolean>; exportSave: () => Promise<string>; importSave: (serialized: string) => Promise<void>;
  resetProgress: () => Promise<void>; setCombatSpeed: (speed: CombatSpeed) => boolean; dismissExpeditionAbandoned: () => void;
  buyEquipment: (itemId: string) => boolean; unlockTalent: (talentId: string) => boolean; buyConsumable: (itemId: string) => boolean;
  useConsumable: (itemId: string) => ConsumableUseResult; equipEquipment: (itemId: string) => boolean; sellEquipment: (itemId: string) => boolean;
  sellLoot: (itemId: string, quantity: number) => boolean; sellAllLoot: () => boolean;
  startExpedition: (dungeonId: string, random?: () => number, automated?: boolean) => Promise<void>;
  resolveCombat: (result: 'victory' | 'defeat', currentHp: number, elapsedMs: number) => void;
  continueExpedition: () => void; collectTreasure: () => void; resolveTreasureRoom: () => void; returnToTown: () => void;
  setGuildWriterActive: (active: boolean) => void; advanceGuild: (deltaMs: number, random?: () => number) => void;
  prepareGuildLeadership: () => Promise<boolean>;
  foundGuild: () => boolean; ensureRecruitmentSelection: () => boolean; recruitExplorer: (candidateId: string) => boolean; refreshRecruitmentSelection: () => boolean;
  assignExplorer: (explorerId: string, dungeonId: string) => boolean; recallExplorer: (explorerId: string) => boolean;
  renameExplorer: (explorerId: string, name: string) => boolean; dismissExplorer: (explorerId: string) => boolean;
  claimExplorerRewards: (explorerId?: string) => boolean;
  upgradeGuild: (upgradeId: GuildUpgradeId) => boolean;
  syncGuildSnapshot: (guild: GuildState, guildProcessedAtMs?: number | null) => void;
  dismissOfflineSummary: () => void;
  canAutomateDungeon: (dungeonId: string) => boolean; updateAutomationSettings: (settings: Partial<AutomationSettings>) => void;
  armAutomation: () => boolean; stopAutomation: () => void; runAutomationTransition: (expeditionId: string, roomIndex: number) => void;
  resetFromExternalDeletion: () => void;
}
export type ConsumableUseResult = { ok: true; kind: 'healed'; amount: number } | { ok: true; kind: 'boost'; stat: 'attack' | 'defense'; amount: number } | { ok: false; reason: 'unavailable' | 'not-owned' | 'full-health' | 'already-active' };
function bonusesFor(state: Pick<ExpeditionStore, 'unlockedTalents'>) { return getTalentBonuses(state.unlockedTalents, TALENTS); }
function currentPlayerStats(state: Pick<ExpeditionStore, 'equippedWeaponId' | 'equippedArmorId' | 'unlockedTalents'>, temporary: { attack?: number; defense?: number } = {}) {
  return calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: state.equippedWeaponId, equippedArmorId: state.equippedArmorId }, EQUIPMENT, bonusesFor(state), temporary);
}
function isUnlocked(item: { unlockDungeonId?: string }, completedDungeonIds: readonly string[]): boolean { return !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId); }
function hasActiveExpedition(state: Pick<ExpeditionStore, 'expedition'>): boolean { return state.expedition !== null && state.expedition.phase !== 'result'; }
function consumeOne(inventory: Inventory, itemId: string): Inventory { return inventory.flatMap((entry) => entry.itemId !== itemId ? [entry] : entry.quantity > 1 ? [{ ...entry, quantity: entry.quantity - 1 }] : []); }
function treasureTable(drop: LootDrop) { return { id: 'treasure-room', entries: [...drop.guaranteed.map((entry) => ({ ...entry, chance: 1 })), ...drop.bonus] }; }
let hydrationPromise: Promise<void> | null = null;
let latestPersistRequest = 0;
const guildUpgradePurchasesInFlight = new Set<GuildUpgradeId>();
const markerFromExpedition = (expedition: ExpeditionState): ActiveExpeditionSave => ({ id: expedition.id, dungeonId: expedition.dungeonId, completedRooms: expedition.completedRooms, temporaryGold: expedition.temporaryGold, loot: expedition.loot, earnedXp: expedition.earnedXp, activeElapsedMs: expedition.activeElapsedMs });
const markerFromState = (state: ExpeditionStore): ActiveExpeditionSave | null => state.expedition && state.expedition.phase !== 'result' ? markerFromExpedition(state.expedition) : state.activeExpeditionMarker;
const initialRoomState = (id: string, dungeonId: string, rooms: RoomDefinition[], currentHp: number): ExpeditionState => ({ id, dungeonId, rooms, currentRoomIndex: 0, completedRooms: 0, defeatedMonsters: 0, temporaryGold: 0, earnedXp: 0, startedAt: Date.now(), activeElapsedMs: 0, currentHp, phase: 'room', securedGold: 0, lostGold: 0, loot: [], currentRoomLoot: [], roomHealingMessages: [], currentRoomGoldReward: 0, currentRoomXpReward: 0, temporaryAttackBonus: 0, temporaryDefenseBonus: 0 });
function summarizeOfflineProgress(before: GuildState, after: GuildState, realElapsedMs: number, simulatedMs: number): OfflineProgressSummary | null {
  const previous = new Map(before.explorers.map((explorer) => [explorer.id, explorer]));
  const levelUps: OfflineProgressSummary['levelUps'] = [];
  let completedMissions = 0;
  let netGold = 0;
  let playerXp = 0;
  let lootValue = 0;
  let commissions = 0;
  for (const explorer of after.explorers) {
    const prior = previous.get(explorer.id);
    if (!prior) continue;
    completedMissions += explorer.pending.completedMissions - prior.pending.completedMissions;
    netGold += explorer.pending.netGold - prior.pending.netGold;
    playerXp += explorer.pending.xp - prior.pending.xp;
    commissions += explorer.pending.commissionPaid - prior.pending.commissionPaid;
    lootValue += inventoryValue(explorer.pending.loot, LOOT_ITEMS) - inventoryValue(prior.pending.loot, LOOT_ITEMS);
    const fromLevel = getExplorerProgression(prior).level;
    const toLevel = getExplorerProgression(explorer).level;
    if (toLevel > fromLevel) levelUps.push({ explorerId: explorer.id, name: explorer.name, fromLevel, toLevel });
  }
  if (completedMissions === 0) return null;
  return { realElapsedMs, simulatedMs, capped: realElapsedMs > OFFLINE_PROGRESS_CAP_MS, completedMissions, netGold, playerXp, lootValue, commissions, levelUps };
}
function combineOfflineSummaries(previous: OfflineProgressSummary | null, next: OfflineProgressSummary | null): OfflineProgressSummary | null {
  if (!previous) return next;
  if (!next) return previous;
  const levelUps = new Map(previous.levelUps.map((entry) => [entry.explorerId, { ...entry }]));
  for (const entry of next.levelUps) {
    const existing = levelUps.get(entry.explorerId);
    levelUps.set(entry.explorerId, existing ? { ...existing, toLevel: entry.toLevel } : entry);
  }
  const realElapsedMs = previous.realElapsedMs + next.realElapsedMs;
  return { realElapsedMs, simulatedMs: Math.min(OFFLINE_PROGRESS_CAP_MS, previous.simulatedMs + next.simulatedMs), capped: previous.capped || next.capped || realElapsedMs > OFFLINE_PROGRESS_CAP_MS, completedMissions: previous.completedMissions + next.completedMissions, netGold: previous.netGold + next.netGold, playerXp: previous.playerXp + next.playerXp, lootValue: previous.lootValue + next.lootValue, commissions: previous.commissions + next.commissions, levelUps: [...levelUps.values()] };
}
function encounterForRoom(room: RoomDefinition) {
  if (room.type === 'treasure') return undefined;
  const monster = room.monsterId ? MONSTERS.find((item) => item.id === room.monsterId) : undefined;
  if (!monster) throw new Error(`Unknown monster id "${room.monsterId ?? ''}" in dungeon room ${room.index + 1}.`);
  return monster;
}
function startRoomCombat(state: ExpeditionStore, expedition: ExpeditionState, room: RoomDefinition): void {
  const monster = encounterForRoom(room); if (!monster) return;
  const talents = bonusesFor(state);
  const stats = currentPlayerStats(state, { attack: expedition.temporaryAttackBonus, defense: expedition.temporaryDefenseBonus });
  useCombatStore.getState().startCombat(
    createCombatant('player', stats, expedition.currentHp), createCombatant(monster.id, monster.stats), 'Explorer', monster.name,
    { isBoss: room.type === 'boss', bossAttackBonus: talents.bossAttack, openingStrikeDamage: talents.openingStrikeDamage, firstHitReduction: talents.firstHitReduction, bossDamageReduction: talents.bossDamageReduction, regularDamageReduction: talents.regularDamageReduction, enemyAttackIntervalIncrease: talents.enemyAttackIntervalIncrease, enemyPassives: monster.passiveIds.map((id) => MONSTER_PASSIVE_ABILITIES[id]) },
    state.combatSpeed,
    getUnlockedCombatSpeeds(state.unlockedTalents, TALENTS),
  );
}
function rulesForRoom(state: ExpeditionStore, room: RoomDefinition) {
  const monster = encounterForRoom(room);
  if (!monster) return undefined;
  const talents = bonusesFor(state);
  return { monster, rules: { isBoss: room.type === 'boss', bossAttackBonus: talents.bossAttack, openingStrikeDamage: talents.openingStrikeDamage, firstHitReduction: talents.firstHitReduction, bossDamageReduction: talents.bossDamageReduction, regularDamageReduction: talents.regularDamageReduction, enemyAttackIntervalIncrease: talents.enemyAttackIntervalIncrease, enemyPassives: monster.passiveIds.map((id) => MONSTER_PASSIVE_ABILITIES[id]) } };
}
function predictRoom(state: ExpeditionStore, expedition: ExpeditionState, room: RoomDefinition, currentHp: number): CombatPrediction {
  try {
    const setup = rulesForRoom(state, room);
    if (!setup) return { status: 'unavailable', reason: 'The next room has no valid combat encounter.' };
    const stats = currentPlayerStats(state, { attack: expedition.temporaryAttackBonus, defense: expedition.temporaryDefenseBonus });
    return predictCombatOutcome(createCombatant('player', stats, currentHp), createCombatant(setup.monster.id, setup.monster.stats), setup.rules, { player: 'Explorer', enemy: setup.monster.name });
  } catch (error) {
    return { status: 'unavailable', reason: error instanceof Error ? error.message : 'The combat state could not be simulated.' };
  }
}
export const useExpeditionStore = create<ExpeditionStore>((set, get) => ({
  totalXp: PLAYER.initialState.totalXp, gold: PLAYER.initialState.gold, combatSpeed: 1, completedDungeonIds: [...PLAYER.initialState.completedDungeonIds], ownedEquipment: PLAYER.initialState.ownedEquipment,
  equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, level: PLAYER.initialState.level, availableTalentPoints: PLAYER.initialState.availableTalentPoints, unlockedTalents: PLAYER.initialState.unlockedTalents,
  guild: createEmptyGuildState(), guildWriterActive: false,
  guildProcessedAtMs: processedGuildTimeMs, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: false,
  automationSettings: DEFAULT_AUTOMATION_SETTINGS, automationArmed: false, automationNotice: null, automationPrediction: null, automationTransitionDueAt: null,
  expedition: null, activeExpeditionMarker: null, expeditionAbandoned: false, lastSavedAt: null, inventory: [], consumables: [], lastLoot: [], lastLostLoot: [], lootValue: 0,
  hydrated: false, saveStatus: 'idle', saveError: null,
  hydrate: () => {
    if (hydrationPromise) return hydrationPromise;
    hydrationPromise = (async () => {
      try {
        const save = await loadGame();
        const startupNow = Date.now();
        if (!save) {
          processedGuildTimeMs = startupNow;
          set({ guildProcessedAtMs: startupNow, automationSettings: DEFAULT_AUTOMATION_SETTINGS, automationArmed: false, automationNotice: null, automationPrediction: null, automationTransitionDueAt: null, hydrated: true, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: false, saveError: null });
          return;
        }
        const level = getLevelFromXp(save.totalXp); const unlockedTalents = [...new Set(save.unlockedTalents)];
        const availableTalentPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS);
        const allowedSpeeds = getUnlockedCombatSpeeds(unlockedTalents, TALENTS);
        const combatSpeed = allowedSpeeds.includes(save.combatSpeed) ? save.combatSpeed : 1;
        const pointIsValid = save.guildProcessedAtMs !== null && Number.isSafeInteger(save.guildProcessedAtMs) && save.guildProcessedAtMs >= 0 && save.guildProcessedAtMs <= startupNow;
        processedGuildTimeMs = pointIsValid ? (save.guildProcessedAtMs ?? startupNow) : startupNow;
        set({ gold: save.gold, totalXp: save.totalXp, combatSpeed, inventory: save.inventory, consumables: save.consumables, completedDungeonIds: save.completedDungeonIds, ownedEquipment: save.ownedEquipment, equippedWeaponId: save.equippedWeaponId, equippedArmorId: save.equippedArmorId, level, availableTalentPoints, unlockedTalents, guild: save.guild, guildProcessedAtMs: processedGuildTimeMs, automationSettings: save.automationSettings, automationArmed: false, automationNotice: null, automationPrediction: null, automationTransitionDueAt: null, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: save.schemaVersion !== 10, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: save.activeExpedition !== null, lastSavedAt: save.savedAt });
        useCombatStore.getState().setAllowedSpeeds(allowedSpeeds);
        useCombatStore.getState().selectSpeed(combatSpeed);
        const locked = await withGuildInitializationLock(async () => {
          const latestSave = await loadGame() ?? save;
          const calculationStartedAt = Date.now();
          const latestLevel = getLevelFromXp(latestSave.totalXp);
          const latestTalents = [...new Set(latestSave.unlockedTalents)];
          const latestAvailablePoints = getAvailableTalentPoints(latestLevel, latestTalents, TALENTS);
          const latestAllowedSpeeds = getUnlockedCombatSpeeds(latestTalents, TALENTS);
          const latestCombatSpeed = latestAllowedSpeeds.includes(latestSave.combatSpeed) ? latestSave.combatSpeed : 1;
          const validPoint = latestSave.guildProcessedAtMs !== null && Number.isSafeInteger(latestSave.guildProcessedAtMs) && latestSave.guildProcessedAtMs >= 0 && latestSave.guildProcessedAtMs <= calculationStartedAt;
          if (validPoint && latestSave.guildProcessedAtMs !== null && calculationStartedAt > latestSave.guildProcessedAtMs) {
            set({ offlineProgressCalculating: true });
            await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
          }
          const now = Date.now();
          const realElapsedMs = validPoint ? Math.max(0, now - (latestSave.guildProcessedAtMs ?? now)) : 0;
          const simulatedMs = Math.min(realElapsedMs, OFFLINE_PROGRESS_CAP_MS);
          const advancedGuild = advanceGuildState(latestSave.guild, simulatedMs);
          processedGuildTimeMs = now;
          const offlineSummary = summarizeOfflineProgress(latestSave.guild, advancedGuild, realElapsedMs, simulatedMs);
          set({ gold: latestSave.gold, totalXp: latestSave.totalXp, combatSpeed: latestCombatSpeed, inventory: latestSave.inventory, consumables: latestSave.consumables, completedDungeonIds: latestSave.completedDungeonIds, ownedEquipment: latestSave.ownedEquipment, equippedWeaponId: latestSave.equippedWeaponId, equippedArmorId: latestSave.equippedArmorId, level: latestLevel, availableTalentPoints: latestAvailablePoints, unlockedTalents: latestTalents, guild: advancedGuild, guildProcessedAtMs: now, offlineSummary, offlineProgressCalculating: realElapsedMs > 0, offlineProgressError: null, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: latestSave.activeExpedition !== null, lastSavedAt: latestSave.savedAt });
          useCombatStore.getState().setAllowedSpeeds(latestAllowedSpeeds);
          useCombatStore.getState().selectSpeed(latestCombatSpeed);
          const needsWrite = latestSave.schemaVersion !== 10 || !validPoint || realElapsedMs > 0 || latestSave.activeExpedition !== null;
          if (needsWrite && !await get().persist()) throw new Error(get().saveError ?? 'Unable to save offline progression.');
          set({ offlineProgressCalculating: false, offlineProgressError: null });
        });
        if (!locked.acquired) {
          processedGuildTimeMs = pointIsValid ? (save.guildProcessedAtMs ?? startupNow) : startupNow;
          set({ guildProcessedAtMs: processedGuildTimeMs, offlineSummary: null, offlineProgressCalculating: false, offlineProgressError: null, needsSaveMigration: save.schemaVersion !== 10 });
        }
        set({ hydrated: true });
      } catch (error) {
        hydrationPromise = null;
        set({ hydrated: false, offlineProgressCalculating: false, offlineProgressError: null, saveStatus: 'error', saveError: error instanceof Error ? error.message : 'Unable to load save.' });
        throw error;
      }
    })();
    return hydrationPromise;
  },
  startExpedition: async (dungeonId, random, automated = false) => {
    const state = get();
    if (state.activeExpeditionMarker || state.expedition?.phase === 'room' || state.expedition?.phase === 'decision') return;
    const dungeon = DUNGEONS.find((item) => item.id === dungeonId);
    if (!dungeon || !isDungeonUnlocked(dungeon, state.completedDungeonIds)) return;
    if (automated && (!state.completedDungeonIds.includes(dungeonId) || !state.unlockedTalents.includes('auto-advance') || !state.automationSettings.autoAdvance)) {
      set({ automationNotice: !state.completedDungeonIds.includes(dungeonId) ? 'Automation requires a personally completed dungeon.' : !state.unlockedTalents.includes('auto-advance') ? 'Unlock Auto Advance to automate expeditions.' : 'Enable Auto Advance in Automation Settings first.' });
      return;
    }
    const rooms = generateRooms(dungeon, random); const stats = currentPlayerStats(state);
    const expedition = initialRoomState(crypto.randomUUID(), dungeon.id, rooms, stats.maxHp);
    let initialPrediction: { roomIndex: number; prediction: CombatPrediction } | null = null;
    if (automated && state.automationSettings.avoidPredictedDefeat && state.unlockedTalents.includes('safe-passage')) {
      let hp = stats.maxHp;
      const predictionRoom = rooms.find((room) => room.type !== 'treasure');
      if (predictionRoom) {
        for (const room of rooms) {
          if (room === predictionRoom) break;
          if (room.type === 'treasure') hp = Math.min(stats.maxHp, hp + bonusesFor(state).treasureHealing);
        }
        const prediction = predictRoom(state, expedition, predictionRoom, hp);
        initialPrediction = { roomIndex: predictionRoom.index, prediction };
        if (prediction.status !== 'victory') {
          set({ automationNotice: prediction.status === 'defeat' ? `Automated start refused: predicted defeat in Room ${predictionRoom.index + 1}.` : `Automated start refused: prediction unavailable. ${prediction.reason}` , automationPrediction: initialPrediction, automationArmed: false, automationTransitionDueAt: null });
          return;
        }
      }
    }
    set({ activeExpeditionMarker: markerFromExpedition(expedition) });
    if (!await get().persist()) { set({ activeExpeditionMarker: null, automationArmed: false, automationTransitionDueAt: null }); return; }
    set({ expedition, activeExpeditionMarker: null, automationArmed: automated, automationNotice: null, automationPrediction: initialPrediction, automationTransitionDueAt: null });
    const first = rooms[0];
    if (first.type === 'treasure') get().resolveTreasureRoom(); else startRoomCombat(get(), expedition, first);
  },
  resolveCombat: (result, currentHp, elapsedMs) => {
    const state = get(); const expedition = state.expedition;
    if (!expedition || expedition.phase !== 'room') return;
    const room = expedition.rooms[expedition.currentRoomIndex]; if (room.type === 'treasure') return;
    const target = encounterForRoom(room); if (!target) return;
    const victory = result === 'victory'; const talents = bonusesFor(state);
    const earnedXp = victory ? adjustedMonsterXp(target.xpReward, talents.xpPerKill) : 0;
    const tempGold = victory ? adjustedMonsterGold(target.goldReward, talents.goldPerKill, talents.goldRewardIncrease) : 0;
    const drops = victory ? rollLoot(LOOT_TABLES[target.id], Math.random, talents.lootChanceIncrease) : [];
    const expeditionLoot = addItems(expedition.loot, drops);
    const victoryHeal = victory && !target.isBoss ? Math.min(talents.victoryHealing, Math.max(0, currentPlayerStats(state).maxHp - currentHp)) : 0;
    const healedHp = Math.min(currentPlayerStats(state).maxHp, currentHp + victoryHeal);
    const roomHealingMessages = victoryHeal > 0 ? [...expedition.roomHealingMessages, `Second Wind: Restored ${victoryHeal} HP`] : expedition.roomHealingMessages;
    const updated = { ...expedition, loot: expeditionLoot, currentRoomLoot: drops, currentHp: healedHp, roomHealingMessages, currentRoomGoldReward: tempGold, currentRoomXpReward: earnedXp, activeElapsedMs: expedition.activeElapsedMs + elapsedMs, completedRooms: victory ? expedition.completedRooms + 1 : expedition.completedRooms, defeatedMonsters: victory ? expedition.defeatedMonsters + 1 : expedition.defeatedMonsters, temporaryGold: expedition.temporaryGold + tempGold, earnedXp: expedition.earnedXp + earnedXp };
    const totalXp = state.totalXp + earnedXp; const level = getLevelFromXp(totalXp); const availableTalentPoints = getAvailableTalentPoints(level, state.unlockedTalents, TALENTS);
    const completedDungeonIds = victory && room.type === 'boss' ? [...new Set([...state.completedDungeonIds, expedition.dungeonId])] : state.completedDungeonIds;
    const previousDungeonRank = getDungeonProgression(state.completedDungeonIds).highestRank;
    const nextDungeonRank = getDungeonProgression(completedDungeonIds).highestRank;
    const guild = state.guild.founded && state.guild.recruitmentSelection && nextDungeonRank > previousDungeonRank && nextDungeonRank > state.guild.recruitmentSelection.dungeonRank
      ? { ...state.guild, revision: state.guild.revision + 1, recruitmentSelection: generateRecruitmentSelection(nextDungeonRank) }
      : state.guild;
    if (!victory) {
      set({ expedition: { ...updated, phase: 'result', result: 'failed', lostGold: updated.temporaryGold, temporaryGold: 0, temporaryAttackBonus: 0, temporaryDefenseBonus: 0 }, activeExpeditionMarker: null, lastLostLoot: expeditionLoot, lootValue: adjustedLootSale(inventoryValue(expeditionLoot, LOOT_ITEMS), talents.lootSaleIncrease), totalXp, level, availableTalentPoints, automationArmed: false, automationTransitionDueAt: null });
    } else if (room.type === 'boss') {
      set({ expedition: { ...updated, phase: 'result', result: 'completed', securedGold: updated.temporaryGold, temporaryGold: 0, temporaryAttackBonus: 0, temporaryDefenseBonus: 0 }, activeExpeditionMarker: null, inventory: addItems(state.inventory, expeditionLoot), lastLoot: expeditionLoot, lootValue: adjustedLootSale(inventoryValue(expeditionLoot, LOOT_ITEMS), talents.lootSaleIncrease), totalXp, level, availableTalentPoints, gold: state.gold + updated.temporaryGold, completedDungeonIds, guild, automationArmed: false, automationTransitionDueAt: null });
    } else set({ expedition: { ...updated, phase: 'decision' }, totalXp, level, availableTalentPoints, automationTransitionDueAt: state.automationArmed ? performance.now() + 1_000 : null });
    void get().persist(); useCombatStore.getState().reset();
  },
  resolveTreasureRoom: () => {
    const state = get(); const expedition = state.expedition;
    if (!expedition || expedition.phase !== 'room' || expedition.rooms[expedition.currentRoomIndex]?.type !== 'treasure') return;
    const talents = bonusesFor(state);
    const reward = getTreasureReward(expedition.dungeonId);
    const baseDrops = rollLoot(treasureTable(reward), Math.random, talents.lootChanceIncrease);
    const extraTreasureItems = talents.treasureItems.map((item) => ({ itemId: item.itemId, quantity: item.quantity }));
    const drops = addItems(baseDrops, extraTreasureItems);
    const restingHeal = Math.min(talents.treasureHealing, Math.max(0, currentPlayerStats(state).maxHp - expedition.currentHp));
    const roomHealingMessages = restingHeal > 0 ? [...expedition.roomHealingMessages, `Resting Place: Restored ${restingHeal} HP`] : expedition.roomHealingMessages;
    set({ expedition: { ...expedition, loot: addItems(expedition.loot, drops), currentRoomLoot: drops, currentHp: expedition.currentHp + restingHeal, roomHealingMessages, currentRoomGoldReward: reward.goldReward, currentRoomXpReward: 0, temporaryGold: expedition.temporaryGold + reward.goldReward, completedRooms: expedition.completedRooms + 1, phase: 'decision' }, automationTransitionDueAt: state.automationArmed ? performance.now() + 1_000 : null });
    void get().persist();
  },
  collectTreasure: () => get().resolveTreasureRoom(),
  continueExpedition: () => {
    const current = get(); const expedition = current.expedition; if (!expedition || expedition.phase !== 'decision') return;
    if (current.automationArmed && !performingAutomationTransition) set({ automationArmed: false, automationTransitionDueAt: null, automationNotice: null });
    const nextIndex = expedition.currentRoomIndex + 1; const room = expedition.rooms[nextIndex]; if (!room) return;
    const next = { ...expedition, currentRoomIndex: nextIndex, phase: 'room' as const, roomHealingMessages: [], currentRoomGoldReward: 0, currentRoomXpReward: 0 };
    set({ expedition: next });
    if (room.type === 'treasure') get().resolveTreasureRoom(); else startRoomCombat(get(), next, room);
  },
  returnToTown: () => {
    const state = get(); const expedition = state.expedition; if (!expedition || expedition.phase !== 'decision') return;
    if (state.automationArmed && !performingAutomationTransition) set({ automationArmed: false, automationTransitionDueAt: null, automationNotice: null });
    const securedGold = expedition.temporaryGold;
    set({ gold: state.gold + securedGold, inventory: addItems(state.inventory, expedition.loot), lastLoot: expedition.loot, lootValue: adjustedLootSale(inventoryValue(expedition.loot, LOOT_ITEMS), bonusesFor(state).lootSaleIncrease), activeExpeditionMarker: null, expedition: { ...expedition, phase: 'result', result: 'ended', securedGold, temporaryGold: 0, currentHp: currentPlayerStats(state).maxHp, temporaryAttackBonus: 0, temporaryDefenseBonus: 0 }, automationArmed: false, automationTransitionDueAt: null });
    useCombatStore.getState().reset(); void get().persist();
  },
  buyEquipment: (itemId) => { const state = get(); const item = EQUIPMENT.find((entry) => entry.id === itemId); if (!item || item.purchasePrice === null || !isUnlocked(item, state.completedDungeonIds) || hasActiveExpedition(state) || state.ownedEquipment.some((entry) => entry.itemId === itemId) || state.gold < item.purchasePrice) return false; set({ gold: state.gold - item.purchasePrice, ownedEquipment: [...state.ownedEquipment, { itemId, purchasePrice: item.purchasePrice }] }); void get().persist(); return true; },
  unlockTalent: (talentId) => {
    const state = get(); if (state.expedition && state.expedition.phase !== 'result') return false;
    const level = getLevelFromXp(state.totalXp); const availableTalentPoints = getAvailableTalentPoints(level, state.unlockedTalents, TALENTS);
    if (!canUnlockTalent(talentId, state.unlockedTalents, availableTalentPoints, TALENTS)) return false;
    const unlockedTalents = [...state.unlockedTalents, talentId]; const remainingPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS);
    const stats = currentPlayerStats({ ...state, unlockedTalents });
    useCombatStore.getState().setAllowedSpeeds(getUnlockedCombatSpeeds(unlockedTalents, TALENTS));
    set({ unlockedTalents, level, availableTalentPoints: remainingPoints, expedition: state.expedition?.phase === 'result' ? { ...state.expedition, currentHp: stats.maxHp } : state.expedition });
    void get().persist(); return true;
  },
  buyConsumable: (itemId) => { const state = get(); const item = CONSUMABLES.find((entry) => entry.id === itemId); if (!item || !isUnlocked(item, state.completedDungeonIds) || hasActiveExpedition(state)) return false; const cost = adjustedPotionPrice(item.purchasePrice, bonusesFor(state).potionPriceReduction); if (state.gold < cost) return false; set({ gold: state.gold - cost, consumables: addItems(state.consumables, [{ itemId, quantity: 1 }]) }); void get().persist(); return true; },
  useConsumable: (itemId) => {
    const state = get(); const item = CONSUMABLES.find((entry) => entry.id === itemId); const expedition = state.expedition;
    if (!item || !expedition || expedition.phase !== 'decision' || expedition.currentHp <= 0) return { ok: false, reason: 'unavailable' };
    const owned = state.consumables.find((entry) => entry.itemId === itemId);
    if (!owned || owned.quantity < 1) return { ok: false, reason: 'not-owned' };
    let updated = expedition;
    let result: ConsumableUseResult;
    if (item.effect === 'heal') {
      const maxHp = currentPlayerStats(state).maxHp;
      if (expedition.currentHp >= maxHp) return { ok: false, reason: 'full-health' };
      const restored = Math.min(item.healing + bonusesFor(state).potionHealing, maxHp - expedition.currentHp);
      updated = { ...expedition, currentHp: expedition.currentHp + restored, roomHealingMessages: [...expedition.roomHealingMessages, `${item.name}: Restored ${restored} HP`] };
      result = { ok: true, kind: 'healed', amount: restored };
    } else if (item.effect === 'attack-boost') {
      if (expedition.temporaryAttackBonus > 0) return { ok: false, reason: 'already-active' };
      updated = { ...expedition, temporaryAttackBonus: item.amount };
      result = { ok: true, kind: 'boost', stat: 'attack', amount: item.amount };
    } else {
      if (expedition.temporaryDefenseBonus > 0) return { ok: false, reason: 'already-active' };
      updated = { ...expedition, temporaryDefenseBonus: item.amount };
      result = { ok: true, kind: 'boost', stat: 'defense', amount: item.amount };
    }
    set({ consumables: consumeOne(state.consumables, itemId), expedition: updated, ...(state.automationArmed ? { automationArmed: false, automationTransitionDueAt: null, automationNotice: 'Automation stopped by a manual action.' } : {}) });
    void get().persist();
    return result;
  },
  equipEquipment: (itemId) => { const state = get(); const item = EQUIPMENT.find((entry) => entry.id === itemId); if (!item || hasActiveExpedition(state) || !state.ownedEquipment.some((entry) => entry.itemId === itemId)) return false; set(item.slot === 'weapon' ? { equippedWeaponId: itemId } : { equippedArmorId: itemId }); void get().persist(); return true; },
  sellEquipment: (itemId) => { const state = get(); const owned = state.ownedEquipment.find((entry) => entry.itemId === itemId); if (!owned || owned.purchasePrice === null || itemId === state.equippedWeaponId || itemId === state.equippedArmorId || hasActiveExpedition(state)) return false; set({ ownedEquipment: state.ownedEquipment.filter((entry) => entry.itemId !== itemId), gold: state.gold + resaleValue(owned.purchasePrice) }); void get().persist(); return true; },
  sellLoot: (itemId, quantity) => {
    const state = get(); const entry = state.inventory.find((item) => item.itemId === itemId); const definition = LOOT_ITEMS.find((item) => item.id === itemId);
    if (!entry || !definition || !Number.isInteger(quantity) || quantity < 1 || quantity > entry.quantity || hasActiveExpedition(state)) return false;
    const inventory = state.inventory.flatMap((item) => item.itemId !== itemId ? [item] : item.quantity > quantity ? [{ ...item, quantity: item.quantity - quantity }] : []);
    const value = adjustedLootSale(definition.sellPrice * quantity, bonusesFor(state).lootSaleIncrease);
    set({ inventory, gold: state.gold + value }); void get().persist(); return true;
  },
  sellAllLoot: () => { const state = get(); if (!state.inventory.length || hasActiveExpedition(state)) return false; const value = adjustedLootSale(inventoryValue(state.inventory, LOOT_ITEMS), bonusesFor(state).lootSaleIncrease); set({ inventory: [], gold: state.gold + value }); void get().persist(); return true; },
  setGuildWriterActive: (active) => set({ guildWriterActive: active }),
  prepareGuildLeadership: async () => {
    const current = get();
    if (current.lastSavedAt === null && !current.guild.founded) {
      processedGuildTimeMs = Date.now();
      set({ guildProcessedAtMs: processedGuildTimeMs, offlineProgressError: null });
      return true;
    }
    const calculationStartedAt = Date.now();
    const oldPoint = processedGuildTimeMs;
    const pointIsValid = Number.isSafeInteger(oldPoint) && oldPoint >= 0 && oldPoint <= calculationStartedAt;
    try {
      if (!pointIsValid || calculationStartedAt > oldPoint || current.saveStatus === 'error') {
        set({ offlineProgressCalculating: true, offlineProgressError: null });
        await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      }
      const now = Date.now();
      const realElapsedMs = pointIsValid ? Math.max(0, now - oldPoint) : 0;
      const simulatedMs = Math.min(realElapsedMs, OFFLINE_PROGRESS_CAP_MS);
      const before = get().guild;
      const after = advanceGuildState(before, simulatedMs);
      const offlineSummary = combineOfflineSummaries(get().offlineSummary, summarizeOfflineProgress(before, after, realElapsedMs, simulatedMs));
      processedGuildTimeMs = now;
      const needsWrite = realElapsedMs > 0 || !pointIsValid || get().saveStatus === 'error' || get().needsSaveMigration;
      set({ guild: after, guildProcessedAtMs: now, offlineSummary, offlineProgressCalculating: needsWrite, offlineProgressError: null });
      const saved = !needsWrite || await get().persist();
      if (!saved) set({ offlineProgressError: get().saveError ?? 'Unable to save offline progression.' });
      else set({ offlineProgressError: null });
      return saved;
    } catch (error) {
      set({ offlineProgressError: error instanceof Error ? error.message : 'Unable to calculate offline progression.' });
      return false;
    } finally { set({ offlineProgressCalculating: false }); }
  },
  advanceGuild: (deltaMs, random = Math.random) => {
    const state = get();
    if (!state.guildWriterActive || !Number.isFinite(deltaMs) || deltaMs <= 0) return;
    const processedDeltaMs = Math.floor(deltaMs);
    if (processedDeltaMs <= 0) return;
    processedGuildTimeMs += processedDeltaMs;
    const guild = advanceGuildState(state.guild, processedDeltaMs, random);
    if (guild !== state.guild) set({ guild, guildProcessedAtMs: processedGuildTimeMs });
  },
  foundGuild: () => {
    const state = get();
    if (!state.guildWriterActive || state.guild.founded || hasActiveExpedition(state) || !state.completedDungeonIds.includes('abandoned-mines') || state.gold < GUILD_CREATION_COST) return false;
    set({ gold: state.gold - GUILD_CREATION_COST, guild: { ...state.guild, founded: true, revision: state.guild.revision + 1 } });
    void get().persist();
    return true;
  },
  ensureRecruitmentSelection: () => {
    const state = get();
    if (!state.guildWriterActive || !state.guild.founded) return false;
    const dungeonRank = getDungeonProgression(state.completedDungeonIds).highestRank;
    if (dungeonRank < 3) return false;
    if (state.guild.recruitmentSelection && state.guild.recruitmentSelection.dungeonRank >= dungeonRank) return true;
    set({ guild: { ...state.guild, revision: state.guild.revision + 1, recruitmentSelection: generateRecruitmentSelection(dungeonRank) } });
    void get().persist();
    return true;
  },
  recruitExplorer: (candidateId) => {
    const state = get(); const selection = state.guild.recruitmentSelection;
    const candidate = selection?.candidates.find((entry) => entry.id === candidateId);
    const capacity = getGuildCapacity(state.completedDungeonIds);
    const dungeonRank = getDungeonProgression(state.completedDungeonIds).highestRank;
    if (!state.guildWriterActive || !state.guild.founded || hasActiveExpedition(state) || !selection || selection.dungeonRank !== dungeonRank || !candidate || state.guild.explorers.some((explorer) => explorer.id === candidateId) || state.guild.explorers.length >= capacity || state.gold < candidate.recruitmentCost) return false;
    const nextSelection = generateRecruitmentSelection(dungeonRank);
    set({ gold: state.gold - candidate.recruitmentCost, guild: { ...state.guild, revision: state.guild.revision + 1, explorers: [...state.guild.explorers, makeExplorerState(candidate)], recruitmentSelection: nextSelection } });
    void get().persist();
    return true;
  },
  refreshRecruitmentSelection: () => {
    const state = get(); const selection = state.guild.recruitmentSelection;
    const dungeonRank = getDungeonProgression(state.completedDungeonIds).highestRank;
    const capacity = getGuildCapacity(state.completedDungeonIds);
    const cost = RECRUITMENT_REFRESH_COST_PER_RANK * dungeonRank;
    if (!state.guildWriterActive || !state.guild.founded || hasActiveExpedition(state) || !selection || selection.dungeonRank !== dungeonRank || state.guild.explorers.length >= capacity || state.gold < cost) return false;
    set({ gold: state.gold - cost, guild: { ...state.guild, revision: state.guild.revision + 1, recruitmentSelection: generateRecruitmentSelection(dungeonRank) } });
    void get().persist();
    return true;
  },
  assignExplorer: (explorerId, dungeonId) => {
    const state = get(); const explorer = state.guild.explorers.find((entry) => entry.id === explorerId);
    if (!state.guildWriterActive || !state.guild.founded || hasActiveExpedition(state) || !explorer || !getGuildDungeon(dungeonId) || !canAssignExplorer({ explorationPower: getExplorerProgression(explorer, state.guild.upgrades).effectivePower }, dungeonId, state.completedDungeonIds).ok) return false;
    set({ guild: { ...state.guild, revision: state.guild.revision + 1, explorers: state.guild.explorers.map((entry) => entry.id === explorerId ? { ...entry, status: 'exploring', dungeonId, missionElapsedMs: 0 } : entry) } });
    void get().persist();
    return true;
  },
  recallExplorer: (explorerId) => {
    const state = get(); const explorer = state.guild.explorers.find((entry) => entry.id === explorerId);
    if (!state.guildWriterActive || !explorer || explorer.status !== 'exploring' || hasActiveExpedition(state)) return false;
    set({ guild: { ...state.guild, revision: state.guild.revision + 1, explorers: state.guild.explorers.map((entry) => entry.id === explorerId ? { ...entry, status: 'idle', dungeonId: null, missionElapsedMs: 0 } : entry) } });
    void get().persist();
    return true;
  },
  renameExplorer: (explorerId, name) => {
    const state = get(); const explorer = state.guild.explorers.find((entry) => entry.id === explorerId);
    const trimmed = name.trim();
    if (!state.guildWriterActive || !explorer || hasActiveExpedition(state) || trimmed.length < 1 || trimmed.length > 30 || /[\u0000-\u001F\u007F-\u009F]/.test(trimmed)) return false;
    if (explorer.name === trimmed) return true;
    set({ guild: { ...state.guild, revision: state.guild.revision + 1, explorers: state.guild.explorers.map((entry) => entry.id === explorerId ? { ...entry, name: trimmed } : entry) } });
    void get().persist();
    return true;
  },
  dismissExplorer: (explorerId) => {
    const state = get(); const explorer = state.guild.explorers.find((entry) => entry.id === explorerId);
    if (!state.guildWriterActive || !explorer || hasActiveExpedition(state)) return false;
    const totalXp = state.totalXp + explorer.pending.xp;
    const level = getLevelFromXp(totalXp);
    set({
      guild: { ...state.guild, revision: state.guild.revision + 1, explorers: state.guild.explorers.filter((entry) => entry.id !== explorerId) },
      gold: state.gold + explorer.pending.netGold,
      totalXp,
      level,
      availableTalentPoints: getAvailableTalentPoints(level, state.unlockedTalents, TALENTS),
      inventory: addItems(state.inventory, explorer.pending.loot),
    });
    void get().persist();
    return true;
  },
  claimExplorerRewards: (explorerId) => {
    const state = get();
    if (!state.guildWriterActive || !state.guild.founded || hasActiveExpedition(state)) return false;
    const selected = state.guild.explorers.filter((explorer) => explorerId === undefined || explorer.id === explorerId);
    const rewards = selected.reduce((total, explorer) => ({
      netGold: total.netGold + explorer.pending.netGold,
      xp: total.xp + explorer.pending.xp,
      loot: addItems(total.loot, explorer.pending.loot),
    }), { netGold: 0, xp: 0, loot: [] as Inventory });
    if (rewards.netGold === 0 && rewards.xp === 0 && rewards.loot.length === 0) return false;
    const totalXp = state.totalXp + rewards.xp;
    const level = getLevelFromXp(totalXp);
    const unlockedTalents = state.unlockedTalents;
    const guild = { ...state.guild, revision: state.guild.revision + 1, explorers: state.guild.explorers.map((explorer) => selected.some((entry) => entry.id === explorer.id) ? { ...explorer, pending: createEmptyGuildRewardPool() } : explorer) };
    set({ guild, gold: state.gold + rewards.netGold, totalXp, level, availableTalentPoints: getAvailableTalentPoints(level, unlockedTalents, TALENTS), inventory: addItems(state.inventory, rewards.loot) });
    void get().persist();
    return true;
  },
  upgradeGuild: (upgradeId) => {
    const state = get();
    const definition = GUILD_UPGRADES.find((upgrade) => upgrade.id === upgradeId);
    if (!state.guildWriterActive || !state.guild.founded || hasActiveExpedition(state) || !definition || guildUpgradePurchasesInFlight.has(upgradeId)) return false;
    const currentRank = state.guild.upgrades[upgradeId];
    const price = definition.prices[currentRank];
    if (currentRank >= definition.prices.length || price === undefined || state.gold < price) return false;
    const upgrades = { ...state.guild.upgrades, [upgradeId]: currentRank + 1 };
    const explorers = upgradeId === 'expedition-logistics' ? state.guild.explorers.map((explorer) => {
      if (explorer.status !== 'exploring' || !explorer.dungeonId) return explorer;
      const dungeon = getGuildDungeon(explorer.dungeonId);
      if (!dungeon) return explorer;
      const previousDuration = getMissionDurationMs({ speed: getExplorerProgression(explorer, state.guild.upgrades).effectiveSpeed }, dungeon);
      const nextDuration = getMissionDurationMs({ speed: getExplorerProgression(explorer, upgrades).effectiveSpeed }, dungeon);
      const completedFraction = previousDuration > 0 ? Math.min(1, Math.max(0, explorer.missionElapsedMs / previousDuration)) : 0;
      return { ...explorer, missionElapsedMs: completedFraction * nextDuration };
    }) : state.guild.explorers;
    guildUpgradePurchasesInFlight.add(upgradeId);
    set({ gold: state.gold - price, guild: { ...state.guild, upgrades, explorers, revision: state.guild.revision + 1 } });
    void get().persist().finally(() => guildUpgradePurchasesInFlight.delete(upgradeId));
    return true;
  },
  syncGuildSnapshot: (guild, savedProcessedAtMs) => {
    const state = get();
    const updateGuild = guild.revision > state.guild.revision;
    const validTimestamp = typeof savedProcessedAtMs === 'number' && Number.isSafeInteger(savedProcessedAtMs) && savedProcessedAtMs >= 0;
    if (validTimestamp && savedProcessedAtMs > processedGuildTimeMs) processedGuildTimeMs = savedProcessedAtMs;
    if (updateGuild || (validTimestamp && savedProcessedAtMs !== state.guildProcessedAtMs)) set({ ...(updateGuild ? { guild } : {}), guildProcessedAtMs: processedGuildTimeMs });
  },
  dismissOfflineSummary: () => set({ offlineSummary: null }),
  canAutomateDungeon: (dungeonId) => get().completedDungeonIds.includes(dungeonId),
  updateAutomationSettings: (next) => {
    const state = get();
    const safePassageUnlocked = state.unlockedTalents.includes('safe-passage');
    const autoAdvanceUnlocked = state.unlockedTalents.includes('auto-advance');
    const threshold = next.hpRetreatThreshold === undefined ? state.automationSettings.hpRetreatThreshold : Math.max(5, Math.min(90, Math.round(next.hpRetreatThreshold / 5) * 5));
    const automationSettings: AutomationSettings = {
      autoAdvance: next.autoAdvance === undefined ? state.automationSettings.autoAdvance : next.autoAdvance && autoAdvanceUnlocked,
      autoRetreatHp: next.autoRetreatHp === undefined ? state.automationSettings.autoRetreatHp : next.autoRetreatHp && safePassageUnlocked,
      hpRetreatThreshold: safePassageUnlocked ? threshold : state.automationSettings.hpRetreatThreshold,
      avoidPredictedDefeat: next.avoidPredictedDefeat === undefined ? state.automationSettings.avoidPredictedDefeat : next.avoidPredictedDefeat && safePassageUnlocked,
    };
    set({ automationSettings, automationArmed: false, automationNotice: null, automationPrediction: null, automationTransitionDueAt: null });
    if (state.automationArmed && document.hidden) useCombatStore.getState().setPaused(true, performance.now());
    void get().persist();
  },
  armAutomation: () => {
    const state = get(); const expedition = state.expedition;
    if (!expedition || expedition.phase !== 'decision' || !state.unlockedTalents.includes('auto-advance') || !state.automationSettings.autoAdvance || !state.completedDungeonIds.includes(expedition.dungeonId)) return false;
    set({ automationArmed: true, automationNotice: null, automationTransitionDueAt: performance.now() + 1_000 });
    if (document.hidden) useCombatStore.getState().setPaused(false, performance.now());
    return true;
  },
  stopAutomation: () => {
    const wasArmed = get().automationArmed;
    set({ automationArmed: false, automationTransitionDueAt: null, automationNotice: 'Automation stopped. You are in manual control.' });
    if (wasArmed && document.hidden) useCombatStore.getState().setPaused(true, performance.now());
  },
  runAutomationTransition: (expeditionId, roomIndex) => {
    const state = get(); const expedition = state.expedition;
    if (!state.automationArmed || !expedition || expedition.id !== expeditionId || expedition.currentRoomIndex !== roomIndex || expedition.phase !== 'decision' || !state.automationSettings.autoAdvance || !state.unlockedTalents.includes('auto-advance') || !state.completedDungeonIds.includes(expedition.dungeonId)) return;
    const maxHp = currentPlayerStats(state).maxHp;
    if (state.unlockedTalents.includes('safe-passage') && state.automationSettings.autoRetreatHp && 100 * expedition.currentHp <= state.automationSettings.hpRetreatThreshold * maxHp) {
      set({ automationNotice: `Automatic retreat: Low Health (${expedition.currentHp} / ${maxHp} HP).`, automationArmed: false, automationTransitionDueAt: null });
      performingAutomationTransition = true;
      try { get().returnToTown(); } finally { performingAutomationTransition = false; }
      return;
    }
    const next = expedition.rooms[roomIndex + 1];
    let predictionRecord: { roomIndex: number; prediction: CombatPrediction } | null = null;
    if (next && next.type !== 'treasure' && state.unlockedTalents.includes('safe-passage') && state.automationSettings.avoidPredictedDefeat) {
      const prediction = predictRoom(state, expedition, next, expedition.currentHp);
      predictionRecord = { roomIndex: next.index, prediction };
      if (prediction.status === 'unavailable') {
        set({ automationArmed: false, automationTransitionDueAt: null, automationPrediction: predictionRecord, automationNotice: `Prediction Unavailable: ${prediction.reason} Automation stopped; continue manually.` });
        return;
      }
      if (prediction.status === 'defeat') {
        set({ automationNotice: `Automatic retreat: Predicted Defeat in Room ${next.index + 1}.`, automationArmed: false, automationTransitionDueAt: null, automationPrediction: predictionRecord });
        performingAutomationTransition = true;
        try { get().returnToTown(); } finally { performingAutomationTransition = false; }
        return;
      }
    }
    set({ automationPrediction: predictionRecord, automationNotice: predictionRecord?.prediction.status === 'victory' ? `Predicted Victory in Room ${roomIndex + 2}.` : null, automationTransitionDueAt: null });
    performingAutomationTransition = true;
    try { get().continueExpedition(); } finally { performingAutomationTransition = false; }
  },
  resetFromExternalDeletion: () => {
    latestPersistRequest += 1;
    processedGuildTimeMs = Date.now();
    useCombatStore.getState().reset();
    useCombatStore.getState().setAllowedSpeeds([1]);
    useCombatStore.getState().selectSpeed(1);
    set({ gold: PLAYER.initialState.gold, totalXp: PLAYER.initialState.totalXp, combatSpeed: 1, inventory: [], consumables: [], ownedEquipment: PLAYER.initialState.ownedEquipment.map((item) => ({ ...item })), equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, completedDungeonIds: [], level: 1, availableTalentPoints: 0, unlockedTalents: [], guild: createEmptyGuildState(), guildProcessedAtMs: processedGuildTimeMs, automationSettings: DEFAULT_AUTOMATION_SETTINGS, automationArmed: false, automationNotice: null, automationPrediction: null, automationTransitionDueAt: null, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: false, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: false, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'idle', saveError: null, lastSavedAt: null });
  },
  persist: async () => {
    const requestId = ++latestPersistRequest; const state = get(); set({ saveStatus: 'saving', saveError: null });
    try {
      const savedAt = await saveGame({ gold: state.gold, totalXp: state.totalXp, inventory: state.inventory, consumables: state.consumables, ownedEquipment: state.ownedEquipment, equippedWeaponId: state.equippedWeaponId, equippedArmorId: state.equippedArmorId, completedDungeonIds: state.completedDungeonIds, combatSpeed: state.combatSpeed, level: getLevelFromXp(state.totalXp), availableTalentPoints: getAvailableTalentPoints(getLevelFromXp(state.totalXp), state.unlockedTalents, TALENTS), unlockedTalents: state.unlockedTalents, activeExpedition: markerFromState(state), guild: state.guild, guildProcessedAtMs: Math.max(0, Math.floor(processedGuildTimeMs)), automationSettings: state.automationSettings });
      if (requestId === latestPersistRequest) { set({ saveStatus: 'success', saveError: null, lastSavedAt: savedAt, needsSaveMigration: false }); window.setTimeout(() => { if (requestId === latestPersistRequest && get().saveStatus === 'success') set({ saveStatus: 'idle' }); }, 3000); }
      return true;
    } catch (error) { if (requestId === latestPersistRequest) set({ saveStatus: 'error', saveError: error instanceof Error ? error.message : 'Unable to save game.' }); return false; }
  },
  exportSave: async () => { if (!await get().persist()) throw new Error('The current game could not be saved for export.'); return getEncryptedSave(); },
  importSave: async (serialized) => {
    const imported = await validateSaveFile(serialized); const unlockedTalents = [...new Set(imported.unlockedTalents)]; const level = getLevelFromXp(imported.totalXp);
    const importedGuild = { ...imported.guild, revision: Math.max(imported.guild.revision, Date.now()) };
    const availableTalentPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS);
    const allowedSpeeds = getUnlockedCombatSpeeds(unlockedTalents, TALENTS);
    const combatSpeed = allowedSpeeds.includes(imported.combatSpeed) ? imported.combatSpeed : 1;
    processedGuildTimeMs = Date.now();
    const savedAt = await saveGame({ gold: imported.gold, totalXp: imported.totalXp, inventory: imported.inventory, consumables: imported.consumables, ownedEquipment: imported.ownedEquipment, equippedWeaponId: imported.equippedWeaponId, equippedArmorId: imported.equippedArmorId, completedDungeonIds: imported.completedDungeonIds, level, availableTalentPoints, unlockedTalents, activeExpedition: null, combatSpeed, guild: importedGuild, guildProcessedAtMs: processedGuildTimeMs, automationSettings: imported.automationSettings });
    useCombatStore.getState().reset();
    useCombatStore.getState().setAllowedSpeeds(allowedSpeeds);
    useCombatStore.getState().selectSpeed(combatSpeed);
    set({ gold: imported.gold, totalXp: imported.totalXp, combatSpeed, inventory: imported.inventory, consumables: imported.consumables, ownedEquipment: imported.ownedEquipment, equippedWeaponId: imported.equippedWeaponId, equippedArmorId: imported.equippedArmorId, completedDungeonIds: imported.completedDungeonIds, level, availableTalentPoints, unlockedTalents, guild: importedGuild, guildProcessedAtMs: processedGuildTimeMs, automationSettings: imported.automationSettings, automationArmed: false, automationNotice: null, automationPrediction: null, automationTransitionDueAt: null, offlineSummary: null, offlineProgressCalculating: false, offlineProgressError: null, needsSaveMigration: false, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: imported.activeExpedition !== null, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'success', saveError: null, lastSavedAt: savedAt });
    latestPersistRequest += 1; window.setTimeout(() => { if (get().saveStatus === 'success') set({ saveStatus: 'idle' }); }, 3000);
  },
  resetProgress: async () => {
    latestPersistRequest += 1; await deleteSavedGame(); processedGuildTimeMs = Date.now(); useCombatStore.getState().reset(); useCombatStore.getState().setAllowedSpeeds([1]); useCombatStore.getState().selectSpeed(1);
    set({ gold: PLAYER.initialState.gold, totalXp: PLAYER.initialState.totalXp, combatSpeed: 1, inventory: [], consumables: [], ownedEquipment: PLAYER.initialState.ownedEquipment.map((item) => ({ ...item })), equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, completedDungeonIds: [], level: 1, availableTalentPoints: 0, unlockedTalents: [], guild: createEmptyGuildState(), guildProcessedAtMs: processedGuildTimeMs, automationSettings: DEFAULT_AUTOMATION_SETTINGS, automationArmed: false, automationNotice: null, automationPrediction: null, automationTransitionDueAt: null, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: false, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: false, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'idle', saveError: null, lastSavedAt: null });
  },
  setCombatSpeed: (speed) => {
    const state = get(); const allowedSpeeds = getUnlockedCombatSpeeds(state.unlockedTalents, TALENTS);
    if (!allowedSpeeds.includes(speed)) return false;
    if (speed === state.combatSpeed) return true;
    useCombatStore.getState().setAllowedSpeeds(allowedSpeeds);
    if (!useCombatStore.getState().selectSpeed(speed)) return false;
    set({ combatSpeed: speed });
    void get().persist();
    return true;
  },
  dismissExpeditionAbandoned: () => set({ expeditionAbandoned: false }),
}));
