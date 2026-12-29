import { create } from 'zustand';
import type { ActiveExpeditionSave, ExpeditionState, RoomDefinition } from '../game/models/dungeon';
import { DUNGEONS } from '../data/dungeons';
import { MONSTERS } from '../data/monsters';
import { PLAYER } from '../data/player';
import { calculatePlayerStats } from '../game/formulas/stats';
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
import { canUnlockTalent, getAvailableTalentPoints, getLevelFromXp, getTalentBonuses } from '../game/systems/progression/progression';

interface ExpeditionStore {
  totalXp: number;
  gold: number;
  completedDungeonIds: string[];
  ownedEquipment: typeof PLAYER.initialState.ownedEquipment;
  equippedWeaponId: string;
  equippedArmorId: string;
  level: number;
  availableTalentPoints: number;
  unlockedTalents: string[];
  expedition: ExpeditionState | null;
  activeExpeditionMarker: ActiveExpeditionSave | null;
  expeditionAbandoned: boolean;
  lastSavedAt: string | null;
  inventory: Inventory;
  consumables: Inventory;
  lastLoot: Inventory;
  lastLostLoot: Inventory;
  lootValue: number;
  hydrated: boolean;
  saveStatus: 'idle' | 'saving' | 'success' | 'error';
  saveError: string | null;
  hydrate: () => Promise<void>;
  persist: () => Promise<boolean>;
  exportSave: () => Promise<string>;
  importSave: (serialized: string) => Promise<void>;
  resetProgress: () => Promise<void>;
  dismissExpeditionAbandoned: () => void;
  buyEquipment: (itemId: string) => boolean;
  unlockTalent: (talentId: string) => boolean;
  buyConsumable: (itemId: string) => boolean;
  useConsumable: (itemId: string) => number;
  equipEquipment: (itemId: string) => boolean;
  sellEquipment: (itemId: string) => boolean;
  sellLoot: (itemId: string, quantity: number) => boolean;
  sellAllLoot: () => boolean;
  startExpedition: (random?: () => number) => Promise<void>;
  resolveCombat: (result: 'victory' | 'defeat', currentHp: number, elapsedMs: number) => void;
  continueExpedition: () => void;
  collectTreasure: () => void;
  resolveTreasureRoom: () => void;
  returnToTown: () => void;
}

function currentPlayerStats(state: Pick<ExpeditionStore, 'equippedWeaponId' | 'equippedArmorId' | 'unlockedTalents'>) { return calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: state.equippedWeaponId, equippedArmorId: state.equippedArmorId }, EQUIPMENT, getTalentBonuses(state.unlockedTalents, TALENTS)); }
let hydrationPromise: Promise<void> | null = null;
let latestPersistRequest = 0;
const markerFromExpedition = (expedition: ExpeditionState): ActiveExpeditionSave => ({ id: expedition.id, dungeonId: expedition.dungeonId, completedRooms: expedition.completedRooms, temporaryGold: expedition.temporaryGold, loot: expedition.loot, earnedXp: expedition.earnedXp, activeElapsedMs: expedition.activeElapsedMs });
const markerFromState = (state: ExpeditionStore): ActiveExpeditionSave | null => state.expedition && state.expedition.phase !== 'result' ? markerFromExpedition(state.expedition) : state.activeExpeditionMarker;
const initialRoomState = (id: string, rooms: RoomDefinition[], currentHp: number, elapsedMs: number): ExpeditionState => ({ id, dungeonId: DUNGEONS[0].id, rooms, currentRoomIndex: 0, completedRooms: 0, defeatedMonsters: 0, temporaryGold: 0, earnedXp: 0, startedAt: Date.now(), activeElapsedMs: elapsedMs, currentHp, phase: 'room', securedGold: 0, lostGold: 0, loot: [], currentRoomLoot: [] });

export const useExpeditionStore = create<ExpeditionStore>((set, get) => ({
  totalXp: PLAYER.initialState.totalXp, gold: PLAYER.initialState.gold, completedDungeonIds: [...PLAYER.initialState.completedDungeonIds], ownedEquipment: PLAYER.initialState.ownedEquipment, equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, level: PLAYER.initialState.level, availableTalentPoints: PLAYER.initialState.availableTalentPoints, unlockedTalents: PLAYER.initialState.unlockedTalents, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: false, lastSavedAt: null, inventory: [], consumables: [], lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: false, saveStatus: 'idle', saveError: null,
  hydrate: () => { if (hydrationPromise) return hydrationPromise; hydrationPromise = (async () => { try { const save = await loadGame(); if (save) { const level = getLevelFromXp(save.totalXp); const unlockedTalents = [...new Set(save.unlockedTalents)]; set({ gold: save.gold, totalXp: save.totalXp, inventory: save.inventory, consumables: save.consumables, completedDungeonIds: save.completedDungeonIds, ownedEquipment: save.ownedEquipment, equippedWeaponId: save.equippedWeaponId, equippedArmorId: save.equippedArmorId, level, availableTalentPoints: getAvailableTalentPoints(level, unlockedTalents, TALENTS), unlockedTalents, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: save.activeExpedition !== null, lastSavedAt: save.savedAt }); if (save.activeExpedition || save.schemaVersion !== 2) { const savedAt = await saveGame({ gold: save.gold, totalXp: save.totalXp, inventory: save.inventory, consumables: save.consumables, ownedEquipment: save.ownedEquipment, equippedWeaponId: save.equippedWeaponId, equippedArmorId: save.equippedArmorId, completedDungeonIds: save.completedDungeonIds, level, availableTalentPoints: getAvailableTalentPoints(level, unlockedTalents, TALENTS), unlockedTalents, activeExpedition: null }); set({ lastSavedAt: savedAt }); } } set({ hydrated: true }); } catch (error) { hydrationPromise = null; set({ saveStatus: 'error', saveError: error instanceof Error ? error.message : 'Unable to load save.' }); throw error; } })(); return hydrationPromise; },
  startExpedition: async (random) => {
    if (get().activeExpeditionMarker || get().expedition?.phase === 'room' || get().expedition?.phase === 'decision') return;
    const rooms = generateRooms(DUNGEONS[0], random);
    const stats = currentPlayerStats(get());
    const expedition = initialRoomState(crypto.randomUUID(), rooms, stats.maxHp, 0);
    set({ activeExpeditionMarker: markerFromExpedition(expedition) });
    if (!await get().persist()) { set({ activeExpeditionMarker: null }); return; }
    set({ expedition, activeExpeditionMarker: null });
    const first = rooms[0];
    const target = first.monsterId ? MONSTERS.find((item) => item.id === first.monsterId) : undefined;
    if (first.type !== 'treasure' && !target) throw new Error(`Unknown monster id "${first.monsterId ?? ''}" in dungeon room ${first.index + 1}.`);
    if (target) useCombatStore.getState().startCombat(createCombatant('player', stats, stats.maxHp), createCombatant(target.id, target.stats), 'Explorer', target.name);
  },
  resolveCombat: (result, currentHp, elapsedMs) => {
    const state = get(); const expedition = state.expedition;
    if (!expedition || expedition.phase !== 'room') return;
    const room = expedition.rooms[expedition.currentRoomIndex];
    if (room.type === 'treasure') return;
    const target = room.monsterId ? MONSTERS.find((item) => item.id === room.monsterId) : undefined;
    if (!target) throw new Error(`Unknown monster id "${room.monsterId ?? ''}" in dungeon room ${room.index + 1}.`);
    const earnedXp = result === 'victory' && target ? target.xpReward : 0;
    const tempGold = result === 'victory' && target ? target.goldReward : 0;
    const drops = result === 'victory' && target ? rollLoot(LOOT_TABLES[target.id]) : [];
    const expeditionLoot = addItems(expedition.loot, drops);
    const updated = { ...expedition, loot: expeditionLoot, currentRoomLoot: drops, currentHp, activeElapsedMs: expedition.activeElapsedMs + elapsedMs, completedRooms: result === 'victory' ? expedition.completedRooms + 1 : expedition.completedRooms, defeatedMonsters: result === 'victory' && target ? expedition.defeatedMonsters + 1 : expedition.defeatedMonsters, temporaryGold: expedition.temporaryGold + tempGold, earnedXp: expedition.earnedXp + earnedXp };
    const totalXp = state.totalXp + earnedXp;
    const level = getLevelFromXp(totalXp);
    const availableTalentPoints = getAvailableTalentPoints(level, state.unlockedTalents, TALENTS);
    if (result === 'defeat') { set({ expedition: { ...updated, phase: 'result', result: 'failed', lostGold: updated.temporaryGold, temporaryGold: 0 }, activeExpeditionMarker: null, lastLostLoot: expeditionLoot, lootValue: inventoryValue(expeditionLoot, LOOT_ITEMS), totalXp, level, availableTalentPoints }); void get().persist(); }
    else if (room.type === 'boss') { set({ expedition: { ...updated, phase: 'result', result: 'completed', securedGold: updated.temporaryGold, temporaryGold: 0 }, activeExpeditionMarker: null, inventory: addItems(state.inventory, expeditionLoot), lastLoot: expeditionLoot, lootValue: inventoryValue(expeditionLoot, LOOT_ITEMS), totalXp, level, availableTalentPoints, gold: state.gold + updated.temporaryGold, completedDungeonIds: [...new Set([...state.completedDungeonIds, expedition.dungeonId])] }); void get().persist(); }
    else { set({ expedition: { ...updated, phase: 'decision' }, totalXp, level, availableTalentPoints }); void get().persist(); }
    useCombatStore.getState().reset();
  },
  collectTreasure: () => {
    get().resolveTreasureRoom();
  },
  resolveTreasureRoom: () => {
    const expedition = get().expedition;
    if (!expedition || expedition.phase !== 'room' || expedition.rooms[expedition.currentRoomIndex]?.type !== 'treasure') return;
    const drops = rollLoot(LOOT_TABLES.treasure);
    set({ expedition: { ...expedition, loot: addItems(expedition.loot, drops), currentRoomLoot: drops, temporaryGold: expedition.temporaryGold + 12, completedRooms: expedition.completedRooms + 1, phase: 'decision' } });
    void get().persist();
  },
  continueExpedition: () => {
    const expedition = get().expedition;
    if (!expedition || expedition.phase !== 'decision') return;
    const nextIndex = expedition.currentRoomIndex + 1;
    const room = expedition.rooms[nextIndex];
    if (!room) return;
    const next = { ...expedition, currentRoomIndex: nextIndex, phase: 'room' as const };
    set({ expedition: next });
    if (room.type === 'treasure') { get().resolveTreasureRoom(); return; }
    const target = room.monsterId ? MONSTERS.find((item) => item.id === room.monsterId) : undefined;
    if (!target) throw new Error(`Unknown monster id "${room.monsterId ?? ''}" in dungeon room ${room.index + 1}.`);
    if (target) useCombatStore.getState().startCombat(createCombatant('player', currentPlayerStats(get()), expedition.currentHp), createCombatant(target.id, target.stats), 'Explorer', target.name);
  },
  returnToTown: () => {
    const state = get(); const expedition = state.expedition;
    if (!expedition || expedition.phase !== 'decision') return;
    const securedGold = expedition.temporaryGold;
    set({ gold: state.gold + securedGold, inventory: addItems(state.inventory, expedition.loot), lastLoot: expedition.loot, lootValue: inventoryValue(expedition.loot, LOOT_ITEMS), activeExpeditionMarker: null, expedition: { ...expedition, phase: 'result', result: 'ended', securedGold, temporaryGold: 0, currentHp: currentPlayerStats(state).maxHp } });
    useCombatStore.getState().reset();
    void get().persist();
  },
  buyEquipment: (itemId) => { const state = get(); const item = EQUIPMENT.find((entry) => entry.id === itemId); if (!item || item.purchasePrice === null || state.expedition || state.ownedEquipment.some((entry) => entry.itemId === itemId) || state.gold < item.purchasePrice) return false; set({ gold: state.gold - item.purchasePrice, ownedEquipment: [...state.ownedEquipment, { itemId, purchasePrice: item.purchasePrice }] }); void get().persist(); return true; },
  unlockTalent: (talentId) => { const state = get(); if (state.expedition && state.expedition.phase !== 'result') return false; const level = getLevelFromXp(state.totalXp); const availableTalentPoints = getAvailableTalentPoints(level, state.unlockedTalents, TALENTS); if (!canUnlockTalent(talentId, state.unlockedTalents, availableTalentPoints, TALENTS)) return false; const unlockedTalents = [...state.unlockedTalents, talentId]; const remainingPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS); const stats = currentPlayerStats({ ...state, unlockedTalents }); set({ unlockedTalents, level, availableTalentPoints: remainingPoints, expedition: state.expedition?.phase === 'result' ? { ...state.expedition, currentHp: stats.maxHp } : state.expedition }); void get().persist(); return true; },
  buyConsumable: (itemId) => { const state = get(); const item = CONSUMABLES.find((entry) => entry.id === itemId); if (!item || state.expedition || state.gold < item.purchasePrice) return false; set({ gold: state.gold - item.purchasePrice, consumables: addItems(state.consumables, [{ itemId, quantity: 1 }]) }); void get().persist(); return true; },
  useConsumable: (itemId) => { const state = get(); const item = CONSUMABLES.find((entry) => entry.id === itemId); const expedition = state.expedition; const owned = state.consumables.find((entry) => entry.itemId === itemId); if (!item || item.effect !== 'heal' || !expedition || expedition.phase !== 'decision' || !owned || owned.quantity < 1) return 0; const maxHp = currentPlayerStats(state).maxHp; if (expedition.currentHp >= maxHp) return 0; const restored = Math.min(item.healing, maxHp - expedition.currentHp); const consumables = state.consumables.flatMap((entry) => entry.itemId !== itemId ? [entry] : entry.quantity > 1 ? [{ ...entry, quantity: entry.quantity - 1 }] : []); set({ consumables, expedition: { ...expedition, currentHp: expedition.currentHp + restored } }); void get().persist(); return restored; },
  equipEquipment: (itemId) => { const state = get(); const item = EQUIPMENT.find((entry) => entry.id === itemId); if (!item || state.expedition || !state.ownedEquipment.some((entry) => entry.itemId === itemId)) return false; set(item.slot === 'weapon' ? { equippedWeaponId: itemId } : { equippedArmorId: itemId }); void get().persist(); return true; },
  sellEquipment: (itemId) => { const state = get(); const owned = state.ownedEquipment.find((entry) => entry.itemId === itemId); if (!owned || owned.purchasePrice === null || itemId === state.equippedWeaponId || itemId === state.equippedArmorId || state.expedition) return false; set({ ownedEquipment: state.ownedEquipment.filter((entry) => entry.itemId !== itemId), gold: state.gold + resaleValue(owned.purchasePrice) }); void get().persist(); return true; },
  sellLoot: (itemId, quantity) => { const state = get(); const entry = state.inventory.find((item) => item.itemId === itemId); const definition = LOOT_ITEMS.find((item) => item.id === itemId); if (!entry || !definition || !Number.isInteger(quantity) || quantity < 1 || quantity > entry.quantity || state.expedition) return false; const inventory = state.inventory.flatMap((item) => item.itemId !== itemId ? [item] : item.quantity > quantity ? [{ ...item, quantity: item.quantity - quantity }] : []); set({ inventory, gold: state.gold + definition.sellPrice * quantity }); void get().persist(); return true; },
  sellAllLoot: () => { const state = get(); if (!state.inventory.length || state.expedition) return false; const value = inventoryValue(state.inventory, LOOT_ITEMS); set({ inventory: [], gold: state.gold + value }); void get().persist(); return true; },
  persist: async () => {
    const requestId = ++latestPersistRequest;
    const state = get();
    set({ saveStatus: 'saving', saveError: null });
    try {
      const savedAt = await saveGame({ gold: state.gold, totalXp: state.totalXp, inventory: state.inventory, consumables: state.consumables, ownedEquipment: state.ownedEquipment, equippedWeaponId: state.equippedWeaponId, equippedArmorId: state.equippedArmorId, completedDungeonIds: state.completedDungeonIds, level: getLevelFromXp(state.totalXp), availableTalentPoints: getAvailableTalentPoints(getLevelFromXp(state.totalXp), state.unlockedTalents, TALENTS), unlockedTalents: state.unlockedTalents, activeExpedition: markerFromState(state) });
      if (requestId === latestPersistRequest) {
        set({ saveStatus: 'success', saveError: null, lastSavedAt: savedAt });
        window.setTimeout(() => { if (requestId === latestPersistRequest && get().saveStatus === 'success') set({ saveStatus: 'idle' }); }, 3000);
      }
      return true;
    } catch (error) {
      if (requestId === latestPersistRequest) set({ saveStatus: 'error', saveError: error instanceof Error ? error.message : 'Unable to save game.' });
      return false;
    }
  },
  exportSave: async () => { if (!await get().persist()) throw new Error('The current game could not be saved for export.'); return getEncryptedSave(); },
  importSave: async (serialized) => {
    const imported = await validateSaveFile(serialized);
    const unlockedTalents = [...new Set(imported.unlockedTalents)];
    const level = getLevelFromXp(imported.totalXp);
    const availableTalentPoints = getAvailableTalentPoints(level, unlockedTalents, TALENTS);
    const savedAt = await saveGame({ gold: imported.gold, totalXp: imported.totalXp, inventory: imported.inventory, consumables: imported.consumables, ownedEquipment: imported.ownedEquipment, equippedWeaponId: imported.equippedWeaponId, equippedArmorId: imported.equippedArmorId, completedDungeonIds: imported.completedDungeonIds, level, availableTalentPoints, unlockedTalents, activeExpedition: null });
    useCombatStore.getState().reset();
    set({ gold: imported.gold, totalXp: imported.totalXp, inventory: imported.inventory, consumables: imported.consumables, ownedEquipment: imported.ownedEquipment, equippedWeaponId: imported.equippedWeaponId, equippedArmorId: imported.equippedArmorId, completedDungeonIds: imported.completedDungeonIds, level, availableTalentPoints, unlockedTalents, expedition: null, activeExpeditionMarker: null, expeditionAbandoned: imported.activeExpedition !== null, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'success', saveError: null, lastSavedAt: savedAt });
    latestPersistRequest += 1;
    window.setTimeout(() => { if (get().saveStatus === 'success') set({ saveStatus: 'idle' }); }, 3000);
  },
  resetProgress: async () => {
    latestPersistRequest += 1;
    await deleteSavedGame();
    useCombatStore.getState().reset();
    set({ gold: PLAYER.initialState.gold, totalXp: PLAYER.initialState.totalXp, inventory: [], consumables: [], ownedEquipment: PLAYER.initialState.ownedEquipment.map((item) => ({ ...item })), equippedWeaponId: PLAYER.initialState.equippedWeaponId, equippedArmorId: PLAYER.initialState.equippedArmorId, completedDungeonIds: [], level: 1, availableTalentPoints: 0, unlockedTalents: [], expedition: null, activeExpeditionMarker: null, expeditionAbandoned: false, lastLoot: [], lastLostLoot: [], lootValue: 0, hydrated: true, saveStatus: 'idle', saveError: null, lastSavedAt: null });
  },
  dismissExpeditionAbandoned: () => set({ expeditionAbandoned: false }),
}));
