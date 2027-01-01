import type { EquipmentDefinition } from '../../models/item';
import type { OwnedEquipment } from '../../models/player';
import {
  BLACKSMITH_MAX_RANK,
  BLACKSMITH_RANK_BONUS_PERCENT,
  BLACKSMITH_TROPHY_BY_EQUIPMENT_ID,
  BLACKSMITH_TROPHY_COST,
  BLACKSMITH_UPGRADE_COST_PERCENT,
  type BlacksmithTrophyRequirement,
} from '../../../data/blacksmith';

export function isUpgradeableEquipment(item: EquipmentDefinition | undefined): item is EquipmentDefinition {
  return Boolean(item && item.purchasePrice !== null && BLACKSMITH_TROPHY_BY_EQUIPMENT_ID[item.id]);
}

export function getEquipmentUpgradeRank(ranks: Readonly<Record<string, number>>, itemId: string): number {
  const rank = ranks[itemId] ?? 0;
  return Number.isInteger(rank) && rank >= 0 && rank <= BLACKSMITH_MAX_RANK ? rank : 0;
}

export function getEffectiveEquipmentStat(baseStat: number, rank: number): number {
  return getEquipmentUpgradeStatDetails(baseStat, rank).effectiveStat;
}

export function getEquipmentUpgradeStatDetails(baseStat: number, rank: number): { effectiveStat: number; nominalStat: number; nominalBonusPercent: number; minimumApplied: boolean } {
  const safeRank = Number.isInteger(rank) ? Math.min(BLACKSMITH_MAX_RANK, Math.max(0, rank)) : 0;
  let effectiveStat = baseStat;
  let nominalStat = baseStat;
  let minimumApplied = false;
  for (let currentRank = 1; currentRank <= safeRank; currentRank += 1) {
    nominalStat = Math.floor(baseStat * (100 + BLACKSMITH_RANK_BONUS_PERCENT[currentRank]) / 100);
    const minimumGain = currentRank === BLACKSMITH_MAX_RANK ? 2 : 1;
    const minimumStat = effectiveStat + minimumGain;
    minimumApplied = nominalStat < minimumStat;
    effectiveStat = Math.max(nominalStat, minimumStat);
  }
  return {
    effectiveStat,
    nominalStat,
    nominalBonusPercent: BLACKSMITH_RANK_BONUS_PERCENT[safeRank],
    minimumApplied,
  };
}

export function formatEquipmentName(item: EquipmentDefinition, ranks: Readonly<Record<string, number>>): string {
  const rank = getEquipmentUpgradeRank(ranks, item.id);
  return rank > 0 ? `${item.name} +${rank}` : item.name;
}

export function getEquipmentUpgradeCost(item: EquipmentDefinition, targetRank: number): { gold: number; trophyCount: number } | null {
  if (!isUpgradeableEquipment(item) || item.purchasePrice === null || !Number.isInteger(targetRank) || targetRank < 1 || targetRank > BLACKSMITH_MAX_RANK) return null;
  return {
    gold: Math.floor(item.purchasePrice * BLACKSMITH_UPGRADE_COST_PERCENT[targetRank] / 100),
    trophyCount: BLACKSMITH_TROPHY_COST[targetRank],
  };
}

export function getEquipmentTrophyRequirement(itemId: string): BlacksmithTrophyRequirement | null {
  return BLACKSMITH_TROPHY_BY_EQUIPMENT_ID[itemId] ?? null;
}

export function sanitizeEquipmentUpgradeRanks(value: unknown, ownedEquipment: readonly OwnedEquipment[], definitions: readonly EquipmentDefinition[]): Record<string, number> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
  const entries = value as Record<string, unknown>;
  const ownedIds = new Set(ownedEquipment.map((entry) => entry.itemId));
  const sanitized: Record<string, number> = {};
  for (const [itemId, rank] of Object.entries(entries)) {
    const item = definitions.find((definition) => definition.id === itemId);
    if (!ownedIds.has(itemId) || !isUpgradeableEquipment(item) || typeof rank !== 'number' || !Number.isInteger(rank) || rank < 0 || rank > BLACKSMITH_MAX_RANK) continue;
    if (rank > 0) sanitized[itemId] = rank;
  }
  return sanitized;
}
