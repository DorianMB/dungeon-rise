export type ItemId = string;
export interface ItemDefinition { id: ItemId; name: string; category: 'loot'; sellPrice: number; rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'; }
export interface LootEntry { itemId: ItemId; quantity: number; chance: number; }
export interface LootTable { id: string; entries: LootEntry[]; }
export type Inventory = InventoryEntry[];
export interface InventoryEntry { itemId: ItemId; quantity: number; }

export interface EquipmentDefinition {
  id: ItemId;
  name: string;
  slot: 'weapon' | 'armor';
  statBonus: number;
  purchasePrice: number | null;
  resalePrice: number | null;
}

export interface ConsumableDefinition {
  id: ItemId;
  name: string;
  category: 'consumable';
  effect: 'heal';
  purchasePrice: number;
  healing: number;
  stackable: boolean;
  sellable: boolean;
}

export interface LootItemDefinition {
  id: ItemId;
  name: string;
  resalePrice: number;
}

export interface LootDrop {
  guaranteed: Array<{ itemId: ItemId; quantity: number }>;
  bonus: Array<{ itemId: ItemId; quantity: number; chance: number }>;
}
