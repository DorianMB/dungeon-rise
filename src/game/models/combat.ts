export type CombatSpeed = 1 | 1.5 | 2;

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
  type: 'attack' | 'victory' | 'defeat';
  message: string;
  attackerId?: string;
  targetId?: string;
  damage?: number;
}
