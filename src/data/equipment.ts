import type { ConsumableDefinition, EquipmentDefinition } from '../game/models/item';

export const EQUIPMENT: readonly EquipmentDefinition[] = [
  { id: 'rusty-sword', name: 'Rusty Sword', slot: 'weapon', statBonus: 5, purchasePrice: null, resalePrice: null },
  { id: 'iron-sword', name: 'Iron Sword', slot: 'weapon', statBonus: 8, purchasePrice: 40, resalePrice: 20 },
  { id: 'steel-sword', name: 'Steel Sword', slot: 'weapon', statBonus: 12, purchasePrice: 100, resalePrice: 50 },
  { id: 'reinforced-sword', name: 'Reinforced Sword', slot: 'weapon', statBonus: 18, purchasePrice: 250, resalePrice: 125 },
  { id: 'tempered-sword', name: 'Tempered Sword', slot: 'weapon', statBonus: 26, purchasePrice: 480, resalePrice: 240, unlockDungeonId: 'forgotten-caverns' },
  { id: 'runed-sword', name: 'Runed Sword', slot: 'weapon', statBonus: 34, purchasePrice: 950, resalePrice: 475, unlockDungeonId: 'forgotten-caverns' },
  { id: 'knights-blade', name: "Knight's Blade", slot: 'weapon', statBonus: 44, purchasePrice: 1800, resalePrice: 900, unlockDungeonId: 'abandoned-mines' },
  { id: 'obsidian-sword', name: 'Obsidian Sword', slot: 'weapon', statBonus: 56, purchasePrice: 3400, resalePrice: 1700, unlockDungeonId: 'abandoned-mines' },
  { id: 'worn-clothes', name: 'Worn Clothes', slot: 'armor', statBonus: 1, purchasePrice: null, resalePrice: null },
  { id: 'leather-armor', name: 'Leather Armor', slot: 'armor', statBonus: 3, purchasePrice: 65, resalePrice: 32 },
  { id: 'chainmail', name: 'Chainmail', slot: 'armor', statBonus: 5, purchasePrice: 140, resalePrice: 70 },
  { id: 'reinforced-armor', name: 'Reinforced Armor', slot: 'armor', statBonus: 8, purchasePrice: 320, resalePrice: 160 },
  { id: 'tempered-plate', name: 'Tempered Plate', slot: 'armor', statBonus: 12, purchasePrice: 560, resalePrice: 280, unlockDungeonId: 'forgotten-caverns' },
  { id: 'runed-plate', name: 'Runed Plate', slot: 'armor', statBonus: 17, purchasePrice: 1150, resalePrice: 575, unlockDungeonId: 'forgotten-caverns' },
  { id: 'knights-plate', name: "Knight's Plate", slot: 'armor', statBonus: 23, purchasePrice: 2100, resalePrice: 1050, unlockDungeonId: 'abandoned-mines' },
  { id: 'obsidian-plate', name: 'Obsidian Plate', slot: 'armor', statBonus: 30, purchasePrice: 3900, resalePrice: 1950, unlockDungeonId: 'abandoned-mines' },
];

export const CONSUMABLES: readonly ConsumableDefinition[] = [
  { id: 'health-potion', name: 'Health Potion', category: 'consumable', effect: 'heal', purchasePrice: 25, healing: 20, stackable: true, sellable: false },
  { id: 'greater-health-potion', name: 'Greater Health Potion', category: 'consumable', effect: 'heal', purchasePrice: 45, healing: 40, stackable: true, sellable: false, unlockDungeonId: 'forgotten-caverns' },
  { id: 'superior-health-potion', name: 'Superior Health Potion', category: 'consumable', effect: 'heal', purchasePrice: 75, healing: 70, stackable: true, sellable: false, unlockDungeonId: 'abandoned-mines' },
  { id: 'attack-potion', name: 'Attack Potion', category: 'consumable', effect: 'attack-boost', amount: 4, purchasePrice: 70, stackable: true, sellable: false, unlockDungeonId: 'forgotten-caverns' },
  { id: 'defense-potion', name: 'Defense Potion', category: 'consumable', effect: 'defense-boost', amount: 3, purchasePrice: 80, stackable: true, sellable: false, unlockDungeonId: 'forgotten-caverns' },
];

export type { LootItemDefinition } from '../game/models/item';
