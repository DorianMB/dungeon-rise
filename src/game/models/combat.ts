export type CombatSpeed = 1 | 1.5 | 2;

export type MonsterPassiveState =
  | { passiveId: 'frenzy'; active: boolean }
  | { passiveId: 'bone-armor'; consumed: boolean; lastDamageReduction: number }
  | { passiveId: 'heavy-strike'; attacksInCycle: number }
  | { passiveId: 'enrage'; active: boolean };

export interface CombatStats {
  maxHp: number;
  attack: number;
  defense: number;
  attackIntervalMs: number;
}

export interface CombatantState {
  id: string;
  stats: CombatStats;
  currentHp: number;
  /** Progression conservée par le moteur entre deux pas de temps. */
  attackProgressMs: number;
}

export type CombatStatus = 'idle' | 'running' | 'victory' | 'defeat';
export type CombatOutcome = 'player-won' | 'player-defeated' | 'ongoing';

export interface CombatEvent {
  id: number;
  type: 'attack' | 'victory' | 'defeat' | 'passive';
  message: string;
  attackerId?: string;
  targetId?: string;
  damage?: number;
  passiveId?: 'frenzy' | 'bone-armor' | 'heavy-strike' | 'enrage';
  passiveAction?: 'activated' | 'consumed' | 'attack';
  heavyStrike?: boolean;
}