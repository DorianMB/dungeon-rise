import type { Inventory, LootTable } from '../../models/item';
export function rollLoot(table: LootTable, random: () => number = Math.random): Inventory { const result: Inventory = []; for (const entry of table.entries) if (random() < entry.chance) result.push({itemId:entry.itemId,quantity:entry.quantity}); return result; }
