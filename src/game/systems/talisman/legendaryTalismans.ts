import { LEGENDARY_TALISMANS } from '../../../data/legendaryTalismans';
import { EMPTY_TALISMAN_BONUSES, type LegendaryTalismanDefinition, type TalismanBonuses, type TalismanCollectionProgress } from '../../models/legendaryTalisman';

const talismanIds = new Set(LEGENDARY_TALISMANS.map((talisman) => talisman.id));

/** Aggregates only valid discovered definitions, once per stable talisman ID. */
export function getTalismanBonuses(discoveredTalismanIds: readonly string[]): TalismanBonuses {
  if (discoveredTalismanIds.length === 0) return { ...EMPTY_TALISMAN_BONUSES };
  const discovered = new Set(discoveredTalismanIds);
  const bonuses = { ...EMPTY_TALISMAN_BONUSES };
  for (const talisman of LEGENDARY_TALISMANS) {
    if (!discovered.has(talisman.id)) continue;
    for (const effect of talisman.effects) {
      switch (effect.type) {
        case 'attack-percent': bonuses.attack += effect.amount; break;
        case 'defense-percent': bonuses.defense += effect.amount; break;
        case 'max-hp-percent': bonuses.maxHp += effect.amount; break;
        case 'potion-healing-percent': bonuses.potionHealing += effect.amount; break;
        case 'final-boss-attack-percent': bonuses.finalBossAttack += effect.amount; break;
        case 'attack-interval-reduction': bonuses.attackIntervalReduction += effect.amount; break;
        case 'personal-xp-percent': bonuses.personalXp += effect.amount; break;
        case 'personal-gold-percent': bonuses.personalGold += effect.amount; break;
        case 'incoming-damage-reduction': bonuses.incomingDamageReduction += effect.amount; break;
      }
    }
  }
  return bonuses;
}

export function getLegendaryTalismans(): readonly LegendaryTalismanDefinition[] {
  return LEGENDARY_TALISMANS;
}

export function getLegendaryTalisman(id: string): LegendaryTalismanDefinition | undefined {
  return LEGENDARY_TALISMANS.find((talisman) => talisman.id === id);
}

export function getDungeonTalisman(dungeonId: string): LegendaryTalismanDefinition | undefined {
  return LEGENDARY_TALISMANS.find((talisman) => talisman.dungeonId === dungeonId);
}

export function isTalismanDiscovered(discoveredTalismanIds: readonly string[], talismanId: string): boolean {
  return discoveredTalismanIds.includes(talismanId);
}

export function isDungeonTalismanDiscovered(discoveredTalismanIds: readonly string[], dungeonId: string): boolean {
  const talisman = getDungeonTalisman(dungeonId);
  return talisman !== undefined && isTalismanDiscovered(discoveredTalismanIds, talisman.id);
}

export function addDiscoveredTalisman(discoveredTalismanIds: readonly string[], talismanId: string): { discoveredTalismanIds: string[]; added: boolean } {
  if (!talismanIds.has(talismanId) || discoveredTalismanIds.includes(talismanId)) {
    return { discoveredTalismanIds: [...discoveredTalismanIds], added: false };
  }
  return { discoveredTalismanIds: [...discoveredTalismanIds, talismanId], added: true };
}

export function getDiscoveredTalismans(discoveredTalismanIds: readonly string[]): LegendaryTalismanDefinition[] {
  return LEGENDARY_TALISMANS.filter((talisman) => discoveredTalismanIds.includes(talisman.id));
}

export function getUndiscoveredTalismans(discoveredTalismanIds: readonly string[]): LegendaryTalismanDefinition[] {
  return LEGENDARY_TALISMANS.filter((talisman) => !discoveredTalismanIds.includes(talisman.id));
}

export function getTalismanCollectionProgress(discoveredTalismanIds: readonly string[]): TalismanCollectionProgress {
  const discoveredCount = getDiscoveredTalismans(discoveredTalismanIds).length;
  const totalCount = LEGENDARY_TALISMANS.length;
  return { discoveredCount, totalCount, ratio: totalCount > 0 ? discoveredCount / totalCount : 0 };
}

export function sanitizeDiscoveredTalismanIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const validIds = new Set<string>();
  for (const id of value) {
    if (typeof id === 'string' && talismanIds.has(id)) validIds.add(id);
  }
  return LEGENDARY_TALISMANS.filter((talisman) => validIds.has(talisman.id)).map((talisman) => talisman.id);
}

export function rollLegendaryTalismanDrop(dropChance: number, random: () => number = Math.random): boolean {
  if (!Number.isFinite(dropChance) || dropChance <= 0 || dropChance > 1) return false;
  const randomValue = random();
  return Number.isFinite(randomValue) && randomValue >= 0 && randomValue < 1 && randomValue < dropChance;
}

export function attemptDungeonTalismanDiscovery(
  dungeonId: string,
  discoveredTalismanIds: readonly string[],
  random: () => number = Math.random,
): LegendaryTalismanDefinition | undefined {
  const talisman = getDungeonTalisman(dungeonId);
  if (!talisman || isTalismanDiscovered(discoveredTalismanIds, talisman.id)) return undefined;
  return rollLegendaryTalismanDrop(talisman.dropChance, random) ? talisman : undefined;
}
