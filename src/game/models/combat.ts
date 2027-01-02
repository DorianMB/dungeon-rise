export type CombatSpeed = 1 | 1.5 | 2;

import type { MonsterPassiveId } from './monster';

export type MonsterPassiveState =
  | { passiveId: 'frenzy'; active: boolean }
  | { passiveId: 'bone-armor'; consumed: boolean; lastDamageReduction: number }
  | { passiveId: 'heavy-strike'; attacksInCycle: number }
  | { passiveId: 'enrage'; active: boolean }
  | { passiveId: 'regeneration'; activations: number; lastHeal: number }
  | { passiveId: 'poison-strike'; attacksInCycle: number }
  | { passiveId: 'fortification'; active: boolean; defenseBonus: number }
  | { passiveId: 'last-stand'; active: boolean; defenseBonus: number }
  | { passiveId: 'crushing-blow'; attacksInCycle: number }
  | { passiveId: 'life-drain'; activations: number; lastHeal: number };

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
  passiveId?: MonsterPassiveId;
  passiveAction?: 'activated' | 'consumed' | 'attack' | 'triggered' | 'healed';
  heavyStrike?: boolean;
}

export interface CombatLogSnapshot {
  expeditionId: string;
  roomIndex: number;
  enemyId: string;
  enemyName: string;
  events: CombatEvent[];
  truncated: boolean;
}
