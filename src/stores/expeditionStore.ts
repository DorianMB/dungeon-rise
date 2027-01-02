import { create } from 'zustand';
import type { ActiveExpeditionSave, ExpeditionState, RoomDefinition } from '../game/models/dungeon';
import type { AutoExpeditionSession } from '../game/models/autoExpedition';
import type { EconomySettlementReport } from '../game/models/economyAutomation';
import type { CombatSpeed } from '../game/models/combat';
import { isDungeonUnlocked } from '../game/models/dungeon';
import { DUNGEONS, getTreasureReward } from '../data/dungeons';
import { MONSTERS } from '../data/monsters';
import { MONSTER_PASSIVE_ABILITIES } from '../data/monsterAbilities';
import { PLAYER } from '../data/player';
import { adjustedLootSale, adjustedPotionPrice, applyFractionalReward, calculatePlayerStats, calculatePotionHealing } from '../game/formulas/stats';
import { CONSUMABLES, EQUIPMENT } from '../data/equipment';
import { generateRooms } from '../game/systems/exploration/dungeonGenerator';
import { createCombatant, predictCombatOutcome } from '../game/systems/combat/engine';
import { useCombatStore } from './combatStore';
import { LOOT_ITEMS, LOOT_TABLES } from '../data/loot';
import type { Inventory, LootDrop } from '../game/models/item';
import type { GuildUpgradeId } from '../game/models/guild';
import { addItems, inventoryValue } from '../game/systems/inventory/inventory';
import { rollLoot } from '../game/systems/loot/loot';
import { addDiscoveredTalisman, attemptDungeonTalismanDiscovery, getTalismanBonuses } from '../game/systems/talisman/legendaryTalismans';
import { deleteSavedGame, getEncryptedSave, loadGame, saveGame, validateSaveFile } from '../services/save/saveService';
import { resaleValue } from '../game/systems/economy/transactions';
import { TALENTS } from '../data/talents';
import { canUnlockTalent, getAvailableTalentPoints, getLevelFromXp, getTalentBonuses, getUnlockedCombatSpeeds } from '../game/systems/progression/progression';
import { createEmptyGuildState, createEmptyGuildRewardPool, type GuildState } from '../game/models/guild';
import { FREE_GUILD_RECRUITMENT_SLOTS, GUILD_CREATION_COST, GUILD_CREATION_DUNGEON_ID, GUILD_UPGRADES, RECRUITMENT_REFRESH_COST_PER_RANK, getRecruitmentSlotPrice } from '../data/guild';
import { advanceGuildState, canAssignExplorer, generateRecruitmentSelection, getDungeonProgression, getGuildCapacity, getOpenGuildCapacity, getGuildDungeon, getExplorerProgression, getMissionDurationMs, makeExplorerState } from '../game/systems/guild/guild';
import { withGuildInitializationLock } from '../game/systems/guild/guildLeadership';
import { DEFAULT_AUTOMATION_SETTINGS, type AutomationSettings, type AutomationSettingsUpdate, type CombatPrediction } from '../game/models/automation';
import { addIncome, createEmptyIncomeStatistics, type IncomeStatistics } from '../game/models/incomeStatistics';
import { getEquipmentUpgradeCost, getEquipmentTrophyRequirement, getEquipmentUpgradeRank, isUpgradeableEquipment, sanitizeEquipmentUpgradeRanks } from '../game/systems/blacksmith/blacksmith';
import { BLACKSMITH_MAX_RANK, BLACKSMITH_UNLOCK_DUNGEON_ID } from '../data/blacksmith';
import { DEFAULT_UI_PREFERENCES, type UiPreferences } from '../game/models/uiPreferences';

const OFFLINE_PROGRESS_CAP_MS = 24 * 60 * 60 * 1000;
export interface OfflineProgressSummary {
  realElapsedMs: number;
  simulatedMs: number;
  capped: boolean;
  completedMissions: number;
  netGold: number;
  playerXp: number;
  lootValue: number;
  levelUps: Array<{ explorerId: string; name: string; fromLevel: number; toLevel: number }>;
}
let processedGuildTimeMs = Date.now();
let uiPreferenceSaveTimer: number | undefined;
let saveStatusResetTimer: number | undefined;
let performingAutomationTransition = false;
const equipmentUpgradeTransactionsInFlight = new Set<string>();

interface ExpeditionStore {
  totalXp: number; gold: number; combatSpeed: CombatSpeed; completedDungeonIds: string[]; discoveredTalismanIds: string[]; ownedEquipment: typeof PLAYER.initialState.ownedEquipment; equipmentUpgradeRanks: Record<string, number>;
  equippedWeaponId: string; equippedArmorId: string; level: number; availableTalentPoints: number; unlockedTalents: string[];
  expedition: ExpeditionState | null; activeExpeditionMarker: ActiveExpeditionSave | null; expeditionAbandoned: boolean;
  guild: GuildState; guildWriterActive: boolean;
  incomeStatistics: IncomeStatistics; xpRemainder: number;
  recruitmentSlotUnlockInFlight: boolean;
  guildProcessedAtMs: number; offlineProgressCalculating: boolean; offlineProgressError: string | null; offlineSummary: OfflineProgressSummary | null;
  automationSettings: AutomationSettings; automationArmed: boolean; automationNotice: string | null; automationFeedback: string[]; automationPrediction: { roomIndex: number; prediction: CombatPrediction } | null; automationTransitionDueAt: number | null; automationTransitionInFlight: boolean;
  autoExpeditionSession: AutoExpeditionSession | null;
  lastEconomySettlementId: string | null; economySettlementInFlight: boolean; economySettlementReport: EconomySettlementReport | null;
  needsSaveMigration: boolean;
  uiPreferences: UiPreferences;
  lastSavedAt: string | null; inventory: Inventory; consumables: Inventory; lastLoot: Inventory; lastLostLoot: Inventory; lootValue: number;
  hydrated: boolean; saveStatus: 'idle' | 'saving' | 'success' | 'error'; saveError: string | null;
  hydrate: () => Promise<void>; persist: () => Promise<boolean>; exportSave: () => Promise<string>; importSave: (serialized: string) => Promise<void>;
  resetProgress: () => Promise<void>; setCombatSpeed: (speed: CombatSpeed) => boolean; dismissExpeditionAbandoned: () => void;
  updateUiPreferences: (update: Partial<UiPreferences> | ((current: UiPreferences) => UiPreferences)) => void;
  stopAfterCurrentExpedition: () => void; resumeRepeatSession: () => void; switchToManual: () => void;
  buyEquipment: (itemId: string) => boolean; upgradeEquipment: (itemId: string, targetRank: number) => boolean; unlockTalent: (talentId: string) => boolean; buyConsumable: (itemId: string, quantity: number) => Promise<boolean>;
  useConsumable: (itemId: string) => ConsumableUseResult; useAutomationConsumable: (itemId: string) => Promise<ConsumableUseResult>; equipEquipment: (itemId: string) => boolean; sellEquipment: (itemId: string) => boolean;
  sellLoot: (itemId: string, quantity: number) => boolean; sellAllLoot: () => boolean; sellAllOrdinaryLoot: () => boolean;
  startExpedition: (dungeonId: string, random?: () => number, automated?: boolean) => Promise<void>;
  discoverTalisman: (talismanId: string) => boolean;
  finalizeAutoExpeditionResult: (expedition: ExpeditionState, outcome: 'victory' | 'retreat' | 'defeat') => Promise<void>;
  startAutoExpeditionSession: (dungeonId: string) => Promise<void>; runAutoExpeditionRestart: (sessionId: string) => Promise<void>; stopAutoExpeditionSession: (reason?: string) => void; dismissAutoExpeditionSession: () => void;
  resolveCombat: (result: 'victory' | 'defeat', currentHp: number, elapsedMs: number) => Promise<void>;
  continueExpedition: () => void; collectTreasure: () => void; resolveTreasureRoom: () => void; returnToTown: (automaticRetreat?: boolean) => Promise<void>;
  setGuildWriterActive: (active: boolean) => void; advanceGuild: (deltaMs: number, random?: () => number) => void;
  prepareGuildLeadership: () => Promise<boolean>;
  foundGuild: () => boolean; unlockRecruitmentSlot: () => boolean; ensureRecruitmentSelection: () => boolean; recruitExplorer: (candidateId: string) => boolean; refreshRecruitmentSelection: () => boolean;
  assignExplorer: (explorerId: string, dungeonId: string) => boolean; recallExplorer: (explorerId: string) => boolean;
  renameExplorer: (explorerId: string, name: string) => boolean; dismissExplorer: (explorerId: string) => boolean;
  claimExplorerRewards: (explorerId?: string) => boolean;
  upgradeGuild: (upgradeId: GuildUpgradeId) => boolean;
  syncGuildSnapshot: (guild: GuildState, guildProcessedAtMs?: number | null) => void;
  dismissOfflineSummary: () => void;
  canAutomateDungeon: (dungeonId: string) => boolean; updateAutomationSettings: (settings: AutomationSettingsUpdate) => void;
  armAutomation: () => boolean; stopAutomation: () => void; runAutomationTransition: (expeditionId: string, roomIndex: number) => Promise<void>;
  completeAutomatedPreparation: (expeditionId: string) => Promise<void>; startPreparedCombatManually: () => void;
  resetFromExternalDeletion: () => void;
}
export type ConsumableUseResult = { ok: true; kind: 'healed'; amount: number } | { ok: true; kind: 'boost'; stat: 'attack' | 'defense'; amount: number } | { ok: false; reason: 'unavailable' | 'not-owned' | 'full-health' | 'already-active' | 'save-failed' };
function bonusesFor(state: Pick<ExpeditionStore, 'unlockedTalents'>) { return getTalentBonuses(state.unlockedTalents, TALENTS); }
function currentPlayerStats(state: Pick<ExpeditionStore, 'equippedWeaponId' | 'equippedArmorId' | 'unlockedTalents' | 'equipmentUpgradeRanks' | 'expedition'>, temporary: { attack?: number; defense?: number } = {}, talismanBonuses = state.expedition?.talismanBonuses ?? getTalismanBonuses([])) {
  return calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: state.equippedWeaponId, equippedArmorId: state.equippedArmorId }, EQUIPMENT, bonusesFor(state), temporary, state.equipmentUpgradeRanks, talismanBonuses);
}
function prepareConsumableUse(state: ExpeditionStore, itemId: string, allowedPhases: readonly ExpeditionState['phase'][] = ['decision']): { result: ConsumableUseResult; inventory: Inventory; expedition: ExpeditionState | null } {
  const item = CONSUMABLES.find((entry) => entry.id === itemId);
  const expedition = state.expedition;
  if (!item || !expedition || !allowedPhases.includes(expedition.phase) || expedition.currentHp <= 0) return { result: { ok: false, reason: 'unavailable' }, inventory: state.consumables, expedition };
  const owned = state.consumables.find((entry) => entry.itemId === itemId);
  if (!owned || owned.quantity < 1) return { result: { ok: false, reason: 'not-owned' }, inventory: state.consumables, expedition };
  if (item.effect === 'heal') {
    const maxHp = currentPlayerStats(state).maxHp;
    if (expedition.currentHp >= maxHp) return { result: { ok: false, reason: 'full-health' }, inventory: state.consumables, expedition };
    const restored = Math.min(calculatePotionHealing(item.healing, bonusesFor(state).potionHealing, expedition.talismanBonuses.potionHealing), maxHp - expedition.currentHp);
    return { result: { ok: true, kind: 'healed', amount: restored }, inventory: consumeOne(state.consumables, itemId), expedition: { ...expedition, currentHp: expedition.currentHp + restored, roomHealingMessages: [...expedition.roomHealingMessages, `${item.name}: Restored ${restored} HP`] } };
  }
  if (item.effect === 'attack-boost') {
    if (expedition.temporaryAttackBonus > 0) return { result: { ok: false, reason: 'already-active' }, inventory: state.consumables, expedition };
    return { result: { ok: true, kind: 'boost', stat: 'attack', amount: item.amount }, inventory: consumeOne(state.consumables, itemId), expedition: { ...expedition, temporaryAttackBonus: item.amount } };
  }
  if (expedition.temporaryDefenseBonus > 0) return { result: { ok: false, reason: 'already-active' }, inventory: state.consumables, expedition };
  return { result: { ok: true, kind: 'boost', stat: 'defense', amount: item.amount }, inventory: consumeOne(state.consumables, itemId), expedition: { ...expedition, temporaryDefenseBonus: item.amount } };
}
function isUnlocked(item: { unlockDungeonId?: string }, completedDungeonIds: readonly string[]): boolean { return !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId); }
function hasActiveExpedition(state: Pick<ExpeditionStore, 'expedition'>): boolean { return state.expedition !== null && state.expedition.phase !== 'result'; }
function consumeOne(inventory: Inventory, itemId: string): Inventory { return inventory.flatMap((entry) => entry.itemId !== itemId ? [entry] : entry.quantity > 1 ? [{ ...entry, quantity: entry.quantity - 1 }] : []); }
function consumeInventoryQuantity(inventory: Inventory, itemId: string, quantity: number): Inventory { return inventory.flatMap((entry) => entry.itemId !== itemId ? [entry] : entry.quantity > quantity ? [{ ...entry, quantity: entry.quantity - quantity }] : []); }
function removeItems(inventory: Inventory, outgoing: Inventory): Inventory {
  const quantities = new Map(outgoing.map((entry) => [entry.itemId, entry.quantity]));
  return inventory.flatMap((entry) => {
    const remaining = entry.quantity - (quantities.get(entry.itemId) ?? 0);
    return remaining > 0 ? [{ itemId: entry.itemId, quantity: remaining }] : [];
  });
}
function claimAllGuildRewards(state: Pick<ExpeditionStore, 'guild' | 'guildWriterActive' | 'expedition'>, explorerId?: string): { guild: GuildState; netGold: number; xp: number; loot: Inventory } | null {
  if (!state.guildWriterActive || !state.guild.founded || hasActiveExpedition(state)) return null;
  const selected = state.guild.explorers.filter((explorer) => explorerId === undefined || explorer.id === explorerId);
  if (explorerId !== undefined && selected.length === 0) return null;
  const rewards = selected.reduce((total, explorer) => ({
    netGold: total.netGold + explorer.pending.netGold,
    xp: total.xp + explorer.pending.xp,
    loot: addItems(total.loot, explorer.pending.loot),
  }), { netGold: 0, xp: 0, loot: [] as Inventory });
  if (rewards.netGold === 0 && rewards.xp === 0 && rewards.loot.length === 0) return null;
  return { ...rewards, guild: { ...state.guild, revision: state.guild.revision + 1, explorers: state.guild.explorers.map((explorer) => selected.some((entry) => entry.id === explorer.id) ? { ...explorer, pending: createEmptyGuildRewardPool() } : explorer) } };
}
function purchaseConsumableQuantity(state: Pick<ExpeditionStore, 'gold' | 'consumables' | 'completedDungeonIds' | 'unlockedTalents' | 'expedition'>, itemId: string, quantity: number): { gold: number; consumables: Inventory; cost: number } | null {
  const item = CONSUMABLES.find((entry) => entry.id === itemId);
  if (!item || !Number.isSafeInteger(quantity) || quantity <= 0 || !isUnlocked(item, state.completedDungeonIds) || hasActiveExpedition(state)) return null;
  const price = adjustedPotionPrice(item.purchasePrice, bonusesFor(state).potionPriceReduction);
  const cost = price * quantity;
  if (!Number.isSafeInteger(price) || price <= 0 || !Number.isSafeInteger(cost) || state.gold < cost) return null;
  return { gold: state.gold - cost, consumables: addItems(state.consumables, [{ itemId, quantity }]), cost };
}
function treasureTable(drop: LootDrop) { return { id: 'treasure-room', entries: [...drop.guaranteed.map((entry) => ({ ...entry, chance: 1 })), ...drop.bonus] }; }
let hydrationPromise: Promise<void> | null = null;
let latestPersistRequest = 0;
const guildUpgradePurchasesInFlight = new Set<GuildUpgradeId>();
let recruitmentSlotPurchaseInFlight = false;
const consumablePurchasesInFlight = new Set<string>();
const markerFromExpedition = (expedition: ExpeditionState): ActiveExpeditionSave => ({ id: expedition.id, dungeonId: expedition.dungeonId, completedRooms: expedition.completedRooms, temporaryGold: expedition.temporaryGold, loot: expedition.loot, earnedXp: expedition.earnedXp, activeElapsedMs: expedition.activeElapsedMs });
const markerFromState = (state: ExpeditionStore): ActiveExpeditionSave | null => state.expedition && state.expedition.phase !== 'result' ? markerFromExpedition(state.expedition) : state.activeExpeditionMarker;
const initialRoomState = (id: string, dungeonId: string, rooms: RoomDefinition[], currentHp: number, incomeSource: 'personalManual' | 'personalAuto', talismanBonuses: ExpeditionState['talismanBonuses']): ExpeditionState => ({ id, dungeonId, rooms, currentRoomIndex: 0, completedRooms: 0, defeatedMonsters: 0, temporaryGold: 0, earnedXp: 0, startedAt: Date.now(), activeElapsedMs: 0, currentHp, phase: 'room', securedGold: 0, lostGold: 0, loot: [], currentRoomLoot: [], roomHealingMessages: [], currentRoomGoldReward: 0, currentRoomXpReward: 0, temporaryAttackBonus: 0, temporaryDefenseBonus: 0, goldRemainder: 0, incomeSource, talismanBonuses, incomeAttribution: { personalManual: { directGold: 0, loot: [] }, personalAuto: { directGold: 0, loot: [] } } });
function summarizeOfflineProgress(before: GuildState, after: GuildState, realElapsedMs: number, simulatedMs: number): OfflineProgressSummary | null {
  const previous = new Map(before.explorers.map((explorer) => [explorer.id, explorer]));
  const levelUps: OfflineProgressSummary['levelUps'] = [];
  let completedMissions = 0;
  let netGold = 0;
  let playerXp = 0;
  let lootValue = 0;
  for (const explorer of after.explorers) {
    const prior = previous.get(explorer.id);
    if (!prior) continue;
    completedMissions += explorer.pending.completedMissions - prior.pending.completedMissions;
    netGold += explorer.pending.netGold - prior.pending.netGold;
    playerXp += explorer.pending.xp - prior.pending.xp;
    lootValue += inventoryValue(explorer.pending.loot, LOOT_ITEMS) - inventoryValue(prior.pending.loot, LOOT_ITEMS);
    const fromLevel = getExplorerProgression(prior).level;
    const toLevel = getExplorerProgression(explorer).level;
    if (toLevel > fromLevel) levelUps.push({ explorerId: explorer.id, name: explorer.name, fromLevel, toLevel });
  }
  if (completedMissions === 0) return null;
  return { realElapsedMs, simulatedMs, capped: realElapsedMs > OFFLINE_PROGRESS_CAP_MS, completedMissions, netGold, playerXp, lootValue, levelUps };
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
  return { realElapsedMs, simulatedMs: Math.min(OFFLINE_PROGRESS_CAP_MS, previous.simulatedMs + next.simulatedMs), capped: previous.capped || next.capped || realElapsedMs > OFFLINE_PROGRESS_CAP_MS, completedMissions: previous.completedMissions + next.completedMissions, netGold: previous.netGold + next.netGold, playerXp: previous.playerXp + next.playerXp, lootValue: previous.lootValue + next.lootValue, levelUps: [...levelUps.values()] };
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
  const stats = currentPlayerStats(state, { attack: expedition.temporaryAttackBonus, defense: expedition.temporaryDefenseBonus }, expedition.talismanBonuses);
  useCombatStore.getState().startCombat(
    createCombatant('player', stats, expedition.currentHp), createCombatant(monster.id, monster.stats), 'Explorer', monster.name,
    { isBoss: room.type === 'boss', bossAttackBonus: talents.bossAttack, finalBossAttackPercentBonus: expedition.talismanBonuses.finalBossAttack, incomingDamageReduction: expedition.talismanBonuses.incomingDamageReduction, openingStrikeDamage: talents.openingStrikeDamage, firstHitReduction: talents.firstHitReduction, bossDamageReduction: talents.bossDamageReduction, regularDamageReduction: talents.regularDamageReduction, enemyAttackIntervalIncrease: talents.enemyAttackIntervalIncrease, enemyPassives: monster.passiveIds.map((id) => MONSTER_PASSIVE_ABILITIES[id]) },
    state.combatSpeed,
    getUnlockedCombatSpeeds(state.unlockedTalents, TALENTS),
  );
}
function rulesForRoom(state: ExpeditionStore, room: RoomDefinition, expedition: ExpeditionState) {
  const monster = encounterForRoom(room);
  if (!monster) return undefined;
  const talents = bonusesFor(state);
  return { monster, rules: { isBoss: room.type === 'boss', bossAttackBonus: talents.bossAttack, finalBossAttackPercentBonus: expedition.talismanBonuses.finalBossAttack, incomingDamageReduction: expedition.talismanBonuses.incomingDamageReduction, openingStrikeDamage: talents.openingStrikeDamage, firstHitReduction: talents.firstHitReduction, bossDamageReduction: talents.bossDamageReduction, regularDamageReduction: talents.regularDamageReduction, enemyAttackIntervalIncrease: talents.enemyAttackIntervalIncrease, enemyPassives: monster.passiveIds.map((id) => MONSTER_PASSIVE_ABILITIES[id]) } };
}
function predictRoom(state: ExpeditionStore, expedition: ExpeditionState, room: RoomDefinition, currentHp: number): CombatPrediction {
  try {
    const setup = rulesForRoom(state, room, expedition);
    if (!setup) return { status: 'unavailable', reason: 'The next room has no valid combat encounter.' };
    const stats = currentPlayerStats(state, { attack: expedition.temporaryAttackBonus, defense: expedition.temporaryDefenseBonus }, expedition.talismanBonuses);
    return predictCombatOutcome(createCombatant('player', stats, currentHp), createCombatant(setup.monster.id, setup.monster.stats), setup.rules, { player: 'Explorer', enemy: setup.monster.name });
  } catch (error) {
    return { status: 'unavailable', reason: error instanceof Error ? error.message : 'The combat state could not be simulated.' };
  }
}
function potionQuantity(state: Pick<ExpeditionStore, 'consumables'>, itemId: string): number {
  return state.consumables.find((entry) => entry.itemId === itemId)?.quantity ?? 0;
}
function secureExpeditionIncome(statistics: IncomeStatistics, expedition: ExpeditionState): IncomeStatistics {
  let next = statistics;
  for (const source of ['personalManual', 'personalAuto'] as const) {
    const earned = expedition.incomeAttribution[source];
    next = addIncome(next, source, { directGold: earned.directGold, lootValue: inventoryValue(earned.loot, LOOT_ITEMS) });
  }
  return next;
}
function plannedStatPotionIds(state: ExpeditionStore, expedition: ExpeditionState, mode: 'expedition-start' | 'before-boss'): string[] {
  if (!state.unlockedTalents.includes('battle-preparation')) return [];
  const planned: string[] = [];
  const attackId = state.automationSettings.attackPotionType;
  const defenseId = state.automationSettings.defensePotionType;
  if (state.automationSettings.autoAttackPotion === mode && expedition.temporaryAttackBonus <= 0 && potionQuantity(state, attackId) > 0) planned.push(attackId);
  if (state.automationSettings.autoDefensePotion === mode && expedition.temporaryDefenseBonus <= 0 && potionQuantity(state, defenseId) > 0) planned.push(defenseId);
  return planned;
}
function expeditionWithPlannedBuffs(expedition: ExpeditionState, itemIds: readonly string[]): ExpeditionState {
  return itemIds.reduce((planned, itemId) => {
    const item = CONSUMABLES.find((entry) => entry.id === itemId);
    if (!item || item.effect === 'heal') return planned;
    return item.effect === 'attack-boost'
      ? { ...planned, temporaryAttackBonus: item.amount }
      : { ...planned, temporaryDefenseBonus: item.amount };
  }, expedition);
}
export const useExpeditionStore = create<ExpeditionStore>((set, get) => ({
  totalXp: PLAYER.initialState.totalXp, gold: PLAYER.initialState.gold, combatSpeed: 1, completedDungeonIds: [...PLAYER.initialState.completedDungeonIds], discoveredTalismanIds: [], ownedEquipment: PLAYER.initialState.ownedEquipment, equipmentUpgradeRanks: {}, incomeStatistics: createEmptyIncomeStatistics(), xpRemainder: 0,
  equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, level: PLAYER.initialState.level, availableTalentPoints: PLAYER.initialState.availableTalentPoints, unlockedTalents: PLAYER.initialState.unlockedTalents,
  guild: createEmptyGuildState(), guildWriterActive: false, recruitmentSlotUnlockInFlight: false,
  guildProcessedAtMs: processedGuildTimeMs, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: false, uiPreferences: DEFAULT_UI_PREFERENCES,
  automationSettings: DEFAULT_AUTOMATION_SETTINGS, automationArmed: false, automationNotice: null, automationFeedback: [], automationPrediction: null, automationTransitionDueAt: null, automationTransitionInFlight: false, autoExpeditionSession: null, lastEconomySettlementId: null, economySettlementInFlight: false, economySettlementReport: null,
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
          set({ discoveredTalismanIds: [], guildProcessedAtMs: startupNow, automationSettings: DEFAULT_AUTOMATION_SETTINGS, uiPreferences: DEFAULT_UI_PREFERENCES, automationArmed: false, automationNotice: null, automationFeedback: [], automationPrediction: null, automationTransitionDueAt: null, automationTransitionInFlight: false, autoExpeditionSession: null, lastEconomySettlementId: null, economySettlementInFlight: false, economySettlementReport: null, incomeStatistics: createEmptyIncomeStatistics(), xpRemainder: 0, hydrated: true, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: false, saveError: null });
          return;
        }
        const level = getLevelFromXp(save.totalXp); const unlockedTalents = [...new Set(save.unlockedTalents)];
        const availableTalentPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS);
        const allowedSpeeds = getUnlockedCombatSpeeds(unlockedTalents, TALENTS);
        const combatSpeed = allowedSpeeds.includes(save.combatSpeed) ? save.combatSpeed : 1;
        const pointIsValid = save.guildProcessedAtMs !== null && Number.isSafeInteger(save.guildProcessedAtMs) && save.guildProcessedAtMs >= 0 && save.guildProcessedAtMs <= startupNow;
        processedGuildTimeMs = pointIsValid ? (save.guildProcessedAtMs ?? startupNow) : startupNow;
        set({ gold: save.gold, totalXp: save.totalXp, inventory: save.inventory, consumables: save.consumables, completedDungeonIds: save.completedDungeonIds, discoveredTalismanIds: save.discoveredTalismanIds, ownedEquipment: save.ownedEquipment, equipmentUpgradeRanks: save.equipmentUpgradeRanks, equippedWeaponId: save.equippedWeaponId, equippedArmorId: save.equippedArmorId, level, availableTalentPoints, unlockedTalents, guild: save.guild, guildProcessedAtMs: processedGuildTimeMs, automationSettings: save.automationSettings, incomeStatistics: save.incomeStatistics, xpRemainder: save.xpRemainder, uiPreferences: save.uiPreferences, combatSpeed, automationArmed: false, automationNotice: null, automationFeedback: [], automationPrediction: null, automationTransitionDueAt: null, automationTransitionInFlight: false, autoExpeditionSession: null, lastEconomySettlementId: save.lastEconomySettlementId ?? null, economySettlementInFlight: false, economySettlementReport: null, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: save.schemaVersion !== 19, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: save.activeExpedition !== null, lastSavedAt: save.savedAt });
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
          set({ gold: latestSave.gold, totalXp: latestSave.totalXp, combatSpeed: latestCombatSpeed, inventory: latestSave.inventory, consumables: latestSave.consumables, completedDungeonIds: latestSave.completedDungeonIds, discoveredTalismanIds: latestSave.discoveredTalismanIds, ownedEquipment: latestSave.ownedEquipment, equipmentUpgradeRanks: latestSave.equipmentUpgradeRanks, equippedWeaponId: latestSave.equippedWeaponId, equippedArmorId: latestSave.equippedArmorId, level: latestLevel, availableTalentPoints: latestAvailablePoints, unlockedTalents: latestTalents, guild: advancedGuild, guildProcessedAtMs: now, offlineSummary, offlineProgressCalculating: realElapsedMs > 0, offlineProgressError: null, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: latestSave.activeExpedition !== null, lastSavedAt: latestSave.savedAt });
          useCombatStore.getState().setAllowedSpeeds(latestAllowedSpeeds);
          useCombatStore.getState().selectSpeed(latestCombatSpeed);
          const needsWrite = latestSave.schemaVersion !== 19 || !validPoint || realElapsedMs > 0 || latestSave.activeExpedition !== null;
          if (needsWrite && !await get().persist()) throw new Error(get().saveError ?? 'Unable to save offline progression.');
          set({ offlineProgressCalculating: false, offlineProgressError: null });
        });
        if (!locked.acquired) {
          processedGuildTimeMs = pointIsValid ? (save.guildProcessedAtMs ?? startupNow) : startupNow;
          set({ guildProcessedAtMs: processedGuildTimeMs, offlineSummary: null, offlineProgressCalculating: false, offlineProgressError: null, needsSaveMigration: save.schemaVersion !== 19 });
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
  startAutoExpeditionSession: async (dungeonId) => {
    const state = get(); const dungeon = DUNGEONS.find((entry) => entry.id === dungeonId);
    const dungeonEligible = Boolean(dungeon && state.completedDungeonIds.includes(dungeonId) && isDungeonUnlocked(dungeon, state.completedDungeonIds));
    if (!dungeonEligible || state.expedition || state.activeExpeditionMarker || state.autoExpeditionSession?.status === 'running' || state.autoExpeditionSession?.status === 'saving-result' || state.autoExpeditionSession?.status === 'countdown' || !state.unlockedTalents.includes('endless-expeditions') || !state.unlockedTalents.includes('auto-advance') || !state.automationSettings.autoAdvance || !state.automationSettings.repeatExpedition) return;
    const sessionId = crypto.randomUUID();
    const session: AutoExpeditionSession = { id: sessionId, dungeonId, status: 'running', startedAt: performance.now(), endedAt: null, completedExpeditions: 0, victories: 0, retreats: 0, defeats: 0, expeditionLimit: state.automationSettings.expeditionLimit, retreatLimit: state.automationSettings.retreatLimit, repeatMode: state.automationSettings.repeatMode, goldSecured: 0, xpEarned: 0, lootSecured: [], potionsUsed: 0, stopReason: null, nextStartAt: null, currentExpeditionId: null, recordedExpeditionIds: [], stopAfterCurrent: false, recordingClosed: false };
    set({ autoExpeditionSession: session });
    try { await get().startExpedition(dungeonId, undefined, true); }
    catch { get().stopAutoExpeditionSession('An error prevented the expedition from starting.'); return; }
    const after = get();
    const activeSession = after.autoExpeditionSession;
    if (activeSession?.id === sessionId && activeSession.status === 'running' && (!after.expedition || after.expedition.id !== activeSession.currentExpeditionId || !after.automationArmed)) {
      const notice = after.automationNotice?.toLowerCase() ?? '';
      get().stopAutoExpeditionSession(notice.includes('unavailable') ? 'Prediction unavailable.' : notice.includes('predicted defeat') ? 'Predicted defeat.' : 'Automated expedition could not start.');
    }
  },
  runAutoExpeditionRestart: async (sessionId) => {
    const state = get(); const session = state.autoExpeditionSession;
    if (!session || session.id !== sessionId || session.status !== 'countdown' || session.nextStartAt === null || performance.now() < session.nextStartAt) return;
    if (session.stopAfterCurrent) { set({ automationArmed: false, automationTransitionDueAt: null, autoExpeditionSession: { ...session, status: 'completed', endedAt: performance.now(), nextStartAt: null, stopAfterCurrent: false, stopReason: 'Stopped before the next expedition.' } }); return; }
    const dungeon = DUNGEONS.find((entry) => entry.id === session.dungeonId);
    if (!dungeon || !state.completedDungeonIds.includes(session.dungeonId) || !state.unlockedTalents.includes('endless-expeditions') || !state.unlockedTalents.includes('auto-advance') || !state.automationSettings.autoAdvance || !state.automationSettings.repeatExpedition) {
      get().stopAutoExpeditionSession('Automation eligibility was lost.'); return;
    }
    set({ autoExpeditionSession: { ...session, status: 'running', nextStartAt: null, currentExpeditionId: null } });
    try { await get().startExpedition(session.dungeonId, undefined, true); }
    catch { get().stopAutoExpeditionSession('An error prevented the expedition from starting.'); return; }
    const after = get(); const latest = after.autoExpeditionSession;
    if (latest?.id === sessionId && latest.status === 'running' && (!after.expedition || after.expedition.id !== latest.currentExpeditionId || !after.automationArmed)) {
      const notice = after.automationNotice?.toLowerCase() ?? '';
      get().stopAutoExpeditionSession(notice.includes('unavailable') ? 'Prediction unavailable.' : notice.includes('predicted defeat') ? 'Predicted defeat.' : 'Automated expedition could not start.');
    }
  },
  stopAutoExpeditionSession: (reason = 'Automation stopped manually.') => {
    const session = get().autoExpeditionSession;
    set({ automationArmed: false, automationTransitionDueAt: null, autoExpeditionSession: session ? { ...session, status: 'stopped', endedAt: session.endedAt ?? performance.now(), nextStartAt: null, stopReason: reason } : null });
    if (document.hidden) useCombatStore.getState().setPaused(true, performance.now());
  },
  stopAfterCurrentExpedition: () => { const session = get().autoExpeditionSession; if (!session || session.recordingClosed || !['running', 'saving-result', 'countdown'].includes(session.status)) return; set({ autoExpeditionSession: { ...session, stopAfterCurrent: true, stopReason: 'Stopping after current expedition.' } }); },
  resumeRepeatSession: () => { const session = get().autoExpeditionSession; if (!session || !session.stopAfterCurrent || session.recordingClosed || !['running', 'saving-result', 'countdown'].includes(session.status)) return; set({ autoExpeditionSession: { ...session, stopAfterCurrent: false, stopReason: null } }); },
  switchToManual: () => { const state = get(); const session = state.autoExpeditionSession; set({ automationArmed: false, automationTransitionDueAt: null, automationTransitionInFlight: false, automationNotice: 'Automation stopped. Current expedition continues manually.', ...(session && ['running', 'saving-result', 'countdown'].includes(session.status) ? { autoExpeditionSession: { ...session, status: 'stopped', endedAt: performance.now(), nextStartAt: null, stopReason: 'Switched to manual control.', recordingClosed: true } } : {}) }); if (document.hidden) useCombatStore.getState().setPaused(true, performance.now()); },
  dismissAutoExpeditionSession: () => {
    const state = get(); const session = state.autoExpeditionSession;
    if (!session || session.status === 'running' || session.status === 'saving-result' || session.status === 'countdown') return;
    if (!session.recordingClosed && state.expedition && state.expedition.id === session.currentExpeditionId && !session.recordedExpeditionIds.includes(state.expedition.id)) return;
    set({ autoExpeditionSession: null });
  },
  finalizeAutoExpeditionResult: async (expedition, outcome) => {
    const initial = get();
    if (initial.lastEconomySettlementId === expedition.id || initial.economySettlementInFlight) return;
    const currentSession = initial.autoExpeditionSession;
    const session = currentSession && currentSession.currentExpeditionId === expedition.id && !currentSession.recordingClosed && !currentSession.recordedExpeditionIds.includes(expedition.id) && ['running', 'stopped'].includes(currentSession.status) ? currentSession : null;
    const isVictory = outcome === 'victory'; const isRetreat = outcome === 'retreat';
    const updatedSession: AutoExpeditionSession | null = session ? {
      ...session,
      status: 'saving-result',
      completedExpeditions: session.completedExpeditions + 1,
      victories: session.victories + (isVictory ? 1 : 0),
      retreats: session.retreats + (isRetreat ? 1 : 0),
      defeats: session.defeats + (outcome === 'defeat' ? 1 : 0),
      goldSecured: session.goldSecured + (outcome === 'defeat' ? 0 : expedition.securedGold),
      xpEarned: session.xpEarned + expedition.earnedXp,
      lootSecured: outcome === 'defeat' ? session.lootSecured : addItems(session.lootSecured, expedition.loot),
      nextStartAt: null,
      recordedExpeditionIds: [...session.recordedExpeditionIds, expedition.id],
    } : null;
    let working = initial;
    const notices: string[] = [];
    let pipelineError: string | null = null;
    let guildClaimed = false; let guildGold = 0; let guildXp = 0; let guildLoot: Inventory = [];
    let lootSold: Inventory = []; let lootSaleGold = 0; let potionsBought: Inventory = []; let restockCost = 0;

    const canClaim = working.unlockedTalents.includes('guild-steward') && working.automationSettings.autoClaimGuildRewards && working.guild.founded;
    if (canClaim && !working.guildWriterActive) {
      notices.push('Guild rewards could not be claimed because this tab does not own the guild writer.');
      pipelineError = 'Guild rewards could not be claimed.';
    } else if (canClaim) {
      const claimed = claimAllGuildRewards(working);
      if (claimed) {
        guildClaimed = true; guildGold = claimed.netGold; guildXp = claimed.xp; guildLoot = claimed.loot;
        const totalXp = working.totalXp + claimed.xp;
        working = { ...working, guild: claimed.guild, gold: working.gold + claimed.netGold, totalXp, level: getLevelFromXp(totalXp), availableTalentPoints: getAvailableTalentPoints(getLevelFromXp(totalXp), working.unlockedTalents, TALENTS), inventory: addItems(working.inventory, claimed.loot), incomeStatistics: addIncome(working.incomeStatistics, 'guild', { directGold: claimed.netGold, playerXp: claimed.xp, lootValue: inventoryValue(claimed.loot, LOOT_ITEMS) }) };
      }
    }

    const personalLoot = outcome === 'defeat' ? [] : expedition.loot;
    const newlySecuredLoot = addItems(personalLoot, guildLoot).flatMap((incoming) => {
      const existing = working.inventory.find((entry) => entry.itemId === incoming.itemId)?.quantity ?? 0;
      const quantity = Math.min(incoming.quantity, existing);
      return quantity > 0 ? [{ itemId: incoming.itemId, quantity }] : [];
    });
    if (working.unlockedTalents.includes('loot-trader') && working.automationSettings.autoSellLoot) {
      const eligible = newlySecuredLoot.flatMap((entry) => {
        const definition = LOOT_ITEMS.find((item) => item.id === entry.itemId);
        return definition?.autoSellPolicy === 'ordinary' ? [{ ...entry, sellPrice: definition.sellPrice }] : [];
      });
      const baseSaleValue = eligible.reduce((total, entry) => total + entry.sellPrice * entry.quantity, 0);
      if (baseSaleValue > 0) {
        lootSold = eligible.map(({ itemId, quantity }) => ({ itemId, quantity }));
        lootSaleGold = adjustedLootSale(baseSaleValue, bonusesFor(working).lootSaleIncrease);
        working = { ...working, inventory: removeItems(working.inventory, lootSold), gold: working.gold + lootSaleGold };
      }
    }

    if (working.unlockedTalents.includes('stockkeeper') && working.automationSettings.autoRestockPotions) {
      const reserve = working.automationSettings.minimumGoldReserve;
      for (const item of CONSUMABLES) {
        const itemId = item.id as keyof AutomationSettings['restockTargets'];
        const targetSetting = working.automationSettings.restockTargets[itemId];
        if (!targetSetting.enabled) continue;
        if (!isUnlocked(item, working.completedDungeonIds)) {
          notices.push(`${item.name} restock skipped because the potion is locked or unavailable.`);
          continue;
        }
        const price = adjustedPotionPrice(item.purchasePrice, bonusesFor(working).potionPriceReduction);
        if (!Number.isSafeInteger(price) || price <= 0) {
          notices.push(`${item.name} restock skipped because its effective price is invalid.`);
          pipelineError ??= 'A potion had an invalid effective price.';
          continue;
        }
        const stock = working.consumables.find((entry) => entry.itemId === itemId)?.quantity ?? 0;
        const missing = Math.max(0, targetSetting.target - stock);
        const budget = Math.max(0, working.gold - reserve);
        const affordable = Math.floor(budget / price);
        const quantityToBuy = Math.min(missing, affordable);
        if (quantityToBuy <= 0) continue;
        const purchase = purchaseConsumableQuantity(working, itemId, quantityToBuy);
        if (!purchase) {
          notices.push(`${item.name} restock transaction was rejected.`);
          pipelineError ??= `${item.name} restock transaction failed.`;
          continue;
        }
        working = { ...working, gold: purchase.gold, consumables: purchase.consumables };
        restockCost += purchase.cost;
        potionsBought = addItems(potionsBought, [{ itemId, quantity: quantityToBuy }]);
      }
    }

    const lootKept = removeItems(newlySecuredLoot, lootSold);
    const report: EconomySettlementReport = { id: expedition.id, guildClaimed, guildGold, guildXp, guildLoot, newLootSecured: newlySecuredLoot, lootSold, lootKept, lootSaleGold, potionsBought, restockCost, remainingGold: working.gold, notices };
    const defeatStop = outcome === 'defeat';
    const retreatLimitReached = Boolean(updatedSession && updatedSession.retreats >= updatedSession.retreatLimit);
    const expeditionLimitReached = Boolean(updatedSession && updatedSession.repeatMode === 'limited' && updatedSession.completedExpeditions >= updatedSession.expeditionLimit);
    const stopReason = defeatStop ? 'Explorer defeated.' : retreatLimitReached ? 'Retreat limit reached.' : expeditionLimitReached ? 'Expedition limit reached.' : session?.stopAfterCurrent ? 'Stopped after current expedition.' : session?.status === 'stopped' ? session.stopReason : pipelineError;
    const sessionAfterPipeline = updatedSession && (pipelineError ? { ...updatedSession, status: 'stopped' as const, endedAt: updatedSession.endedAt ?? performance.now(), stopReason: pipelineError } : session?.stopAfterCurrent ? { ...updatedSession, status: 'stopped' as const, endedAt: performance.now(), stopAfterCurrent: false, stopReason: 'Stopped after current expedition.' } : updatedSession);
    const restoredExpedition = working.expedition?.id === expedition.id && session && !pipelineError && !stopReason ? { ...working.expedition, currentHp: currentPlayerStats(working).maxHp } : working.expedition;
    set({
      gold: working.gold, totalXp: working.totalXp, level: working.level, availableTalentPoints: working.availableTalentPoints, incomeStatistics: working.incomeStatistics,
      inventory: working.inventory, consumables: working.consumables, guild: working.guild, expedition: restoredExpedition,
      lastEconomySettlementId: expedition.id, economySettlementReport: report, economySettlementInFlight: true,
      ...(sessionAfterPipeline ? { autoExpeditionSession: sessionAfterPipeline } : {}),
    });
    const saved = await get().persist();
    set({ economySettlementInFlight: false });
    if (sessionAfterPipeline) {
      const latest = get().autoExpeditionSession;
      if (!latest || latest.id !== sessionAfterPipeline.id) return;
      if (!saved) { set({ automationArmed: false, automationTransitionDueAt: null, autoExpeditionSession: { ...latest, status: 'stopped', endedAt: latest.endedAt ?? performance.now(), nextStartAt: null, stopReason: 'Save failed; the next expedition was not started.' } }); return; }
      if (latest.recordingClosed || (latest.status === 'stopped' && sessionAfterPipeline.status !== 'stopped')) return;
      if (latest.stopAfterCurrent) { set({ automationArmed: false, automationTransitionDueAt: null, autoExpeditionSession: { ...latest, status: 'completed', endedAt: performance.now(), nextStartAt: null, stopAfterCurrent: false, stopReason: 'Stopped after current expedition.' } }); return; }
      if (stopReason) {
        set({ automationArmed: false, automationTransitionDueAt: null, autoExpeditionSession: { ...latest, status: defeatStop || retreatLimitReached || (session?.status === 'stopped' && !expeditionLimitReached) || pipelineError ? 'stopped' : 'completed', endedAt: latest.endedAt ?? performance.now(), nextStartAt: null, stopReason } });
        return;
      }
      if (latest.status === 'stopped') return;
      set({ autoExpeditionSession: { ...latest, status: 'countdown', nextStartAt: performance.now() + 2_000, stopReason: null } });
    }
  },
  discoverTalisman: (talismanId) => {
    const updated = addDiscoveredTalisman(get().discoveredTalismanIds, talismanId);
    if (!updated.added) return false;
    set({ discoveredTalismanIds: updated.discoveredTalismanIds });
    return true;
  },
  startExpedition: async (dungeonId, random, automated = false) => {
    const state = get();
    if (state.economySettlementInFlight || state.activeExpeditionMarker || (state.expedition !== null && state.expedition.phase !== 'result')) return;
    const dungeon = DUNGEONS.find((item) => item.id === dungeonId);
    if (!dungeon || !isDungeonUnlocked(dungeon, state.completedDungeonIds)) return;
    if (automated && (!state.completedDungeonIds.includes(dungeonId) || !state.unlockedTalents.includes('auto-advance') || !state.automationSettings.autoAdvance)) {
      set({ automationNotice: !state.completedDungeonIds.includes(dungeonId) ? 'Automation requires a personally completed dungeon.' : !state.unlockedTalents.includes('auto-advance') ? 'Unlock Auto Advance to automate expeditions.' : 'Enable Auto Advance in Automation Settings first.' });
      return;
    }
    const rooms = generateRooms(dungeon, random); const talismanBonuses = getTalismanBonuses(state.discoveredTalismanIds); const stats = currentPlayerStats(state, {}, talismanBonuses);
    const expedition = initialRoomState(crypto.randomUUID(), dungeon.id, rooms, stats.maxHp, automated ? 'personalAuto' : 'personalManual', talismanBonuses);
    set({ uiPreferences: { ...state.uiPreferences, exploration: { ...state.uiPreferences.exploration, lastDungeonId: dungeonId } } });
    const plannedStartItems = automated ? plannedStatPotionIds(state, expedition, 'expedition-start') : [];
    const predictedStartExpedition = expeditionWithPlannedBuffs(expedition, plannedStartItems);
    let initialPrediction: { roomIndex: number; prediction: CombatPrediction } | null = null;
    if (automated && state.automationSettings.avoidPredictedDefeat && state.unlockedTalents.includes('safe-passage')) {
      let hp = stats.maxHp;
      const predictionRoom = rooms.find((room) => room.type !== 'treasure');
      if (predictionRoom) {
        for (const room of rooms) {
          if (room === predictionRoom) break;
          if (room.type === 'treasure') hp = Math.min(stats.maxHp, hp + bonusesFor(state).treasureHealing);
        }
        const prediction = predictRoom(state, predictedStartExpedition, predictionRoom, hp);
        initialPrediction = { roomIndex: predictionRoom.index, prediction };
        if (prediction.status !== 'victory') {
          set({ automationNotice: prediction.status === 'defeat' ? `Automated start refused: predicted defeat in Room ${predictionRoom.index + 1}.` : `Automated start refused: prediction unavailable. ${prediction.reason}` , automationFeedback: [], automationPrediction: initialPrediction, automationArmed: false, automationTransitionDueAt: null, automationTransitionInFlight: false });
          return;
        }
      }
    }
    set({ activeExpeditionMarker: markerFromExpedition(expedition), ...(state.autoExpeditionSession?.status === 'running' && state.autoExpeditionSession.dungeonId === dungeonId ? { autoExpeditionSession: { ...state.autoExpeditionSession, currentExpeditionId: expedition.id } } : {}) });
    if (!await get().persist()) { set({ activeExpeditionMarker: null, uiPreferences: state.uiPreferences, automationArmed: false, automationTransitionDueAt: null, automationTransitionInFlight: false }); return; }
    const activeSessionAfterMarker = get().autoExpeditionSession;
    if (automated && state.autoExpeditionSession && activeSessionAfterMarker?.id === state.autoExpeditionSession.id && activeSessionAfterMarker.status !== 'running') {
      set({ activeExpeditionMarker: null, uiPreferences: state.uiPreferences, automationArmed: false, automationTransitionDueAt: null, automationTransitionInFlight: false });
      await get().persist();
      return;
    }
    set({ expedition: automated ? { ...expedition, phase: 'preparation' } : expedition, activeExpeditionMarker: null, automationArmed: automated, automationNotice: null, automationFeedback: [], automationPrediction: initialPrediction, automationTransitionDueAt: null, automationTransitionInFlight: false, economySettlementReport: null });
    if (automated) { await get().completeAutomatedPreparation(expedition.id); return; }
    const first = rooms[0];
    if (first.type === 'treasure') get().resolveTreasureRoom(); else startRoomCombat(get(), expedition, first);
  },
  completeAutomatedPreparation: async (expeditionId) => {
    const initial = get(); const expedition = initial.expedition;
    if (!initial.automationArmed || !expedition || expedition.id !== expeditionId || expedition.phase !== 'preparation' || !initial.unlockedTalents.includes('auto-advance') || !initial.completedDungeonIds.includes(expedition.dungeonId)) return;
    set({ automationTransitionInFlight: true, automationFeedback: [] });
    try {
      const feedback: string[] = [];
      const plannedIds = plannedStatPotionIds(get(), get().expedition ?? expedition, 'expedition-start');
      for (const [itemId, configuredMode] of [['attack-potion', get().automationSettings.autoAttackPotion], ['defense-potion', get().automationSettings.autoDefensePotion]] as const) {
        if (configuredMode !== 'expedition-start') continue;
        if (!plannedIds.includes(itemId)) {
          const itemName = itemId === 'attack-potion' ? 'Attack Potion' : 'Defense Potion';
          if (potionQuantity(get(), itemId) === 0) feedback.push(`Auto Buff skipped · No ${itemName} available`);
          continue;
        }
        const used = await get().useAutomationConsumable(itemId);
        const current = get();
        if (!current.automationArmed || current.expedition?.id !== expeditionId || current.expedition.phase !== 'preparation') return;
        if (!used.ok) {
          if (!used.ok && used.reason === 'save-failed') { set({ automationFeedback: feedback }); return; }
          feedback.push(`Auto Buff skipped · ${itemId === 'attack-potion' ? 'Attack' : 'Defense'} Potion unavailable`);
        } else feedback.push(`Auto Buff · ${itemId === 'attack-potion' ? 'Attack' : 'Defense'} Potion activated`);
      }
      let current = get();
      const activeExpedition = current.expedition;
      if (!current.automationArmed || !activeExpedition || activeExpedition.id !== expeditionId || activeExpedition.phase !== 'preparation') return;
      const firstCombatRoom = activeExpedition.rooms.find((room) => room.type !== 'treasure');
      if (firstCombatRoom && current.automationSettings.avoidPredictedDefeat && current.unlockedTalents.includes('safe-passage')) {
        let hp = activeExpedition.currentHp;
        for (const room of activeExpedition.rooms) {
          if (room === firstCombatRoom) break;
          if (room.type === 'treasure') hp = Math.min(currentPlayerStats(current).maxHp, hp + bonusesFor(current).treasureHealing);
        }
        const prediction = predictRoom(current, activeExpedition, firstCombatRoom, hp);
        if (prediction.status !== 'victory') {
          set({ automationArmed: false, automationTransitionDueAt: null, automationPrediction: { roomIndex: firstCombatRoom.index, prediction }, automationNotice: prediction.status === 'defeat' ? `Automated start refused after preparation: predicted defeat in Room ${firstCombatRoom.index + 1}. Start manually or return to Town.` : `Prediction unavailable after preparation: ${prediction.reason} Start manually or return to Town.`, automationFeedback: feedback });
          return;
        }
      }
      current = get();
      const ready = current.expedition;
      if (!ready || ready.id !== expeditionId || ready.phase !== 'preparation') return;
      const room = ready.rooms[ready.currentRoomIndex];
      const inRoom = { ...ready, phase: 'room' as const };
      set({ expedition: inRoom, automationFeedback: feedback, automationTransitionInFlight: false });
      if (room.type === 'treasure') get().resolveTreasureRoom(); else startRoomCombat(get(), inRoom, room);
    } finally {
      set({ automationTransitionInFlight: false });
    }
  },
  startPreparedCombatManually: () => {
    const state = get(); const expedition = state.expedition;
    if (!expedition || expedition.phase !== 'preparation' || state.automationTransitionInFlight) return;
    const room = expedition.rooms[expedition.currentRoomIndex];
    const inRoom = { ...expedition, phase: 'room' as const };
    set({ expedition: inRoom, automationArmed: false, automationTransitionDueAt: null, automationNotice: state.automationNotice, automationTransitionInFlight: false });
    if (room.type === 'treasure') get().resolveTreasureRoom(); else startRoomCombat(get(), inRoom, room);
  },
  resolveCombat: async (result, currentHp, elapsedMs) => {
    const state = get(); const expedition = state.expedition;
    if (!expedition || expedition.phase !== 'room') return;
    const room = expedition.rooms[expedition.currentRoomIndex]; if (room.type === 'treasure') return;
    const target = encounterForRoom(room); if (!target) return;
    const victory = result === 'victory'; const talents = bonusesFor(state);
    const xpCalculation = victory ? applyFractionalReward(target.xpReward, talents.xpRewardIncrease + expedition.talismanBonuses.personalXp, state.xpRemainder) : { reward: 0, remainder: state.xpRemainder };
    const goldCalculation = victory ? applyFractionalReward(target.goldReward, talents.goldRewardIncrease + expedition.talismanBonuses.personalGold, expedition.goldRemainder) : { reward: 0, remainder: expedition.goldRemainder };
    const earnedXp = xpCalculation.reward;
    const tempGold = goldCalculation.reward;
    const drops = victory ? rollLoot(LOOT_TABLES[target.id], Math.random, talents.lootChanceIncrease) : [];
    // Keep ordinary loot RNG draws in their existing order; talisman discovery is an independent final roll.
    const isFinalBossVictory = victory && room.type === 'boss' && target.isBoss && expedition.currentRoomIndex === expedition.rooms.length - 1;
    const talismanDrop = isFinalBossVictory
      ? attemptDungeonTalismanDiscovery(expedition.dungeonId, state.discoveredTalismanIds)
      : undefined;
    const discoveredTalismanId = talismanDrop && get().discoverTalisman(talismanDrop.id) ? talismanDrop.id : undefined;
    const expeditionLoot = addItems(expedition.loot, drops);
    const incomeSource = expedition.incomeSource;
    const sourceIncome = expedition.incomeAttribution[incomeSource];
    const incomeAttribution = victory ? { ...expedition.incomeAttribution, [incomeSource]: { directGold: sourceIncome.directGold + tempGold, loot: addItems(sourceIncome.loot, drops) } } : expedition.incomeAttribution;
    const incomeStatistics = addIncome(state.incomeStatistics, incomeSource, { playerXp: earnedXp });
    const victoryHeal = victory && !target.isBoss ? Math.min(talents.victoryHealing, Math.max(0, currentPlayerStats(state).maxHp - currentHp)) : 0;
    const healedHp = Math.min(currentPlayerStats(state).maxHp, currentHp + victoryHeal);
    const roomHealingMessages = victoryHeal > 0 ? [...expedition.roomHealingMessages, `Second Wind: Restored ${victoryHeal} HP`] : expedition.roomHealingMessages;
    const updated = { ...expedition, loot: expeditionLoot, incomeAttribution, goldRemainder: goldCalculation.remainder, currentRoomLoot: drops, currentHp: healedHp, roomHealingMessages, currentRoomGoldReward: tempGold, currentRoomXpReward: earnedXp, activeElapsedMs: expedition.activeElapsedMs + elapsedMs, completedRooms: victory ? expedition.completedRooms + 1 : expedition.completedRooms, defeatedMonsters: victory ? expedition.defeatedMonsters + 1 : expedition.defeatedMonsters, temporaryGold: expedition.temporaryGold + tempGold, earnedXp: expedition.earnedXp + earnedXp };
    const totalXp = state.totalXp + earnedXp; const level = getLevelFromXp(totalXp); const availableTalentPoints = getAvailableTalentPoints(level, state.unlockedTalents, TALENTS);
    const completedDungeonIds = victory && room.type === 'boss' ? [...new Set([...state.completedDungeonIds, expedition.dungeonId])] : state.completedDungeonIds;
    const previousDungeonRank = getDungeonProgression(state.completedDungeonIds).highestRank;
    const nextDungeonRank = getDungeonProgression(completedDungeonIds).highestRank;
    const guild = state.guild.founded && state.guild.recruitmentSelection && nextDungeonRank > previousDungeonRank && nextDungeonRank > state.guild.recruitmentSelection.dungeonRank
      ? { ...state.guild, revision: state.guild.revision + 1, recruitmentSelection: generateRecruitmentSelection(nextDungeonRank) }
      : state.guild;
    let terminalOutcome: 'victory' | 'retreat' | 'defeat' | null = null;
    let terminalExpedition: ExpeditionState | null = null;
    if (!victory) {
      terminalOutcome = 'defeat';
      set({ expedition: { ...updated, phase: 'result', result: 'failed', lostGold: updated.temporaryGold, temporaryGold: 0, temporaryAttackBonus: 0, temporaryDefenseBonus: 0 }, activeExpeditionMarker: null, lastLostLoot: expeditionLoot, lootValue: adjustedLootSale(inventoryValue(expeditionLoot, LOOT_ITEMS), talents.lootSaleIncrease), totalXp, xpRemainder: xpCalculation.remainder, incomeStatistics, level, availableTalentPoints, automationArmed: false, automationTransitionDueAt: null });
    } else if (isFinalBossVictory) {
      terminalOutcome = 'victory';
      set({ expedition: { ...updated, phase: 'result', result: 'completed', securedGold: updated.temporaryGold, temporaryGold: 0, temporaryAttackBonus: 0, temporaryDefenseBonus: 0, ...(discoveredTalismanId ? { discoveredTalismanId } : {}) }, activeExpeditionMarker: null, inventory: addItems(state.inventory, expeditionLoot), lastLoot: expeditionLoot, lootValue: adjustedLootSale(inventoryValue(expeditionLoot, LOOT_ITEMS), talents.lootSaleIncrease), totalXp, xpRemainder: xpCalculation.remainder, incomeStatistics: secureExpeditionIncome(incomeStatistics, updated), level, availableTalentPoints, gold: state.gold + updated.temporaryGold, completedDungeonIds, guild, automationArmed: false, automationTransitionDueAt: null });
    } else set({ expedition: { ...updated, phase: 'decision' }, totalXp, xpRemainder: xpCalculation.remainder, incomeStatistics, level, availableTalentPoints, automationTransitionDueAt: state.automationArmed ? performance.now() + 1_000 : null });
    terminalExpedition = get().expedition;
    useCombatStore.getState().reset();
    if (terminalOutcome && terminalExpedition) await get().finalizeAutoExpeditionResult(terminalExpedition, terminalOutcome);
    else await get().persist();
  },
  resolveTreasureRoom: () => {
    const state = get(); const expedition = state.expedition;
    if (!expedition || expedition.phase !== 'room' || expedition.rooms[expedition.currentRoomIndex]?.type !== 'treasure') return;
    const talents = bonusesFor(state);
    const reward = getTreasureReward(expedition.dungeonId);
    const goldCalculation = applyFractionalReward(reward.goldReward, expedition.talismanBonuses.personalGold, expedition.goldRemainder);
    const bonusGoldReward = goldCalculation.reward;
    const baseDrops = rollLoot(treasureTable(reward), Math.random, talents.lootChanceIncrease);
    const extraTreasureItems = talents.treasureItems.map((item) => ({ itemId: item.itemId, quantity: item.quantity }));
    const drops = addItems(baseDrops, extraTreasureItems);
    const restingHeal = Math.min(talents.treasureHealing, Math.max(0, currentPlayerStats(state).maxHp - expedition.currentHp));
    const roomHealingMessages = restingHeal > 0 ? [...expedition.roomHealingMessages, `Resting Place: Restored ${restingHeal} HP`] : expedition.roomHealingMessages;
    const incomeSource = expedition.incomeSource;
    const sourceIncome = expedition.incomeAttribution[incomeSource];
    set({ expedition: { ...expedition, goldRemainder: goldCalculation.remainder, incomeAttribution: { ...expedition.incomeAttribution, [incomeSource]: { directGold: sourceIncome.directGold + bonusGoldReward, loot: addItems(sourceIncome.loot, drops) } }, loot: addItems(expedition.loot, drops), currentRoomLoot: drops, currentHp: expedition.currentHp + restingHeal, roomHealingMessages, currentRoomGoldReward: bonusGoldReward, currentRoomXpReward: 0, temporaryGold: expedition.temporaryGold + bonusGoldReward, completedRooms: expedition.completedRooms + 1, phase: 'decision' }, automationTransitionDueAt: state.automationArmed ? performance.now() + 1_000 : null });
    void get().persist();
  },
  collectTreasure: () => get().resolveTreasureRoom(),
  continueExpedition: () => {
    const current = get(); const expedition = current.expedition; if ((current.automationTransitionInFlight && !performingAutomationTransition) || !expedition || expedition.phase !== 'decision') return;
    if (current.automationArmed && !performingAutomationTransition) {
      set({ automationArmed: false, automationTransitionDueAt: null, automationNotice: null, ...(current.autoExpeditionSession && ['running', 'countdown'].includes(current.autoExpeditionSession.status) ? { autoExpeditionSession: { ...current.autoExpeditionSession, status: 'stopped', endedAt: current.autoExpeditionSession.endedAt ?? performance.now(), nextStartAt: null, stopReason: 'Automation stopped manually by continuing the expedition.' } } : {}) });
    }
    const nextIndex = expedition.currentRoomIndex + 1; const room = expedition.rooms[nextIndex]; if (!room) return;
    const next = { ...expedition, currentRoomIndex: nextIndex, phase: 'room' as const, roomHealingMessages: [], currentRoomGoldReward: 0, currentRoomXpReward: 0 };
    set({ expedition: next });
    if (room.type === 'treasure') get().resolveTreasureRoom(); else startRoomCombat(get(), next, room);
  },
  returnToTown: async (automaticRetreat = false) => {
    let state = get(); let expedition = state.expedition; if ((state.automationTransitionInFlight && !performingAutomationTransition) || !expedition || (expedition.phase !== 'decision' && expedition.phase !== 'preparation')) return;
    if (!automaticRetreat && state.autoExpeditionSession && ['running', 'countdown', 'saving-result'].includes(state.autoExpeditionSession.status)) { get().stopAutoExpeditionSession('Automation stopped manually by returning to town.'); state = get(); expedition = state.expedition; }
    if (!expedition) return;
    if (state.automationArmed && !performingAutomationTransition) set({ automationArmed: false, automationTransitionDueAt: null, automationNotice: null });
    const securedGold = expedition.temporaryGold;
    set({ gold: state.gold + securedGold, inventory: addItems(state.inventory, expedition.loot), incomeStatistics: secureExpeditionIncome(state.incomeStatistics, expedition), lastLoot: expedition.loot, lootValue: adjustedLootSale(inventoryValue(expedition.loot, LOOT_ITEMS), bonusesFor(state).lootSaleIncrease), activeExpeditionMarker: null, expedition: { ...expedition, phase: 'result', result: 'ended', securedGold, temporaryGold: 0, currentHp: currentPlayerStats(state).maxHp, temporaryAttackBonus: 0, temporaryDefenseBonus: 0 }, automationArmed: false, automationTransitionDueAt: null });
    const endedExpedition = get().expedition;
    useCombatStore.getState().reset();
    if (endedExpedition) await get().finalizeAutoExpeditionResult(endedExpedition, 'retreat');
    else await get().persist();
  },
  buyEquipment: (itemId) => { const state = get(); const item = EQUIPMENT.find((entry) => entry.id === itemId); if (state.economySettlementInFlight || !item || item.purchasePrice === null || !isUnlocked(item, state.completedDungeonIds) || hasActiveExpedition(state) || state.ownedEquipment.some((entry) => entry.itemId === itemId) || state.gold < item.purchasePrice) return false; const { [itemId]: _discardedUpgradeRank, ...equipmentUpgradeRanks } = state.equipmentUpgradeRanks; set({ gold: state.gold - item.purchasePrice, ownedEquipment: [...state.ownedEquipment, { itemId, purchasePrice: item.purchasePrice }], equipmentUpgradeRanks }); void get().persist(); return true; },
  upgradeEquipment: (itemId, targetRank) => {
    if (equipmentUpgradeTransactionsInFlight.has(itemId)) return false;
    equipmentUpgradeTransactionsInFlight.add(itemId);
    try {
      const state = get();
      const item = EQUIPMENT.find((entry) => entry.id === itemId);
      const autoSessionActive = state.autoExpeditionSession !== null && ['running', 'saving-result', 'countdown'].includes(state.autoExpeditionSession.status);
      if (!state.hydrated || state.economySettlementInFlight || !state.completedDungeonIds.includes(BLACKSMITH_UNLOCK_DUNGEON_ID) || state.expedition !== null || state.activeExpeditionMarker !== null || state.automationArmed || state.automationTransitionInFlight || autoSessionActive || !item || !isUpgradeableEquipment(item) || !state.ownedEquipment.some((entry) => entry.itemId === itemId)) return false;
      const currentRank = getEquipmentUpgradeRank(state.equipmentUpgradeRanks, itemId);
      if (targetRank !== currentRank + 1 || targetRank > BLACKSMITH_MAX_RANK) return false;
      const cost = getEquipmentUpgradeCost(item, targetRank);
      const trophy = getEquipmentTrophyRequirement(itemId);
      if (!cost || !trophy || state.gold < cost.gold) return false;
      const trophyEntry = state.inventory.find((entry) => entry.itemId === trophy.trophyId);
      if (!trophyEntry || trophyEntry.quantity < cost.trophyCount) return false;
      set({ gold: state.gold - cost.gold, inventory: consumeInventoryQuantity(state.inventory, trophy.trophyId, cost.trophyCount), equipmentUpgradeRanks: { ...state.equipmentUpgradeRanks, [itemId]: targetRank } });
      void get().persist();
      return true;
    } finally { equipmentUpgradeTransactionsInFlight.delete(itemId); }
  },
  unlockTalent: (talentId) => {
    const state = get(); if (!state.hydrated || state.expedition || state.activeExpeditionMarker || state.economySettlementInFlight) return false;
    const level = getLevelFromXp(state.totalXp); const availableTalentPoints = getAvailableTalentPoints(level, state.unlockedTalents, TALENTS);
    if (!canUnlockTalent(talentId, state.unlockedTalents, availableTalentPoints, TALENTS)) return false;
    const unlockedTalents = [...state.unlockedTalents, talentId]; const remainingPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS);
    useCombatStore.getState().setAllowedSpeeds(getUnlockedCombatSpeeds(unlockedTalents, TALENTS));
    set({ unlockedTalents, level, availableTalentPoints: remainingPoints });
    void get().persist(); return true;
  },
  buyConsumable: async (itemId, quantity) => {
    if (consumablePurchasesInFlight.has(itemId)) return false;
    consumablePurchasesInFlight.add(itemId);
    try {
      const state = get();
      const currentQuantity = state.consumables.find((entry) => entry.itemId === itemId)?.quantity ?? 0;
      if (!state.hydrated || state.economySettlementInFlight || !Number.isSafeInteger(quantity) || quantity <= 0 || !Number.isSafeInteger(currentQuantity + quantity)) return false;
      const purchase = purchaseConsumableQuantity(state, itemId, quantity);
      if (!purchase) return false;
      set({ gold: purchase.gold, consumables: purchase.consumables });
      return await get().persist();
    } finally { consumablePurchasesInFlight.delete(itemId); }
  },  useConsumable: (itemId) => {
    const state = get();
    if (state.automationTransitionInFlight) return { ok: false, reason: 'unavailable' };
    const mutation = prepareConsumableUse(state, itemId);
    if (!mutation.result.ok) return mutation.result;
    const activeSession = state.autoExpeditionSession;
    set({ consumables: mutation.inventory, expedition: mutation.expedition, ...(state.automationArmed ? { automationArmed: false, automationTransitionDueAt: null, automationNotice: 'Automation stopped by a manual action.' } : {}), ...(activeSession && activeSession.currentExpeditionId === state.expedition?.id ? { autoExpeditionSession: { ...activeSession, status: 'stopped', endedAt: activeSession.endedAt ?? performance.now(), stopReason: 'Automation stopped manually after a manual action.', nextStartAt: null, potionsUsed: activeSession.potionsUsed + 1 } } : {}) });
    void get().persist();
    return mutation.result;
  },
  useAutomationConsumable: async (itemId) => {
    const state = get(); const expedition = state.expedition; const item = CONSUMABLES.find((entry) => entry.id === itemId);
    if (!state.automationArmed || !expedition || !item || !state.unlockedTalents.includes(item.effect === 'heal' ? 'field-medic' : 'battle-preparation')) return { ok: false, reason: 'unavailable' };
    if (item.effect === 'heal') {
      const maxHp = currentPlayerStats(state).maxHp;
      if (!state.automationSettings.autoHealingPotion || state.automationSettings.healingPotionType !== itemId || expedition.phase !== 'decision' || expedition.currentHp <= 0 || expedition.currentHp >= maxHp || 100 * expedition.currentHp > state.automationSettings.healingHpThreshold * maxHp) return { ok: false, reason: 'unavailable' };
    } else {
      const expectedMode = expedition.phase === 'preparation' ? 'expedition-start' : expedition.phase === 'decision' && expedition.rooms[expedition.currentRoomIndex + 1]?.type === 'boss' ? 'before-boss' : 'disabled';
      const configuredMode = item.effect === 'attack-boost' ? state.automationSettings.autoAttackPotion : state.automationSettings.autoDefensePotion;
      if (configuredMode !== expectedMode || expectedMode === 'disabled') return { ok: false, reason: 'unavailable' };
    }
    const mutation = prepareConsumableUse(state, itemId, ['preparation', 'decision']);
    if (!mutation.result.ok) return mutation.result;
    const activeSession = state.autoExpeditionSession;
    set({ consumables: mutation.inventory, expedition: mutation.expedition, ...(activeSession && activeSession.currentExpeditionId === expedition.id && !activeSession.recordedExpeditionIds.includes(expedition.id) ? { autoExpeditionSession: { ...activeSession, potionsUsed: activeSession.potionsUsed + 1 } } : {}) });
    if (await get().persist()) return mutation.result;
    set({ consumables: state.consumables, expedition: get().expedition?.id === expedition.id ? state.expedition : get().expedition, automationArmed: false, automationTransitionDueAt: null, automationNotice: 'Potion use could not be saved. Automation stopped before the next combat.', ...(state.autoExpeditionSession ? { autoExpeditionSession: { ...state.autoExpeditionSession, status: 'stopped', endedAt: state.autoExpeditionSession.endedAt ?? performance.now(), nextStartAt: null, potionsUsed: state.autoExpeditionSession.potionsUsed, stopReason: 'Save failed; automation stopped.' } } : {}) });
    return { ok: false, reason: 'save-failed' };
  },
  equipEquipment: (itemId) => { const state = get(); const item = EQUIPMENT.find((entry) => entry.id === itemId); if (state.economySettlementInFlight || !item || hasActiveExpedition(state) || !state.ownedEquipment.some((entry) => entry.itemId === itemId)) return false; set(item.slot === 'weapon' ? { equippedWeaponId: itemId } : { equippedArmorId: itemId }); void get().persist(); return true; },
  sellEquipment: (itemId) => { const state = get(); const owned = state.ownedEquipment.find((entry) => entry.itemId === itemId); if (state.economySettlementInFlight || !owned || owned.purchasePrice === null || itemId === state.equippedWeaponId || itemId === state.equippedArmorId || hasActiveExpedition(state)) return false; const { [itemId]: _discardedUpgradeRank, ...equipmentUpgradeRanks } = state.equipmentUpgradeRanks; set({ ownedEquipment: state.ownedEquipment.filter((entry) => entry.itemId !== itemId), equipmentUpgradeRanks, gold: state.gold + resaleValue(owned.purchasePrice) }); void get().persist(); return true; },
  sellLoot: (itemId, quantity) => {
    const state = get(); const entry = state.inventory.find((item) => item.itemId === itemId); const definition = LOOT_ITEMS.find((item) => item.id === itemId);
    if (state.economySettlementInFlight || !entry || !definition || !Number.isInteger(quantity) || quantity < 1 || quantity > entry.quantity || hasActiveExpedition(state)) return false;
    const inventory = state.inventory.flatMap((item) => item.itemId !== itemId ? [item] : item.quantity > quantity ? [{ ...item, quantity: item.quantity - quantity }] : []);
    const value = adjustedLootSale(definition.sellPrice * quantity, bonusesFor(state).lootSaleIncrease);
    set({ inventory, gold: state.gold + value }); void get().persist(); return true;
  },
  sellAllLoot: () => { const state = get(); if (state.economySettlementInFlight || !state.inventory.length || hasActiveExpedition(state)) return false; const value = adjustedLootSale(inventoryValue(state.inventory, LOOT_ITEMS), bonusesFor(state).lootSaleIncrease); set({ inventory: [], gold: state.gold + value }); void get().persist(); return true; },
  sellAllOrdinaryLoot: () => { const state = get(); if (state.economySettlementInFlight || hasActiveExpedition(state)) return false; const ordinary = state.inventory.filter((entry) => { const definition = LOOT_ITEMS.find((item) => item.id === entry.itemId); return definition && definition.lootType !== 'boss-trophy' && definition.autoSellPolicy !== 'protected'; }); if (ordinary.length === 0) return false; const ordinaryIds = new Set(ordinary.map((entry) => entry.itemId)); const value = adjustedLootSale(inventoryValue(ordinary, LOOT_ITEMS), bonusesFor(state).lootSaleIncrease); set({ inventory: state.inventory.filter((entry) => !ordinaryIds.has(entry.itemId)), gold: state.gold + value }); void get().persist(); return true; },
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
    if (!state.guildWriterActive || state.guild.founded || hasActiveExpedition(state) || !state.completedDungeonIds.includes(GUILD_CREATION_DUNGEON_ID) || state.gold < GUILD_CREATION_COST) return false;
    set({ gold: state.gold - GUILD_CREATION_COST, guild: { ...state.guild, founded: true, openRecruitmentSlots: Math.max(state.guild.openRecruitmentSlots, FREE_GUILD_RECRUITMENT_SLOTS), revision: state.guild.revision + 1 } });
    void get().persist();
    return true;
  },
  unlockRecruitmentSlot: () => {
    const state = get();
    const nextSlot = state.guild.openRecruitmentSlots + 1;
    const maxSlots = getGuildCapacity(state.completedDungeonIds);
    const price = getRecruitmentSlotPrice(nextSlot);
    if (recruitmentSlotPurchaseInFlight || !state.guildWriterActive || !state.guild.founded || hasActiveExpedition(state) || nextSlot <= FREE_GUILD_RECRUITMENT_SLOTS || nextSlot > maxSlots || state.gold < price) return false;
    recruitmentSlotPurchaseInFlight = true;
    set({ gold: state.gold - price, recruitmentSlotUnlockInFlight: true, guild: { ...state.guild, openRecruitmentSlots: nextSlot, revision: state.guild.revision + 1 } });
    void get().persist().then((saved) => {
      if (!saved) set((current) => current.guild.openRecruitmentSlots === nextSlot ? { gold: current.gold + price, guild: { ...current.guild, openRecruitmentSlots: nextSlot - 1, revision: current.guild.revision + 1 } } : {});
    }).finally(() => { recruitmentSlotPurchaseInFlight = false; set({ recruitmentSlotUnlockInFlight: false }); });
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
    const capacity = getOpenGuildCapacity(state.completedDungeonIds, state.guild.openRecruitmentSlots);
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
    const capacity = getOpenGuildCapacity(state.completedDungeonIds, state.guild.openRecruitmentSlots);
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
      incomeStatistics: addIncome(state.incomeStatistics, 'guild', { directGold: explorer.pending.netGold, playerXp: explorer.pending.xp, lootValue: inventoryValue(explorer.pending.loot, LOOT_ITEMS) }),
    });
    void get().persist();
    return true;
  },
  claimExplorerRewards: (explorerId) => {
    const state = get();
    if (state.economySettlementInFlight) return false;
    const rewards = claimAllGuildRewards(state, explorerId);
    if (!rewards) return false;
    const totalXp = state.totalXp + rewards.xp;
    const level = getLevelFromXp(totalXp);
    const unlockedTalents = state.unlockedTalents;
    set({ guild: rewards.guild, gold: state.gold + rewards.netGold, totalXp, level, availableTalentPoints: getAvailableTalentPoints(level, unlockedTalents, TALENTS), inventory: addItems(state.inventory, rewards.loot), incomeStatistics: addIncome(state.incomeStatistics, 'guild', { directGold: rewards.netGold, playerXp: rewards.xp, lootValue: inventoryValue(rewards.loot, LOOT_ITEMS) }) });
    void get().persist();
    return true;
  },
  upgradeGuild: (upgradeId) => {
    const state = get();
    const definition = GUILD_UPGRADES.find((upgrade) => upgrade.id === upgradeId);
    if (state.economySettlementInFlight || !state.guildWriterActive || !state.guild.founded || hasActiveExpedition(state) || !definition || guildUpgradePurchasesInFlight.has(upgradeId)) return false;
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
    const fieldMedicUnlocked = state.unlockedTalents.includes('field-medic');
    const battlePreparationUnlocked = state.unlockedTalents.includes('battle-preparation');
    const endlessExpeditionsUnlocked = state.unlockedTalents.includes('endless-expeditions');
    const threshold = next.hpRetreatThreshold === undefined ? state.automationSettings.hpRetreatThreshold : Math.max(5, Math.min(90, Math.round(next.hpRetreatThreshold / 5) * 5));
    const healingThreshold = next.healingHpThreshold === undefined ? state.automationSettings.healingHpThreshold : Math.max(10, Math.min(90, Math.round(next.healingHpThreshold / 5) * 5));
    const selectedHealingItem = next.healingPotionType === undefined ? undefined : CONSUMABLES.find((item) => item.id === next.healingPotionType && item.effect === 'heal');
    const selectedAttackItem = next.attackPotionType === undefined ? undefined : CONSUMABLES.find((item) => item.id === next.attackPotionType && item.effect === 'attack-boost');
    const selectedDefenseItem = next.defensePotionType === undefined ? undefined : CONSUMABLES.find((item) => item.id === next.defensePotionType && item.effect === 'defense-boost');
    const lootTraderUnlocked = state.unlockedTalents.includes('loot-trader');
    const stockkeeperUnlocked = state.unlockedTalents.includes('stockkeeper');
    const guildStewardUnlocked = state.unlockedTalents.includes('guild-steward');
    const incomingTargets = next.restockTargets ?? {};
    const restockTargets = { ...state.automationSettings.restockTargets };
    for (const item of CONSUMABLES) {
      const itemId = item.id as keyof AutomationSettings['restockTargets'];
      const target = incomingTargets[itemId];
      if (target) restockTargets[itemId] = { enabled: target.enabled, target: Number.isFinite(target.target) ? Math.max(0, Math.min(9999, Math.round(target.target))) : restockTargets[itemId].target };
    }
    const automationSettings: AutomationSettings = {
      autoAdvance: next.autoAdvance === undefined ? state.automationSettings.autoAdvance : next.autoAdvance && autoAdvanceUnlocked,
      autoRetreatHp: next.autoRetreatHp === undefined ? state.automationSettings.autoRetreatHp : next.autoRetreatHp && safePassageUnlocked,
      hpRetreatThreshold: safePassageUnlocked ? threshold : state.automationSettings.hpRetreatThreshold,
      avoidPredictedDefeat: next.avoidPredictedDefeat === undefined ? state.automationSettings.avoidPredictedDefeat : next.avoidPredictedDefeat && safePassageUnlocked,
      autoHealingPotion: next.autoHealingPotion === undefined ? state.automationSettings.autoHealingPotion : next.autoHealingPotion && fieldMedicUnlocked,
      healingHpThreshold: fieldMedicUnlocked ? healingThreshold : state.automationSettings.healingHpThreshold,
      healingPotionType: fieldMedicUnlocked && selectedHealingItem && isUnlocked(selectedHealingItem, state.completedDungeonIds) ? selectedHealingItem.id as AutomationSettings['healingPotionType'] : state.automationSettings.healingPotionType,
      attackPotionType: battlePreparationUnlocked && selectedAttackItem && isUnlocked(selectedAttackItem, state.completedDungeonIds) ? selectedAttackItem.id as AutomationSettings['attackPotionType'] : state.automationSettings.attackPotionType,
      defensePotionType: battlePreparationUnlocked && selectedDefenseItem && isUnlocked(selectedDefenseItem, state.completedDungeonIds) ? selectedDefenseItem.id as AutomationSettings['defensePotionType'] : state.automationSettings.defensePotionType,
      autoAttackPotion: next.autoAttackPotion === undefined ? state.automationSettings.autoAttackPotion : battlePreparationUnlocked ? next.autoAttackPotion : 'disabled',
      autoDefensePotion: next.autoDefensePotion === undefined ? state.automationSettings.autoDefensePotion : battlePreparationUnlocked ? next.autoDefensePotion : 'disabled',
      repeatExpedition: next.repeatExpedition === undefined ? state.automationSettings.repeatExpedition : next.repeatExpedition && endlessExpeditionsUnlocked && autoAdvanceUnlocked,
      repeatMode: endlessExpeditionsUnlocked && next.repeatMode !== undefined ? next.repeatMode : state.automationSettings.repeatMode,
      expeditionLimit: endlessExpeditionsUnlocked && next.expeditionLimit !== undefined ? Math.max(1, Math.min(1000, Math.round(next.expeditionLimit))) : state.automationSettings.expeditionLimit,
      retreatLimit: endlessExpeditionsUnlocked && next.retreatLimit !== undefined ? Math.max(1, Math.min(1000, Math.round(next.retreatLimit))) : state.automationSettings.retreatLimit,
      autoSellLoot: next.autoSellLoot === undefined ? state.automationSettings.autoSellLoot : next.autoSellLoot && lootTraderUnlocked,
      autoRestockPotions: next.autoRestockPotions === undefined ? state.automationSettings.autoRestockPotions : next.autoRestockPotions && stockkeeperUnlocked,
      autoClaimGuildRewards: next.autoClaimGuildRewards === undefined ? state.automationSettings.autoClaimGuildRewards : next.autoClaimGuildRewards && guildStewardUnlocked,
      minimumGoldReserve: next.minimumGoldReserve === undefined || !Number.isFinite(next.minimumGoldReserve) ? state.automationSettings.minimumGoldReserve : Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.round(next.minimumGoldReserve))),
      restockTargets,
    };
    const activeSession = state.autoExpeditionSession;
    const activeSessionRunning = activeSession && ['running', 'saving-result', 'countdown'].includes(activeSession.status);
    const coreSettingsChanged = automationSettings.autoAdvance !== state.automationSettings.autoAdvance || automationSettings.autoRetreatHp !== state.automationSettings.autoRetreatHp || automationSettings.hpRetreatThreshold !== state.automationSettings.hpRetreatThreshold || automationSettings.avoidPredictedDefeat !== state.automationSettings.avoidPredictedDefeat || automationSettings.autoHealingPotion !== state.automationSettings.autoHealingPotion || automationSettings.healingHpThreshold !== state.automationSettings.healingHpThreshold || automationSettings.healingPotionType !== state.automationSettings.healingPotionType || automationSettings.autoAttackPotion !== state.automationSettings.autoAttackPotion || automationSettings.autoDefensePotion !== state.automationSettings.autoDefensePotion || automationSettings.attackPotionType !== state.automationSettings.attackPotionType || automationSettings.defensePotionType !== state.automationSettings.defensePotionType;
    const stopCurrentSession = Boolean(activeSessionRunning && (!automationSettings.repeatExpedition || coreSettingsChanged));
    const disarm = coreSettingsChanged || Boolean(activeSessionRunning && !automationSettings.repeatExpedition);
    set({ automationSettings, automationArmed: disarm ? false : state.automationArmed, automationNotice: disarm ? null : state.automationNotice, automationPrediction: disarm ? null : state.automationPrediction, automationTransitionDueAt: disarm ? null : state.automationTransitionDueAt, ...(stopCurrentSession && activeSession ? { autoExpeditionSession: { ...activeSession, status: 'stopped', endedAt: activeSession.endedAt ?? performance.now(), nextStartAt: null, stopReason: 'Automation settings changed.' } } : {}) });
    if (disarm && state.automationArmed && document.hidden) useCombatStore.getState().setPaused(true, performance.now());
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
    const state = get(); const wasArmed = state.automationArmed;
    set({ automationArmed: false, automationTransitionDueAt: null, automationNotice: 'Automation stopped. You are in manual control.', ...(state.autoExpeditionSession && ['running', 'countdown', 'saving-result'].includes(state.autoExpeditionSession.status) ? { autoExpeditionSession: { ...state.autoExpeditionSession, status: 'stopped', endedAt: state.autoExpeditionSession.endedAt ?? performance.now(), nextStartAt: null, stopReason: 'Automation stopped manually.' } } : {}) });
    if (wasArmed && document.hidden) useCombatStore.getState().setPaused(true, performance.now());
  },
  runAutomationTransition: async (expeditionId, roomIndex) => {
    const state = get(); const expedition = state.expedition;
    if (!state.automationArmed || state.automationTransitionInFlight || !expedition || expedition.id !== expeditionId || expedition.currentRoomIndex !== roomIndex || expedition.phase !== 'decision' || !state.automationSettings.autoAdvance || !state.unlockedTalents.includes('auto-advance') || !state.completedDungeonIds.includes(expedition.dungeonId)) return;
    set({ automationTransitionDueAt: null, automationTransitionInFlight: true, automationFeedback: [] });
    try {
      const feedback: string[] = [];
      const maxHp = currentPlayerStats(get()).maxHp;
      const currentHp = get().expedition?.currentHp ?? 0;
      if (get().unlockedTalents.includes('field-medic') && get().automationSettings.autoHealingPotion && currentHp > 0 && currentHp < maxHp && 100 * currentHp <= get().automationSettings.healingHpThreshold * maxHp) {
        const potionId = get().automationSettings.healingPotionType;
        const potion = CONSUMABLES.find((item) => item.id === potionId);
        const quantity = potionQuantity(get(), potionId);
        if (!potion || quantity <= 0) feedback.push(`Auto Healing skipped · No ${potion?.name ?? 'selected potion'} available`);
        else {
          const healing = await get().useAutomationConsumable(potionId);
          if (healing.ok && healing.kind === 'healed') feedback.push(`Auto Healing · ${potion.name} · +${healing.amount} HP`);
          else if (!healing.ok && healing.reason === 'save-failed') { set({ automationFeedback: feedback, automationNotice: 'Automatic healing could not be saved. Automation stopped; continue manually.' }); return; }
          else feedback.push(`Auto Healing skipped · ${potion.name} unavailable`);
        }
      }
      let current = get(); let activeExpedition = current.expedition;
      if (!current.automationArmed || !activeExpedition || activeExpedition.id !== expeditionId || activeExpedition.currentRoomIndex !== roomIndex || activeExpedition.phase !== 'decision') return;
      const hpMaxAfterHealing = currentPlayerStats(current).maxHp;
      if (current.unlockedTalents.includes('safe-passage') && current.automationSettings.autoRetreatHp && 100 * activeExpedition.currentHp <= current.automationSettings.hpRetreatThreshold * hpMaxAfterHealing) {
        set({ automationNotice: `Automatic retreat: Low Health (${activeExpedition.currentHp} / ${hpMaxAfterHealing} HP).`, automationFeedback: feedback, automationArmed: false, automationTransitionDueAt: null });
        performingAutomationTransition = true;
        try { void get().returnToTown(true); } finally { performingAutomationTransition = false; }
        return;
      }
      const next = activeExpedition.rooms[roomIndex + 1];
      if (!next) { set({ automationArmed: false, automationTransitionDueAt: null, automationFeedback: feedback, automationNotice: 'Automation stopped because no next room is available.', ...(current.autoExpeditionSession ? { autoExpeditionSession: { ...current.autoExpeditionSession, status: 'stopped', endedAt: current.autoExpeditionSession.endedAt ?? performance.now(), nextStartAt: null, stopReason: 'No next room was available.' } } : {}) }); return; }
      let plannedIds: string[] = [];
      if (next.type === 'boss') {
        plannedIds = plannedStatPotionIds(current, activeExpedition, 'before-boss');
        for (const [itemId, mode, label] of [[current.automationSettings.attackPotionType, current.automationSettings.autoAttackPotion, 'Attack'], [current.automationSettings.defensePotionType, current.automationSettings.autoDefensePotion, 'Defense']] as const) {
          if (mode === 'before-boss' && !plannedIds.includes(itemId) && potionQuantity(current, itemId) <= 0) feedback.push(`Auto Buff skipped · No ${label} Potion selected stock available`);
        }
      }
      let predictionRecord: { roomIndex: number; prediction: CombatPrediction } | null = null;
      const shouldPredict = next.type !== 'treasure' && current.unlockedTalents.includes('safe-passage') && current.automationSettings.avoidPredictedDefeat;
      if (shouldPredict) {
        const prediction = predictRoom(current, expeditionWithPlannedBuffs(activeExpedition, plannedIds), next, activeExpedition.currentHp);
        predictionRecord = { roomIndex: next.index, prediction };
        if (prediction.status === 'unavailable') {
          set({ automationArmed: false, automationTransitionDueAt: null, automationPrediction: predictionRecord, automationFeedback: feedback, automationNotice: `Prediction Unavailable: ${prediction.reason} Automation stopped; continue manually.`, ...(current.autoExpeditionSession ? { autoExpeditionSession: { ...current.autoExpeditionSession, status: 'stopped', endedAt: current.autoExpeditionSession.endedAt ?? performance.now(), nextStartAt: null, stopReason: 'Prediction unavailable.' } } : {}) });
          return;
        }
        if (prediction.status === 'defeat') {
          set({ automationNotice: `Automatic retreat: Predicted Defeat in Room ${next.index + 1}.`, automationArmed: false, automationTransitionDueAt: null, automationPrediction: predictionRecord, automationFeedback: feedback });
          performingAutomationTransition = true;
          try { void get().returnToTown(true); } finally { performingAutomationTransition = false; }
          return;
        }
      }
      for (const itemId of plannedIds) {
        const used = await get().useAutomationConsumable(itemId);
        current = get(); activeExpedition = current.expedition;
        if (!current.automationArmed || !activeExpedition || activeExpedition.id !== expeditionId || activeExpedition.currentRoomIndex !== roomIndex || activeExpedition.phase !== 'decision') return;
        if (used.ok && used.kind === 'boost') feedback.push(`Auto Buff · ${CONSUMABLES.find((item) => item.id === itemId)?.name ?? itemId} activated`);
        else if (!used.ok && used.reason === 'save-failed') { set({ automationFeedback: feedback, automationNotice: 'Potion use could not be saved. Automation stopped; continue manually.' }); return; }
        else feedback.push(`Auto Buff skipped · ${CONSUMABLES.find((item) => item.id === itemId)?.name ?? itemId} unavailable`);
      }
      current = get(); activeExpedition = current.expedition;
      if (!current.automationArmed || !activeExpedition || activeExpedition.id !== expeditionId || activeExpedition.currentRoomIndex !== roomIndex || activeExpedition.phase !== 'decision') return;
      if (shouldPredict && predictionRecord && plannedIds.some((itemId) => CONSUMABLES.find((item) => item.id === itemId)?.effect === 'attack-boost' ? !activeExpedition?.temporaryAttackBonus : !activeExpedition?.temporaryDefenseBonus)) {
        const prediction = predictRoom(current, activeExpedition, next, activeExpedition.currentHp);
        predictionRecord = { roomIndex: next.index, prediction };
        if (prediction.status !== 'victory') {
          set({ automationPrediction: predictionRecord, automationArmed: false, automationTransitionDueAt: null, automationFeedback: feedback, automationNotice: prediction.status === 'defeat' ? `Prediction changed after potion preparation. Automation stopped before Room ${next.index + 1}; continue manually or return to Town.` : `Prediction Unavailable: ${prediction.reason} Automation stopped; continue manually.`, ...(current.autoExpeditionSession ? { autoExpeditionSession: { ...current.autoExpeditionSession, status: 'stopped', endedAt: current.autoExpeditionSession.endedAt ?? performance.now(), nextStartAt: null, stopReason: prediction.status === 'defeat' ? 'Predicted defeat after potion preparation.' : 'Prediction unavailable.' } } : {}) });
          return;
        }
      }
      set({ automationPrediction: predictionRecord, automationNotice: null, automationFeedback: feedback, automationTransitionDueAt: null });
      performingAutomationTransition = true;
      try { get().continueExpedition(); } finally { performingAutomationTransition = false; }
    } finally { set({ automationTransitionInFlight: false }); }
  },
  resetFromExternalDeletion: () => {
    latestPersistRequest += 1;
    window.clearTimeout(saveStatusResetTimer);
    processedGuildTimeMs = Date.now();
    useCombatStore.getState().reset();
    useCombatStore.getState().setAllowedSpeeds([1]);
    useCombatStore.getState().selectSpeed(1);
    set({ gold: PLAYER.initialState.gold, totalXp: PLAYER.initialState.totalXp, combatSpeed: 1, inventory: [], consumables: [], ownedEquipment: PLAYER.initialState.ownedEquipment.map((item) => ({ ...item })), equipmentUpgradeRanks: {}, equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, completedDungeonIds: [], discoveredTalismanIds: [], level: 1, availableTalentPoints: 0, unlockedTalents: [], guild: createEmptyGuildState(), guildProcessedAtMs: processedGuildTimeMs, incomeStatistics: createEmptyIncomeStatistics(), xpRemainder: 0, automationSettings: DEFAULT_AUTOMATION_SETTINGS, automationArmed: false, automationNotice: null, automationFeedback: [], automationPrediction: null, automationTransitionDueAt: null, automationTransitionInFlight: false, autoExpeditionSession: null, lastEconomySettlementId: null, economySettlementInFlight: false, economySettlementReport: null, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: false, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: false, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'idle', saveError: null, lastSavedAt: null });
  },
  persist: async () => {
    const requestId = ++latestPersistRequest; const state = get(); set({ saveStatus: 'saving', saveError: null });
    try {
      const savedAt = await saveGame({ gold: state.gold, totalXp: state.totalXp, inventory: state.inventory, consumables: state.consumables, ownedEquipment: state.ownedEquipment, equipmentUpgradeRanks: sanitizeEquipmentUpgradeRanks(state.equipmentUpgradeRanks, state.ownedEquipment, EQUIPMENT), equippedWeaponId: state.equippedWeaponId, equippedArmorId: state.equippedArmorId, completedDungeonIds: state.completedDungeonIds, discoveredTalismanIds: state.discoveredTalismanIds, combatSpeed: state.combatSpeed, level: getLevelFromXp(state.totalXp), availableTalentPoints: getAvailableTalentPoints(getLevelFromXp(state.totalXp), state.unlockedTalents, TALENTS), unlockedTalents: state.unlockedTalents, activeExpedition: markerFromState(state), guild: state.guild, guildProcessedAtMs: Math.max(0, Math.floor(processedGuildTimeMs)), automationSettings: state.automationSettings, lastEconomySettlementId: state.lastEconomySettlementId, xpRemainder: state.xpRemainder, incomeStatistics: state.incomeStatistics, uiPreferences: state.uiPreferences });
      if (requestId === latestPersistRequest) {
        set({ saveStatus: 'success', saveError: null, lastSavedAt: savedAt, needsSaveMigration: false });
        window.clearTimeout(saveStatusResetTimer);
        saveStatusResetTimer = window.setTimeout(() => { if (requestId === latestPersistRequest && get().saveStatus === 'success') set({ saveStatus: 'idle' }); }, 3000);
      }
      return true;
    } catch (error) { if (requestId === latestPersistRequest) set({ saveStatus: 'error', saveError: error instanceof Error ? error.message : 'Unable to save game.' }); return false; }
  },
  updateUiPreferences: (update) => {
    const current = get().uiPreferences;
    const next = typeof update === 'function' ? update(current) : { ...current, ...update };
    set({ uiPreferences: next });
    if (!get().hydrated) return;
    window.clearTimeout(uiPreferenceSaveTimer);
    uiPreferenceSaveTimer = window.setTimeout(() => { void get().persist(); }, 350);
  },
  exportSave: async () => { if (!await get().persist()) throw new Error('The current game could not be saved for export.'); return getEncryptedSave(); },
  importSave: async (serialized) => {
    const imported = await validateSaveFile(serialized); const unlockedTalents = [...new Set(imported.unlockedTalents)]; const level = getLevelFromXp(imported.totalXp);
    const importedGuild = { ...imported.guild, revision: Math.max(imported.guild.revision, Date.now()) };
    const availableTalentPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS);
    const allowedSpeeds = getUnlockedCombatSpeeds(unlockedTalents, TALENTS);
    const combatSpeed = allowedSpeeds.includes(imported.combatSpeed) ? imported.combatSpeed : 1;
    processedGuildTimeMs = Date.now();
    const equipmentUpgradeRanks = sanitizeEquipmentUpgradeRanks(imported.equipmentUpgradeRanks, imported.ownedEquipment, EQUIPMENT);
    const savedAt = await saveGame({ gold: imported.gold, totalXp: imported.totalXp, inventory: imported.inventory, consumables: imported.consumables, ownedEquipment: imported.ownedEquipment, equipmentUpgradeRanks, equippedWeaponId: imported.equippedWeaponId, equippedArmorId: imported.equippedArmorId, completedDungeonIds: imported.completedDungeonIds, discoveredTalismanIds: imported.discoveredTalismanIds, level, availableTalentPoints, unlockedTalents, activeExpedition: null, combatSpeed, guild: importedGuild, guildProcessedAtMs: processedGuildTimeMs, automationSettings: imported.automationSettings, lastEconomySettlementId: imported.lastEconomySettlementId ?? null, xpRemainder: imported.xpRemainder, incomeStatistics: imported.incomeStatistics, uiPreferences: imported.uiPreferences });
    useCombatStore.getState().reset();
    useCombatStore.getState().setAllowedSpeeds(allowedSpeeds);
    useCombatStore.getState().selectSpeed(combatSpeed);
    set({ gold: imported.gold, totalXp: imported.totalXp, combatSpeed, inventory: imported.inventory, consumables: imported.consumables, ownedEquipment: imported.ownedEquipment, equipmentUpgradeRanks, equippedWeaponId: imported.equippedWeaponId, equippedArmorId: imported.equippedArmorId, completedDungeonIds: imported.completedDungeonIds, discoveredTalismanIds: imported.discoveredTalismanIds, level, availableTalentPoints, unlockedTalents, guild: importedGuild, guildProcessedAtMs: processedGuildTimeMs, automationSettings: imported.automationSettings, incomeStatistics: imported.incomeStatistics, xpRemainder: imported.xpRemainder, uiPreferences: imported.uiPreferences, automationArmed: false, automationNotice: null, automationFeedback: [], automationPrediction: null, automationTransitionDueAt: null, automationTransitionInFlight: false, autoExpeditionSession: null, lastEconomySettlementId: imported.lastEconomySettlementId ?? null, economySettlementInFlight: false, economySettlementReport: null, offlineSummary: null, offlineProgressCalculating: false, offlineProgressError: null, needsSaveMigration: false, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: imported.activeExpedition !== null, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'success', saveError: null, lastSavedAt: savedAt });
    latestPersistRequest += 1;
    window.clearTimeout(saveStatusResetTimer);
    saveStatusResetTimer = window.setTimeout(() => { if (get().saveStatus === 'success') set({ saveStatus: 'idle' }); }, 3000);
  },
  resetProgress: async () => {
    latestPersistRequest += 1; window.clearTimeout(saveStatusResetTimer); await deleteSavedGame(); processedGuildTimeMs = Date.now(); useCombatStore.getState().reset(); useCombatStore.getState().setAllowedSpeeds([1]); useCombatStore.getState().selectSpeed(1);
    set({ gold: PLAYER.initialState.gold, totalXp: PLAYER.initialState.totalXp, combatSpeed: 1, inventory: [], consumables: [], ownedEquipment: PLAYER.initialState.ownedEquipment.map((item) => ({ ...item })), equipmentUpgradeRanks: {}, equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, completedDungeonIds: [], discoveredTalismanIds: [], level: 1, availableTalentPoints: 0, unlockedTalents: [], guild: createEmptyGuildState(), guildProcessedAtMs: processedGuildTimeMs, incomeStatistics: createEmptyIncomeStatistics(), xpRemainder: 0, automationSettings: DEFAULT_AUTOMATION_SETTINGS, uiPreferences: DEFAULT_UI_PREFERENCES, automationArmed: false, automationNotice: null, automationFeedback: [], automationPrediction: null, automationTransitionDueAt: null, automationTransitionInFlight: false, autoExpeditionSession: null, lastEconomySettlementId: null, economySettlementInFlight: false, economySettlementReport: null, offlineProgressCalculating: false, offlineProgressError: null, offlineSummary: null, needsSaveMigration: false, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: false, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'idle', saveError: null, lastSavedAt: null });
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
