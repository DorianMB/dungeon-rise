import type { ConsumableDefinition, EquipmentDefinition, LootItemDefinition } from '../game/models/item';

export const EQUIPMENT: readonly EquipmentDefinition[] = [
  { id: 'rusty-sword', name: 'Rusty Sword', slot: 'weapon', statBonus: 5, purchasePrice: null, resalePrice: null },
  { id: 'iron-sword', name: 'Iron Sword', slot: 'weapon', statBonus: 8, purchasePrice: 40, resalePrice: 20 },
  { id: 'steel-sword', name: 'Steel Sword', slot: 'weapon', statBonus: 12, purchasePrice: 100, resalePrice: 50 },
  { id: 'reinforced-sword', name: 'Reinforced Sword', slot: 'weapon', statBonus: 18, purchasePrice: 250, resalePrice: 125 },
  { id: 'worn-clothes', name: 'Worn Clothes', slot: 'armor', statBonus: 1, purchasePrice: null, resalePrice: null },
  { id: 'leather-armor', name: 'Leather Armor', slot: 'armor', statBonus: 3, purchasePrice: 65, resalePrice: 32 },
  { id: 'chainmail', name: 'Chainmail', slot: 'armor', statBonus: 5, purchasePrice: 140, resalePrice: 70 },
  { id: 'reinforced-armor', name: 'Reinforced Armor', slot: 'armor', statBonus: 8, purchasePrice: 320, resalePrice: 160 },
];

export const CONSUMABLES: readonly ConsumableDefinition[] = [
  { id: 'health-potion', name: 'Health Potion', category: 'consumable', effect: 'heal', purchasePrice: 25, healing: 20, stackable: true, sellable: false },
];

export const LOOT_ITEMS: readonly LootItemDefinition[] = [
  { id: 'rat-tooth', name: 'Giant Rat Tooth', resalePrice: 4 },
  { id: 'goblin-ear', name: 'Goblin Ear', resalePrice: 6 },
  { id: 'skeleton-bone', name: 'Skeleton Bone', resalePrice: 8 },
  { id: 'hobgoblin-badge', name: 'Hobgoblin Badge', resalePrice: 22 },
  { id: 'chief-brooch', name: 'Goblin Chief Brooch', resalePrice: 90 },
  { id: 'ancient-coin', name: 'Ancient Coin', resalePrice: 12 },
  { id: 'crystal-shard', name: 'Crystal Shard', resalePrice: 20 },
  { id: 'metal-scrap', name: 'Metal Scrap', resalePrice: 5 },
];
