export interface AutomationSettings {
  autoAdvance: boolean;
  autoRetreatHp: boolean;
  hpRetreatThreshold: number;
  avoidPredictedDefeat: boolean;
  autoHealingPotion: boolean;
  healingHpThreshold: number;
  healingPotionType: HealingPotionId;
  attackPotionType: AttackPotionId;
  defensePotionType: DefensePotionId;
  autoAttackPotion: 'disabled' | 'expedition-start' | 'before-boss';
  autoDefensePotion: 'disabled' | 'expedition-start' | 'before-boss';
  repeatExpedition: boolean;
  repeatMode: 'limited' | 'unlimited';
  expeditionLimit: number;
  retreatLimit: number;
  autoSellLoot: boolean;
  autoRestockPotions: boolean;
  autoClaimGuildRewards: boolean;
  minimumGoldReserve: number;
  restockTargets: Record<RestockPotionId, { enabled: boolean; target: number }>;
}

export type HealingPotionId = 'health-potion' | 'greater-health-potion' | 'superior-health-potion' | 'grand-health-potion' | 'supreme-health-potion';
export type AttackPotionId = 'attack-potion' | 'greater-attack-potion' | 'superior-attack-potion';
export type DefensePotionId = 'defense-potion' | 'greater-defense-potion' | 'superior-defense-potion';
export type RestockPotionId = HealingPotionId | AttackPotionId | DefensePotionId;
export type AutomationSettingsUpdate = Omit<Partial<AutomationSettings>, 'restockTargets'> & { restockTargets?: Partial<Record<RestockPotionId, { enabled: boolean; target: number }>> };

export const DEFAULT_AUTOMATION_SETTINGS: AutomationSettings = {
  autoAdvance: false,
  autoRetreatHp: false,
  hpRetreatThreshold: 25,
  avoidPredictedDefeat: false,
  autoHealingPotion: false,
  healingHpThreshold: 50,
  healingPotionType: 'health-potion',
  attackPotionType: 'attack-potion',
  defensePotionType: 'defense-potion',
  autoAttackPotion: 'disabled',
  autoDefensePotion: 'disabled',
  repeatExpedition: false,
  repeatMode: 'limited',
  expeditionLimit: 10,
  retreatLimit: 3,
  autoSellLoot: false,
  autoRestockPotions: false,
  autoClaimGuildRewards: false,
  minimumGoldReserve: 500,
  restockTargets: {
    'health-potion': { enabled: false, target: 20 },
    'greater-health-potion': { enabled: false, target: 10 },
    'superior-health-potion': { enabled: false, target: 5 },
    'attack-potion': { enabled: false, target: 5 },
    'defense-potion': { enabled: false, target: 5 },
    'grand-health-potion': { enabled: false, target: 0 },
    'supreme-health-potion': { enabled: false, target: 0 },
    'greater-attack-potion': { enabled: false, target: 0 },
    'superior-attack-potion': { enabled: false, target: 0 },
    'greater-defense-potion': { enabled: false, target: 0 },
    'superior-defense-potion': { enabled: false, target: 0 },
  },
};

export type CombatPrediction =
  | { status: 'victory' }
  | { status: 'defeat' }
  | { status: 'unavailable'; reason: string };
