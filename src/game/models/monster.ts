import type { CombatStats } from './combat';
import type { LootDrop } from './item';

export type MonsterPassiveId = 'frenzy' | 'bone-armor' | 'heavy-strike' | 'enrage';
export type MonsterPassiveIcon = 'Zap' | 'Shield' | 'Hammer' | 'Flame';

interface MonsterPassiveBase<Id extends MonsterPassiveId, Trigger, Effect> {
  id: Id;
  name: string;
  description: string;
  trigger: Trigger;
  effect: Effect;
  display: { icon: MonsterPassiveIcon; color: string };
  messages: { activated?: string; consumed?: string; attack?: string };
}

export type MonsterPassiveDefinition =
  | MonsterPassiveBase<'frenzy', { type: 'health-below'; ratio: number }, { type: 'attack-interval-multiplier'; multiplier: number }>
  | MonsterPassiveBase<'bone-armor', { type: 'first-incoming-attack' }, { type: 'first-hit-damage-reduction'; amount: number }>
  | MonsterPassiveBase<'heavy-strike', { type: 'every-nth-attack'; count: number }, { type: 'attack-multiplier'; multiplier: number }>
  | MonsterPassiveBase<'enrage', { type: 'health-below'; ratio: number }, { type: 'attack-bonus'; amount: number }>;

export interface MonsterDefinition {
  id: string;
  name: string;
  stats: CombatStats;
  xpReward: number;
  goldReward: number;
  loot: LootDrop;
  isBoss: boolean;
  passiveIds: readonly MonsterPassiveId[];
}