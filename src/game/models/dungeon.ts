import type { MonsterDefinition } from './monster';
import type { Inventory, TreasureReward } from './item';
import type { TalismanBonuses } from './legendaryTalisman';

export type RoomType = 'combat' | 'miniboss' | 'treasure' | 'boss';
export interface RoomDefinition { index: number; type: RoomType; monsterId?: string; }
export interface EncounterOption { type: RoomType; monsterId?: string; chance: number; }
export interface DungeonDefinition {
  id: string; rank: number; name: string; description: string; difficulty: string; roomCount: number;
  unlockRequirements: string[]; roomEncounters: EncounterOption[][]; treasureReward?: TreasureReward; minibossRoomIndex?: number;
}
export type ExpeditionResult = 'completed' | 'ended' | 'failed';
export interface ActiveExpeditionSave { id: string; dungeonId: string; completedRooms: number; temporaryGold: number; loot: Inventory; earnedXp: number; activeElapsedMs: number; }
export interface ExpeditionState {
  id: string; dungeonId: string; rooms: RoomDefinition[]; currentRoomIndex: number; completedRooms: number; defeatedMonsters: number;
  temporaryGold: number; earnedXp: number; startedAt: number; activeElapsedMs: number; currentHp: number;
  phase: 'preparation' | 'room' | 'decision' | 'result'; result?: ExpeditionResult; securedGold: number; lostGold: number;
  /** Present only when this expedition's final boss victory discovered a new legendary talisman. */
  discoveredTalismanId?: string;
  loot: Inventory; currentRoomLoot: Inventory; roomHealingMessages: string[]; currentRoomGoldReward: number; currentRoomXpReward: number;
  temporaryAttackBonus: number; temporaryDefenseBonus: number;
  goldRemainder: number;
  incomeAttribution: { personalManual: { directGold: number; loot: Inventory }; personalAuto: { directGold: number; loot: Inventory } };
  incomeSource: 'personalManual' | 'personalAuto';
  /** Immutable talisman bonus snapshot captured when this personal expedition starts. */
  talismanBonuses: TalismanBonuses;
}
export function isDungeonUnlocked(dungeon: DungeonDefinition, unlockedAndCompletedIds: readonly string[]): boolean {
  return unlockedAndCompletedIds.includes(dungeon.id) || dungeon.unlockRequirements.every((id) => unlockedAndCompletedIds.includes(id));
}
export function getRoomMonster(room: RoomDefinition, monsters: readonly MonsterDefinition[]): MonsterDefinition | undefined {
  return room.monsterId ? monsters.find((monster) => monster.id === room.monsterId) : undefined;
}
