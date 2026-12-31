export interface AutomationSettings {
  autoAdvance: boolean;
  autoRetreatHp: boolean;
  hpRetreatThreshold: number;
  avoidPredictedDefeat: boolean;
  autoHealingPotion: boolean;
  healingHpThreshold: number;
  healingPotionType: 'health-potion' | 'greater-health-potion' | 'superior-health-potion';
  autoAttackPotion: 'disabled' | 'expedition-start' | 'before-boss';
  autoDefensePotion: 'disabled' | 'expedition-start' | 'before-boss';
}

export const DEFAULT_AUTOMATION_SETTINGS: AutomationSettings = {
  autoAdvance: false,
  autoRetreatHp: false,
  hpRetreatThreshold: 25,
  avoidPredictedDefeat: false,
  autoHealingPotion: false,
  healingHpThreshold: 50,
  healingPotionType: 'health-potion',
  autoAttackPotion: 'disabled',
  autoDefensePotion: 'disabled',
};

export type CombatPrediction =
  | { status: 'victory' }
  | { status: 'defeat' }
  | { status: 'unavailable'; reason: string };
