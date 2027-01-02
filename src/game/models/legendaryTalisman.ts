export type TalismanEffect =
  | { type: 'attack-percent'; amount: number }
  | { type: 'defense-percent'; amount: number }
  | { type: 'max-hp-percent'; amount: number }
  | { type: 'potion-healing-percent'; amount: number }
  | { type: 'final-boss-attack-percent'; amount: number }
  | { type: 'attack-interval-reduction'; amount: number }
  | { type: 'personal-xp-percent'; amount: number }
  | { type: 'personal-gold-percent'; amount: number }
  | { type: 'incoming-damage-reduction'; amount: number };

/** Effect amounts use decimal ratios: 0.02 means 2%. */
export interface LegendaryTalismanDefinition {
  id: string;
  name: string;
  dungeonId: string;
  description: string;
  rarity: 'legendary';
  dropChance: number;
  effects: readonly TalismanEffect[];
  illustrationKey: string;
}

export interface TalismanCollectionProgress {
  discoveredCount: number;
  totalCount: number;
  ratio: number;
}

/** Additive decimal-ratio bonuses derived from the permanent talisman collection. */
export interface TalismanBonuses {
  attack: number;
  defense: number;
  maxHp: number;
  potionHealing: number;
  finalBossAttack: number;
  attackIntervalReduction: number;
  personalXp: number;
  personalGold: number;
  incomingDamageReduction: number;
}

export const EMPTY_TALISMAN_BONUSES: TalismanBonuses = {
  attack: 0,
  defense: 0,
  maxHp: 0,
  potionHealing: 0,
  finalBossAttack: 0,
  attackIntervalReduction: 0,
  personalXp: 0,
  personalGold: 0,
  incomingDamageReduction: 0,
};
