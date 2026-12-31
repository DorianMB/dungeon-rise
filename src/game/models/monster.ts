import type { CombatStats } from './combat';
import type { LootDrop } from './item';

export type MonsterPassiveId = 'frenzy' | 'bone-armor' | 'heavy-strike' | 'enrage' | 'regeneration' | 'poison-strike' | 'fortification' | 'last-stand' | 'crushing-blow' | 'life-drain';
export type MonsterPassiveIcon = 'Zap' | 'Shield' | 'Hammer' | 'Flame' | 'HeartPulse' | 'Droplet' | 'ShieldPlus' | 'ShieldAlert';
export type MonsterCategory = 'ordinary' | 'miniboss' | 'boss';

interface MonsterPassiveBase<Id extends MonsterPassiveId, Trigger, Effect> {
  id: Id;
  name: string;
  description: string;
  trigger: Trigger;
  effect: Effect;
  display: { icon: MonsterPassiveIcon; color: string };
  messages: { activated?: string; consumed?: string; attack?: string; healed?: string };
}

export type MonsterPassiveDefinition =
  | MonsterPassiveBase<'frenzy', { type: 'health-below'; ratio: number }, { type: 'attack-interval-multiplier'; multiplier: number }>
  | MonsterPassiveBase<'bone-armor', { type: 'first-incoming-attack' }, { type: 'first-hit-damage-reduction'; amount: number }>
  | MonsterPassiveBase<'heavy-strike', { type: 'every-nth-attack'; count: number }, { type: 'attack-multiplier'; multiplier: number }>
  | MonsterPassiveBase<'enrage', { type: 'health-below'; ratio: number }, { type: 'attack-bonus'; amount: number }>
  | MonsterPassiveBase<'regeneration', { type: 'every-first-n-attacks'; count: number }, { type: 'heal-max-hp-percent'; percent: number }>
  | MonsterPassiveBase<'poison-strike', { type: 'every-nth-attack'; count: number }, { type: 'bonus-base-attack-percent'; percent: number }>
  | MonsterPassiveBase<'fortification', { type: 'after-nth-player-hit'; count: number }, { type: 'defense-base-percent'; percent: number }>
  | MonsterPassiveBase<'last-stand', { type: 'health-below'; ratio: number }, { type: 'defense-base-percent'; percent: number }>
  | MonsterPassiveBase<'crushing-blow', { type: 'every-nth-attack'; count: number }, { type: 'ignore-player-defense-percent'; percent: number }>
  | MonsterPassiveBase<'life-drain', { type: 'after-nonlethal-attack'; maxActivations: number }, { type: 'heal-damage-percent'; percent: number }>;

export interface MonsterDefinition {
  id: string;
  name: string;
  stats: CombatStats;
  xpReward: number;
  goldReward: number;
  loot: LootDrop;
  isBoss: boolean;
  category?: MonsterCategory;
  passiveIds: readonly MonsterPassiveId[];
}

export function getMonsterCategory(monster: Pick<MonsterDefinition, 'isBoss' | 'category'>): MonsterCategory {
  return monster.category ?? (monster.isBoss ? 'boss' : 'ordinary');
}
