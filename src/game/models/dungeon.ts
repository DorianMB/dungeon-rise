import type { MonsterDefinition } from './monster';
import type { Inventory } from './item';

export type RoomType = 'combat' | 'treasure' | 'boss';
export interface RoomDefinition { index: number; type: RoomType; monsterId?: string; }
export interface EncounterOption { type: RoomType; monsterId?: string; chance: number; }
export interface DungeonDefinition { id: string; name: string; roomCount: number; roomEncounters: EncounterOption[][]; }
export type ExpeditionResult = 'completed' | 'ended' | 'failed';
export interface ActiveExpeditionSave { id: string; dungeonId: string; completedRooms: number; temporaryGold: number; loot: Inventory; earnedXp: number; activeElapsedMs: number; }
export interface ExpeditionState {
  id: string;
  dungeonId: string;
  rooms: RoomDefinition[];
  currentRoomIndex: number;
  completedRooms: number;
  defeatedMonsters: number;
  temporaryGold: number;
  earnedXp: number;
  startedAt: number;
  activeElapsedMs: number;
  currentHp: number;
  phase: 'room' | 'decision' | 'result';
  result?: ExpeditionResult;
  securedGold: number;
  lostGold: number;
  loot: Inventory;
  currentRoomLoot: Inventory;
}

export function getRoomMonster(room: RoomDefinition, monsters: readonly MonsterDefinition[]): MonsterDefinition | undefined {
  return room.monsterId ? monsters.find((monster) => monster.id === room.monsterId) : undefined;
}
