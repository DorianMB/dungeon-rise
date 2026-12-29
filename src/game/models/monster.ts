import type { CombatStats } from './combat';
import type { LootDrop } from './item';

export interface MonsterDefinition {
  id: string;
  name: string;
  stats: CombatStats;
  xpReward: number;
  goldReward: number;
  loot: LootDrop;
  isBoss: boolean;
}
