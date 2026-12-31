export type ItemId = string;
export interface ItemDefinition { id: ItemId; name: string; category: 'loot'; sellPrice: number; autoSellPolicy?: 'ordinary' | 'protected'; lootType?: 'ordinary' | 'boss-trophy'; rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'; }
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
  unlockDungeonId?: string;
  tierDungeonId?: string;
}

interface ConsumableBase {
  id: ItemId;
  name: string;
  category: 'consumable';
  purchasePrice: number;
  stackable: boolean;
  sellable: boolean;
  unlockDungeonId?: string;
}

export type ConsumableDefinition =
  | (ConsumableBase & { effect: 'heal'; healing: number })
  | (ConsumableBase & { effect: 'attack-boost'; amount: number })
  | (ConsumableBase & { effect: 'defense-boost'; amount: number });

export interface LootItemDefinition {
  id: ItemId;
  name: string;
  resalePrice: number;
}

export interface LootDrop {
  guaranteed: Array<{ itemId: ItemId; quantity: number }>;
  bonus: Array<{ itemId: ItemId; quantity: number; chance: number }>;
}

export interface TreasureReward extends LootDrop { goldReward: number; }
