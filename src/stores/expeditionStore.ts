import { create } from 'zustand';
import type { ActiveExpeditionSave, ExpeditionState, RoomDefinition } from '../game/models/dungeon';
import type { CombatSpeed } from '../game/models/combat';
import { isDungeonUnlocked } from '../game/models/dungeon';
import { DUNGEONS } from '../data/dungeons';
import { MONSTERS, TREASURE_LOOT } from '../data/monsters';
import { MONSTER_PASSIVE_ABILITIES } from '../data/monsterAbilities';
import { PLAYER } from '../data/player';
import { adjustedLootSale, adjustedMonsterGold, adjustedMonsterXp, adjustedPotionPrice, calculatePlayerStats } from '../game/formulas/stats';
import { CONSUMABLES, EQUIPMENT } from '../data/equipment';
import { generateRooms } from '../game/systems/exploration/dungeonGenerator';
import { createCombatant } from '../game/systems/combat/engine';
import { useCombatStore } from './combatStore';
import { LOOT_ITEMS, LOOT_TABLES } from '../data/loot';
import type { Inventory } from '../game/models/item';
import { addItems, inventoryValue } from '../game/systems/inventory/inventory';
import { rollLoot } from '../game/systems/loot/loot';
import { deleteSavedGame, getEncryptedSave, loadGame, saveGame, validateSaveFile } from '../services/save/saveService';
import { resaleValue } from '../game/systems/economy/transactions';
import { TALENTS } from '../data/talents';
import { canUnlockTalent, getAvailableTalentPoints, getLevelFromXp, getTalentBonuses, getUnlockedCombatSpeeds } from '../game/systems/progression/progression';

interface ExpeditionStore {
  totalXp: number; gold: number; combatSpeed: CombatSpeed; completedDungeonIds: string[]; ownedEquipment: typeof PLAYER.initialState.ownedEquipment;
  equippedWeaponId: string; equippedArmorId: string; level: number; availableTalentPoints: number; unlockedTalents: string[];
  expedition: ExpeditionState | null; activeExpeditionMarker: ActiveExpeditionSave | null; expeditionAbandoned: boolean;
  lastSavedAt: string | null; inventory: Inventory; consumables: Inventory; lastLoot: Inventory; lastLostLoot: Inventory; lootValue: number;
  hydrated: boolean; saveStatus: 'idle' | 'saving' | 'success' | 'error'; saveError: string | null;
  hydrate: () => Promise<void>; persist: () => Promise<boolean>; exportSave: () => Promise<string>; importSave: (serialized: string) => Promise<void>;
  resetProgress: () => Promise<void>; setCombatSpeed: (speed: CombatSpeed) => boolean; dismissExpeditionAbandoned: () => void;
  buyEquipment: (itemId: string) => boolean; unlockTalent: (talentId: string) => boolean; buyConsumable: (itemId: string) => boolean;
  useConsumable: (itemId: string) => number; equipEquipment: (itemId: string) => boolean; sellEquipment: (itemId: string) => boolean;
  sellLoot: (itemId: string, quantity: number) => boolean; sellAllLoot: () => boolean;
  startExpedition: (dungeonId: string, random?: () => number) => Promise<void>;
  resolveCombat: (result: 'victory' | 'defeat', currentHp: number, elapsedMs: number) => void;
  continueExpedition: () => void; collectTreasure: () => void; resolveTreasureRoom: () => void; returnToTown: () => void;
}
function bonusesFor(state: Pick<ExpeditionStore, 'unlockedTalents'>) { return getTalentBonuses(state.unlockedTalents, TALENTS); }
function currentPlayerStats(state: Pick<ExpeditionStore, 'equippedWeaponId' | 'equippedArmorId' | 'unlockedTalents'>) {
  return calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: state.equippedWeaponId, equippedArmorId: state.equippedArmorId }, EQUIPMENT, bonusesFor(state));
}
let hydrationPromise: Promise<void> | null = null;
let latestPersistRequest = 0;
const markerFromExpedition = (expedition: ExpeditionState): ActiveExpeditionSave => ({ id: expedition.id, dungeonId: expedition.dungeonId, completedRooms: expedition.completedRooms, temporaryGold: expedition.temporaryGold, loot: expedition.loot, earnedXp: expedition.earnedXp, activeElapsedMs: expedition.activeElapsedMs });
const markerFromState = (state: ExpeditionStore): ActiveExpeditionSave | null => state.expedition && state.expedition.phase !== 'result' ? markerFromExpedition(state.expedition) : state.activeExpeditionMarker;
const initialRoomState = (id: string, dungeonId: string, rooms: RoomDefinition[], currentHp: number): ExpeditionState => ({ id, dungeonId, rooms, currentRoomIndex: 0, completedRooms: 0, defeatedMonsters: 0, temporaryGold: 0, earnedXp: 0, startedAt: Date.now(), activeElapsedMs: 0, currentHp, phase: 'room', securedGold: 0, lostGold: 0, loot: [], currentRoomLoot: [], roomHealingMessages: [], currentRoomGoldReward: 0, currentRoomXpReward: 0 });
function encounterForRoom(room: RoomDefinition) {
  if (room.type === 'treasure') return undefined;
  const monster = room.monsterId ? MONSTERS.find((item) => item.id === room.monsterId) : undefined;
  if (!monster) throw new Error(`Unknown monster id "${room.monsterId ?? ''}" in dungeon room ${room.index + 1}.`);
  return monster;
}
function startRoomCombat(state: ExpeditionStore, expedition: ExpeditionState, room: RoomDefinition): void {
  const monster = encounterForRoom(room); if (!monster) return;
  const talents = bonusesFor(state);
  const stats = currentPlayerStats(state);
  useCombatStore.getState().startCombat(
    createCombatant('player', stats, expedition.currentHp), createCombatant(monster.id, monster.stats), 'Explorer', monster.name,
    { isBoss: room.type === 'boss', bossAttackBonus: talents.bossAttack, openingStrikeDamage: talents.openingStrikeDamage, firstHitReduction: talents.firstHitReduction, bossDamageReduction: talents.bossDamageReduction, regularDamageReduction: talents.regularDamageReduction, enemyAttackIntervalIncrease: talents.enemyAttackIntervalIncrease, enemyPassives: monster.passiveIds.map((id) => MONSTER_PASSIVE_ABILITIES[id]) },
    state.combatSpeed,
    getUnlockedCombatSpeeds(state.unlockedTalents, TALENTS),
  );
}
export const useExpeditionStore = create<ExpeditionStore>((set, get) => ({
  totalXp: PLAYER.initialState.totalXp, gold: PLAYER.initialState.gold, combatSpeed: 1, completedDungeonIds: [...PLAYER.initialState.completedDungeonIds], ownedEquipment: PLAYER.initialState.ownedEquipment,
  equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, level: PLAYER.initialState.level, availableTalentPoints: PLAYER.initialState.availableTalentPoints, unlockedTalents: PLAYER.initialState.unlockedTalents,
  expedition: null, activeExpeditionMarker: null, expeditionAbandoned: false, lastSavedAt: null, inventory: [], consumables: [], lastLoot: [], lastLostLoot: [], lootValue: 0,
  hydrated: false, saveStatus: 'idle', saveError: null,
  hydrate: () => {
    if (hydrationPromise) return hydrationPromise;
    hydrationPromise = (async () => {
      try {
        const save = await loadGame();
        if (save) {
          const level = getLevelFromXp(save.totalXp); const unlockedTalents = [...new Set(save.unlockedTalents)];
          const availableTalentPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS);
          const allowedSpeeds = getUnlockedCombatSpeeds(unlockedTalents, TALENTS);
          const combatSpeed = allowedSpeeds.includes(save.combatSpeed) ? save.combatSpeed : 1;
          set({ gold: save.gold, totalXp: save.totalXp, combatSpeed, inventory: save.inventory, consumables: save.consumables, completedDungeonIds: save.completedDungeonIds, ownedEquipment: save.ownedEquipment, equippedWeaponId: save.equippedWeaponId, equippedArmorId: save.equippedArmorId, level, availableTalentPoints, unlockedTalents, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: save.activeExpedition !== null, lastSavedAt: save.savedAt });
          useCombatStore.getState().setAllowedSpeeds(allowedSpeeds);
          useCombatStore.getState().selectSpeed(combatSpeed);
          if (save.activeExpedition || save.schemaVersion !== 4) {
            const savedAt = await saveGame({ gold: save.gold, totalXp: save.totalXp, inventory: save.inventory, consumables: save.consumables, ownedEquipment: save.ownedEquipment, equippedWeaponId: save.equippedWeaponId, equippedArmorId: save.equippedArmorId, completedDungeonIds: save.completedDungeonIds, level, availableTalentPoints, unlockedTalents, activeExpedition: null, combatSpeed });
            set({ lastSavedAt: savedAt });
          }
        }
        set({ hydrated: true });
      } catch (error) { hydrationPromise = null; set({ saveStatus: 'error', saveError: error instanceof Error ? error.message : 'Unable to load save.' }); throw error; }
    })();
    return hydrationPromise;
  },
  startExpedition: async (dungeonId, random) => {
    const state = get();
    if (state.activeExpeditionMarker || state.expedition?.phase === 'room' || state.expedition?.phase === 'decision') return;
    const dungeon = DUNGEONS.find((item) => item.id === dungeonId);
    if (!dungeon || !isDungeonUnlocked(dungeon, state.completedDungeonIds)) return;
    const rooms = generateRooms(dungeon, random); const stats = currentPlayerStats(state);
    const expedition = initialRoomState(crypto.randomUUID(), dungeon.id, rooms, stats.maxHp);
    set({ activeExpeditionMarker: markerFromExpedition(expedition) });
    if (!await get().persist()) { set({ activeExpeditionMarker: null }); return; }
    set({ expedition, activeExpeditionMarker: null });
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
    if (!victory) {
      set({ expedition: { ...updated, phase: 'result', result: 'failed', lostGold: updated.temporaryGold, temporaryGold: 0 }, activeExpeditionMarker: null, lastLostLoot: expeditionLoot, lootValue: adjustedLootSale(inventoryValue(expeditionLoot, LOOT_ITEMS), talents.lootSaleIncrease), totalXp, level, availableTalentPoints });
    } else if (room.type === 'boss') {
      set({ expedition: { ...updated, phase: 'result', result: 'completed', securedGold: updated.temporaryGold, temporaryGold: 0 }, activeExpeditionMarker: null, inventory: addItems(state.inventory, expeditionLoot), lastLoot: expeditionLoot, lootValue: adjustedLootSale(inventoryValue(expeditionLoot, LOOT_ITEMS), talents.lootSaleIncrease), totalXp, level, availableTalentPoints, gold: state.gold + updated.temporaryGold, completedDungeonIds: [...new Set([...state.completedDungeonIds, expedition.dungeonId])] });
    } else set({ expedition: { ...updated, phase: 'decision' }, totalXp, level, availableTalentPoints });
    void get().persist(); useCombatStore.getState().reset();
  },
  resolveTreasureRoom: () => {
    const state = get(); const expedition = state.expedition;
    if (!expedition || expedition.phase !== 'room' || expedition.rooms[expedition.currentRoomIndex]?.type !== 'treasure') return;
    const talents = bonusesFor(state); const baseDrops = rollLoot(LOOT_TABLES.treasure, Math.random, talents.lootChanceIncrease);
    const extraTreasureItems = talents.treasureItems.map((item) => ({ itemId: item.itemId, quantity: item.quantity }));
    const drops = addItems(baseDrops, extraTreasureItems);
    const restingHeal = Math.min(talents.treasureHealing, Math.max(0, currentPlayerStats(state).maxHp - expedition.currentHp));
    const roomHealingMessages = restingHeal > 0 ? [...expedition.roomHealingMessages, `Resting Place: Restored ${restingHeal} HP`] : expedition.roomHealingMessages;
    set({ expedition: { ...expedition, loot: addItems(expedition.loot, drops), currentRoomLoot: drops, currentHp: expedition.currentHp + restingHeal, roomHealingMessages, currentRoomGoldReward: TREASURE_LOOT.goldReward, currentRoomXpReward: 0, temporaryGold: expedition.temporaryGold + TREASURE_LOOT.goldReward, completedRooms: expedition.completedRooms + 1, phase: 'decision' } });
    void get().persist();
  },
  collectTreasure: () => get().resolveTreasureRoom(),
  continueExpedition: () => {
    const expedition = get().expedition; if (!expedition || expedition.phase !== 'decision') return;
    const nextIndex = expedition.currentRoomIndex + 1; const room = expedition.rooms[nextIndex]; if (!room) return;
    const next = { ...expedition, currentRoomIndex: nextIndex, phase: 'room' as const, roomHealingMessages: [], currentRoomGoldReward: 0, currentRoomXpReward: 0 };
    set({ expedition: next });
    if (room.type === 'treasure') get().resolveTreasureRoom(); else startRoomCombat(get(), next, room);
  },
  returnToTown: () => {
    const state = get(); const expedition = state.expedition; if (!expedition || expedition.phase !== 'decision') return;
    const securedGold = expedition.temporaryGold;
    set({ gold: state.gold + securedGold, inventory: addItems(state.inventory, expedition.loot), lastLoot: expedition.loot, lootValue: adjustedLootSale(inventoryValue(expedition.loot, LOOT_ITEMS), bonusesFor(state).lootSaleIncrease), activeExpeditionMarker: null, expedition: { ...expedition, phase: 'result', result: 'ended', securedGold, temporaryGold: 0, currentHp: currentPlayerStats(state).maxHp } });
    useCombatStore.getState().reset(); void get().persist();
  },
  buyEquipment: (itemId) => { const state = get(); const item = EQUIPMENT.find((entry) => entry.id === itemId); if (!item || item.purchasePrice === null || state.expedition || state.ownedEquipment.some((entry) => entry.itemId === itemId) || state.gold < item.purchasePrice) return false; set({ gold: state.gold - item.purchasePrice, ownedEquipment: [...state.ownedEquipment, { itemId, purchasePrice: item.purchasePrice }] }); void get().persist(); return true; },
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
  buyConsumable: (itemId) => { const state = get(); const item = CONSUMABLES.find((entry) => entry.id === itemId); if (!item || state.expedition) return false; const cost = adjustedPotionPrice(item.purchasePrice, bonusesFor(state).potionPriceReduction); if (state.gold < cost) return false; set({ gold: state.gold - cost, consumables: addItems(state.consumables, [{ itemId, quantity: 1 }]) }); void get().persist(); return true; },
  useConsumable: (itemId) => { const state = get(); const item = CONSUMABLES.find((entry) => entry.id === itemId); const expedition = state.expedition; const owned = state.consumables.find((entry) => entry.itemId === itemId); if (!item || item.effect !== 'heal' || !expedition || expedition.phase !== 'decision' || !owned || owned.quantity < 1) return 0; const maxHp = currentPlayerStats(state).maxHp; if (expedition.currentHp >= maxHp) return 0; const restored = Math.min(item.healing + bonusesFor(state).potionHealing, maxHp - expedition.currentHp); const consumables = state.consumables.flatMap((entry) => entry.itemId !== itemId ? [entry] : entry.quantity > 1 ? [{ ...entry, quantity: entry.quantity - 1 }] : []); set({ consumables, expedition: { ...expedition, currentHp: expedition.currentHp + restored, roomHealingMessages: restored > 0 ? [...expedition.roomHealingMessages, `Health Potion: Restored ${restored} HP`] : expedition.roomHealingMessages } }); void get().persist(); return restored; },
  equipEquipment: (itemId) => { const state = get(); const item = EQUIPMENT.find((entry) => entry.id === itemId); if (!item || state.expedition || !state.ownedEquipment.some((entry) => entry.itemId === itemId)) return false; set(item.slot === 'weapon' ? { equippedWeaponId: itemId } : { equippedArmorId: itemId }); void get().persist(); return true; },
  sellEquipment: (itemId) => { const state = get(); const owned = state.ownedEquipment.find((entry) => entry.itemId === itemId); if (!owned || owned.purchasePrice === null || itemId === state.equippedWeaponId || itemId === state.equippedArmorId || state.expedition) return false; set({ ownedEquipment: state.ownedEquipment.filter((entry) => entry.itemId !== itemId), gold: state.gold + resaleValue(owned.purchasePrice) }); void get().persist(); return true; },
  sellLoot: (itemId, quantity) => {
    const state = get(); const entry = state.inventory.find((item) => item.itemId === itemId); const definition = LOOT_ITEMS.find((item) => item.id === itemId);
    if (!entry || !definition || !Number.isInteger(quantity) || quantity < 1 || quantity > entry.quantity || state.expedition) return false;
    const inventory = state.inventory.flatMap((item) => item.itemId !== itemId ? [item] : item.quantity > quantity ? [{ ...item, quantity: item.quantity - quantity }] : []);
    const value = adjustedLootSale(definition.sellPrice * quantity, bonusesFor(state).lootSaleIncrease);
    set({ inventory, gold: state.gold + value }); void get().persist(); return true;
  },
  sellAllLoot: () => { const state = get(); if (!state.inventory.length || state.expedition) return false; const value = adjustedLootSale(inventoryValue(state.inventory, LOOT_ITEMS), bonusesFor(state).lootSaleIncrease); set({ inventory: [], gold: state.gold + value }); void get().persist(); return true; },
  persist: async () => {
    const requestId = ++latestPersistRequest; const state = get(); set({ saveStatus: 'saving', saveError: null });
    try {
      const savedAt = await saveGame({ gold: state.gold, totalXp: state.totalXp, inventory: state.inventory, consumables: state.consumables, ownedEquipment: state.ownedEquipment, equippedWeaponId: state.equippedWeaponId, equippedArmorId: state.equippedArmorId, completedDungeonIds: state.completedDungeonIds, combatSpeed: state.combatSpeed, level: getLevelFromXp(state.totalXp), availableTalentPoints: getAvailableTalentPoints(getLevelFromXp(state.totalXp), state.unlockedTalents, TALENTS), unlockedTalents: state.unlockedTalents, activeExpedition: markerFromState(state) });
      if (requestId === latestPersistRequest) { set({ saveStatus: 'success', saveError: null, lastSavedAt: savedAt }); window.setTimeout(() => { if (requestId === latestPersistRequest && get().saveStatus === 'success') set({ saveStatus: 'idle' }); }, 3000); }
      return true;
    } catch (error) { if (requestId === latestPersistRequest) set({ saveStatus: 'error', saveError: error instanceof Error ? error.message : 'Unable to save game.' }); return false; }
  },
  exportSave: async () => { if (!await get().persist()) throw new Error('The current game could not be saved for export.'); return getEncryptedSave(); },
  importSave: async (serialized) => {
    const imported = await validateSaveFile(serialized); const unlockedTalents = [...new Set(imported.unlockedTalents)]; const level = getLevelFromXp(imported.totalXp);
    const availableTalentPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS);
    const allowedSpeeds = getUnlockedCombatSpeeds(unlockedTalents, TALENTS);
    const combatSpeed = allowedSpeeds.includes(imported.combatSpeed) ? imported.combatSpeed : 1;
    const savedAt = await saveGame({ gold: imported.gold, totalXp: imported.totalXp, inventory: imported.inventory, consumables: imported.consumables, ownedEquipment: imported.ownedEquipment, equippedWeaponId: imported.equippedWeaponId, equippedArmorId: imported.equippedArmorId, completedDungeonIds: imported.completedDungeonIds, level, availableTalentPoints, unlockedTalents, activeExpedition: null, combatSpeed });
    useCombatStore.getState().reset();
    useCombatStore.getState().setAllowedSpeeds(allowedSpeeds);
    useCombatStore.getState().selectSpeed(combatSpeed);
    set({ gold: imported.gold, totalXp: imported.totalXp, combatSpeed, inventory: imported.inventory, consumables: imported.consumables, ownedEquipment: imported.ownedEquipment, equippedWeaponId: imported.equippedWeaponId, equippedArmorId: imported.equippedArmorId, completedDungeonIds: imported.completedDungeonIds, level, availableTalentPoints, unlockedTalents, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: imported.activeExpedition !== null, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'success', saveError: null, lastSavedAt: savedAt });
    latestPersistRequest += 1; window.setTimeout(() => { if (get().saveStatus === 'success') set({ saveStatus: 'idle' }); }, 3000);
  },
  resetProgress: async () => {
    latestPersistRequest += 1; await deleteSavedGame(); useCombatStore.getState().reset(); useCombatStore.getState().setAllowedSpeeds([1]); useCombatStore.getState().selectSpeed(1);
    set({ gold: PLAYER.initialState.gold, totalXp: PLAYER.initialState.totalXp, combatSpeed: 1, inventory: [], consumables: [], ownedEquipment: PLAYER.initialState.ownedEquipment.map((item) => ({ ...item })), equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, completedDungeonIds: [], level: 1, availableTalentPoints: 0, unlockedTalents: [], expedition: null, activeExpeditionMarker: null, expeditionAbandoned: false, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'idle', saveError: null, lastSavedAt: null });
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
