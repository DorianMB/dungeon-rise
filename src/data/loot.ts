import type { ItemDefinition, LootTable } from '../game/models/item';
import { MONSTERS, TREASURE_LOOT } from './monsters';

export const LOOT_ITEMS: readonly ItemDefinition[] = [
  { id: 'rat-tooth', name: 'Giant Rat Tooth', category: 'loot', sellPrice: 4 },
  { id: 'goblin-ear', name: 'Goblin Ear', category: 'loot', sellPrice: 6 },
  { id: 'skeleton-bone', name: 'Skeleton Bone', category: 'loot', sellPrice: 8 },
  { id: 'hobgoblin-badge', name: 'Hobgoblin Badge', category: 'loot', sellPrice: 22 },
  { id: 'chief-brooch', name: 'Goblin Chief Brooch', category: 'loot', sellPrice: 90 },
  { id: 'matriarch-fang', name: "Matriarch's Fang", category: 'loot', rarity: 'common', sellPrice: 8 },
  { id: 'ancient-coin', name: 'Ancient Coin', category: 'loot', sellPrice: 12 },
  { id: 'crystal-shard', name: 'Crystal Shard', category: 'loot', sellPrice: 20 },
  { id: 'metal-scrap', name: 'Metal Scrap', category: 'loot', sellPrice: 5 },
  { id: 'spider-silk', name: 'Spider Silk', category: 'loot', sellPrice: 12 },
  { id: 'rusted-pickaxe-head', name: 'Rusted Pickaxe Head', category: 'loot', sellPrice: 35 },
  { id: 'guardian-core', name: 'Guardian Core', category: 'loot', sellPrice: 60 },
  { id: 'deepstone-heart', name: 'Deepstone Heart', category: 'loot', sellPrice: 220 },
  { id: 'tarnished-emblem', name: 'Tarnished Emblem', category: 'loot', sellPrice: 30 },
  { id: 'ectoplasm', name: 'Ectoplasm', category: 'loot', sellPrice: 75 },
  { id: 'engraved-rune', name: 'Engraved Rune', category: 'loot', sellPrice: 110 },
  { id: 'wardens-crown', name: "Warden's Crown", category: 'loot', sellPrice: 450 },
];

export const LOOT_TABLES: Record<string, LootTable> = Object.fromEntries([
  ...MONSTERS.map((monster) => [monster.id, {
    id: monster.id,
    entries: [
      ...monster.loot.guaranteed.map((entry) => ({ ...entry, chance: 1 })),
      ...monster.loot.bonus,
    ],
  }]),
  ['treasure', {
    id: 'treasure',
    entries: [
      ...TREASURE_LOOT.guaranteed.map((entry) => ({ ...entry, chance: 1 })),
      ...TREASURE_LOOT.bonus,
    ],
  }],
]);
