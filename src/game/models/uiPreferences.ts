export type InventoryTabPreference = 'Loot' | 'Equipment' | 'Consumables';
export type InventoryViewMode = 'grid' | 'compact';
export type LootSortPreference = 'Name' | 'Quantity' | 'Unit Value' | 'Total Value' | 'Rarity';
export type EquipmentSortPreference = 'Name' | 'Effective Attack / Defense' | 'Upgrade Rank' | 'Base Value';
export type ConsumableSortPreference = 'Name' | 'Quantity' | 'Effect Strength' | 'Unit Value';
export interface UiPreferences {
  exploration: { filter: 'all' | 'favorites' | 'uncompleted' | 'completed' | 'locked'; favoriteDungeonIds: string[]; lastDungeonId: string | null };
  inventory: { tab: InventoryTabPreference; lootFilter: 'All' | 'Ordinary Loot' | 'Boss Trophies'; equipmentFilter: 'All' | 'Weapons' | 'Armor' | 'Equipped'; consumableFilter: 'All' | 'Health' | 'Attack' | 'Defense'; lootSort: LootSortPreference; equipmentSort: EquipmentSortPreference; consumableSort: ConsumableSortPreference; descending: boolean; viewMode: InventoryViewMode };
  merchant: { tab: 'Weapons' | 'Armor' | 'Potions' | 'Sell Loot'; upgradesOnly: boolean; affordableOnly: boolean; tierOpen: Record<string, boolean> };
  blacksmith: { tab: 'weapon' | 'armor'; filter: 'All' | 'Upgrade Available' };
  talents: { branch: string };
  guild: { tab: 'explorers' | 'recruitment' | 'upgrades' | 'rewards'; filter: 'all' | 'exploring' | 'idle'; sort: 'name' | 'level' | 'power' | 'speed' | 'remaining' | 'gold' | 'gold-rate' | 'xp-rate' | 'loot-rate' | 'total-rate'; descending: boolean };
}

export const DEFAULT_UI_PREFERENCES: UiPreferences = {
  exploration: { filter: 'all', favoriteDungeonIds: [], lastDungeonId: null },
  inventory: { tab: 'Loot', lootFilter: 'All', equipmentFilter: 'All', consumableFilter: 'All', lootSort: 'Name', equipmentSort: 'Name', consumableSort: 'Name', descending: false, viewMode: 'grid' },
  merchant: { tab: 'Weapons', upgradesOnly: false, affordableOnly: false, tierOpen: {} },
  blacksmith: { tab: 'weapon', filter: 'All' },
  talents: { branch: 'all' },
  guild: { tab: 'explorers', filter: 'all', sort: 'name', descending: false },
};
