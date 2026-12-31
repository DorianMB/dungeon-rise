import type { Inventory } from './item';

export interface EconomySettlementReport {
  id: string;
  guildClaimed: boolean;
  guildGold: number;
  guildXp: number;
  guildLoot: Inventory;
  newLootSecured: Inventory;
  lootSold: Inventory;
  lootKept: Inventory;
  lootSaleGold: number;
  potionsBought: Inventory;
  restockCost: number;
  remainingGold: number;
  notices: string[];
}
