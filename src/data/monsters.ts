import type { MonsterDefinition } from '../game/models/monster';

export const MONSTERS: readonly MonsterDefinition[] = [
  { id: 'giant-rat', name: 'Giant Rat', stats: { maxHp: 20, attack: 3, defense: 0, attackIntervalMs: 2_500 }, xpReward: 10, goldReward: 6, loot: { guaranteed: [{ itemId: 'rat-tooth', quantity: 2 }], bonus: [{ itemId: 'metal-scrap', quantity: 1, chance: 0.2 }] }, isBoss: false, passiveIds: [] },
  { id: 'goblin', name: 'Goblin', stats: { maxHp: 30, attack: 6, defense: 2, attackIntervalMs: 2_500 }, xpReward: 18, goldReward: 10, loot: { guaranteed: [{ itemId: 'goblin-ear', quantity: 2 }], bonus: [{ itemId: 'metal-scrap', quantity: 1, chance: 0.25 }] }, isBoss: false, passiveIds: ['frenzy'] },
  { id: 'skeleton', name: 'Skeleton', stats: { maxHp: 40, attack: 8, defense: 2, attackIntervalMs: 2_200 }, xpReward: 30, goldReward: 16, loot: { guaranteed: [{ itemId: 'skeleton-bone', quantity: 2 }], bonus: [{ itemId: 'ancient-coin', quantity: 1, chance: 0.2 }] }, isBoss: false, passiveIds: ['bone-armor'] },
  { id: 'hobgoblin', name: 'Hobgoblin', stats: { maxHp: 60, attack: 10, defense: 3, attackIntervalMs: 2_400 }, xpReward: 45, goldReward: 24, loot: { guaranteed: [{ itemId: 'hobgoblin-badge', quantity: 1 }], bonus: [{ itemId: 'crystal-shard', quantity: 1, chance: 0.3 }] }, isBoss: false, passiveIds: ['heavy-strike'] },
  { id: 'goblin-chief', name: 'Goblin Chief', stats: { maxHp: 110, attack: 14, defense: 4, attackIntervalMs: 2_500 }, xpReward: 100, goldReward: 60, loot: { guaranteed: [{ itemId: 'chief-brooch', quantity: 1 }], bonus: [{ itemId: 'crystal-shard', quantity: 1, chance: 0.5 }] }, isBoss: true, passiveIds: ['enrage'] },
  { id: 'rat-matriarch', name: 'Rat Matriarch', stats: { maxHp: 30, attack: 4, defense: 1, attackIntervalMs: 2_500 }, xpReward: 12, goldReward: 5, loot: { guaranteed: [{ itemId: 'matriarch-fang', quantity: 1 }], bonus: [] }, isBoss: true, passiveIds: [] },
];

export const TREASURE_LOOT = { guaranteed: [{ itemId: 'ancient-coin', quantity: 1 }], bonus: [{ itemId: 'crystal-shard', quantity: 1, chance: 0.3 }], goldReward: 12 } as const;
