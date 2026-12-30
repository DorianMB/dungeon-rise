export interface AutomationSettings {
  autoAdvance: boolean;
  autoRetreatHp: boolean;
  hpRetreatThreshold: number;
  avoidPredictedDefeat: boolean;
}

export const DEFAULT_AUTOMATION_SETTINGS: AutomationSettings = {
  autoAdvance: false,
  autoRetreatHp: false,
  hpRetreatThreshold: 25,
  avoidPredictedDefeat: false,
};

export type CombatPrediction =
  | { status: 'victory' }
  | { status: 'defeat' }
  | { status: 'unavailable'; reason: string };
