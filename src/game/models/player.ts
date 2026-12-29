import type { CombatStats } from './combat';

export type EquipmentSlot = 'weapon' | 'armor';

export interface OwnedEquipment {
  itemId: string;
  purchasePrice: number | null;
}

export interface PlayerState {
  level: number;
  totalXp: number;
  availableTalentPoints: number;
  gold: number;
  unlockedTalents: string[];
  ownedEquipment: OwnedEquipment[];
  equippedWeaponId: string;
  equippedArmorId: string;
  inventory: Record<string, number>;
  completedDungeonIds: string[];
}

export interface PlayerDefinition {
  baseStats: CombatStats;
  initialState: PlayerState;
}
