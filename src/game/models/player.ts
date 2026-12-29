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

export type TalentBranch = 'offense' | 'vitality' | 'protection';
export type TalentStat = 'attack' | 'maxHp' | 'defense';

export interface TalentDefinition {
  id: string;
  name: string;
  branch: TalentBranch;
  rank: 1 | 2;
  cost: number;
  prerequisites: string[];
  bonus: { stat: TalentStat; amount: number };
}
