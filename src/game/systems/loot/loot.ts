import type { Inventory, LootTable } from '../../models/item';
import { adjustedProbability } from '../../formulas/stats';
export function rollLoot(table: LootTable, random: () => number = Math.random, bonusChance = 0): Inventory {
  const result: Inventory = [];
  for (const entry of table.entries) if (random() < adjustedProbability(entry.chance, bonusChance)) result.push({ itemId: entry.itemId, quantity: entry.quantity });
  return result;
}
