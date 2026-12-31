import type { CombatStats } from './combat';

export type EquipmentSlot = 'weapon' | 'armor';
export interface OwnedEquipment { itemId: string; purchasePrice: number | null; }
export interface PlayerState {
  level: number; totalXp: number; availableTalentPoints: number; gold: number;
  unlockedTalents: string[]; ownedEquipment: OwnedEquipment[]; equippedWeaponId: string; equippedArmorId: string;
  inventory: Record<string, number>; completedDungeonIds: string[];
}
export interface PlayerDefinition { baseStats: CombatStats; initialState: PlayerState; }
export type TalentBranch = 'offense' | 'protection' | 'vitality' | 'exploration';
export type TalentStat = 'attack' | 'maxHp' | 'defense';
export type TalentEffect =
  | { type: 'stat'; stat: TalentStat; amount: number }
  | { type: 'attack-interval-reduction'; amount: number }
  | { type: 'boss-attack'; amount: number }
  | { type: 'opening-strike'; amount: number }
  | { type: 'first-hit-reduction'; amount: number }
  | { type: 'boss-damage-reduction'; amount: number }
  | { type: 'enemy-interval-increase'; amount: number }
  | { type: 'regular-damage-reduction'; amount: number }
  | { type: 'potion-healing'; amount: number }
  | { type: 'victory-healing'; amount: number }
  | { type: 'treasure-healing'; amount: number }
  | { type: 'potion-price-reduction'; amount: number }
  | { type: 'gold-per-kill'; amount: number }
  | { type: 'xp-per-kill'; amount: number }
  | { type: 'loot-sale-increase'; amount: number }
  | { type: 'treasure-item'; itemId: string; quantity: number }
  | { type: 'loot-chance-increase'; amount: number }
  | { type: 'gold-reward-increase'; amount: number }
  | { type: 'automation-auto-advance' }
  | { type: 'automation-safe-passage' }
  | { type: 'automation-field-medic' }
  | { type: 'automation-battle-preparation' }
  | { type: 'automation-endless-expeditions' }
  | { type: 'automation-loot-trader' }
  | { type: 'automation-stockkeeper' }
  | { type: 'automation-guild-steward' }
  | { type: 'combat-speed-unlock'; speed: 1.5 | 2 };
export interface TalentDefinition {
  id: string; name: string; branch: TalentBranch; path: 'stats' | 'special' | 'automation'; rank: number;
  cost: number; prerequisites: string[]; description: string; effect: TalentEffect;
}
