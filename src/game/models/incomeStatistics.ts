export type IncomeSourceId = 'personalManual' | 'personalAuto' | 'guild';

export interface IncomeTotals {
  directGold: number;
  lootValue: number;
  playerXp: number;
}

export type IncomeStatistics = Record<IncomeSourceId, IncomeTotals>;

export function createEmptyIncomeStatistics(): IncomeStatistics {
  return {
    personalManual: { directGold: 0, lootValue: 0, playerXp: 0 },
    personalAuto: { directGold: 0, lootValue: 0, playerXp: 0 },
    guild: { directGold: 0, lootValue: 0, playerXp: 0 },
  };
}

export function addIncome(current: IncomeStatistics, source: IncomeSourceId, change: Partial<IncomeTotals>): IncomeStatistics {
  return { ...current, [source]: { ...current[source], directGold: current[source].directGold + (change.directGold ?? 0), lootValue: current[source].lootValue + (change.lootValue ?? 0), playerXp: current[source].playerXp + (change.playerXp ?? 0) } };
}
