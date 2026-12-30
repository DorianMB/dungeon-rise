import type { TalentDefinition } from '../../models/player';
import type { CombatSpeed } from '../../models/combat';
import type { TalentBonuses } from '../../formulas/stats';

export function xpRequiredForNextLevel(level: number): number { return 50 + 30 * (Math.max(1, Math.floor(level)) - 1); }
export function xpRequiredToReachLevel(level: number): number {
  const targetLevel = Math.max(1, Math.floor(level)); let total = 0;
  for (let currentLevel = 1; currentLevel < targetLevel; currentLevel += 1) total += xpRequiredForNextLevel(currentLevel);
  return total;
}
export function getLevelFromXp(totalXp: number): number {
  const xp = Math.max(0, Math.floor(totalXp)); let level = 1; let threshold = xpRequiredForNextLevel(level); let remainingXp = xp;
  while (remainingXp >= threshold) { remainingXp -= threshold; level += 1; threshold = xpRequiredForNextLevel(level); }
  return level;
}
export function getXpIntoCurrentLevel(totalXp: number): number { return Math.max(0, Math.floor(totalXp)) - xpRequiredToReachLevel(getLevelFromXp(totalXp)); }
export function getXpRequiredForCurrentLevel(totalXp: number): number { return xpRequiredForNextLevel(getLevelFromXp(totalXp)); }
export function getLevelProgressPercent(totalXp: number): number { return Math.min(100, getXpIntoCurrentLevel(totalXp) / getXpRequiredForCurrentLevel(totalXp) * 100); }
export function getAvailableTalentPoints(level: number, unlockedTalentIds: readonly string[], definitions: readonly TalentDefinition[]): number {
  const totalPoints = Math.max(0, Math.floor(level) - 1);
  const spentPoints = [...new Set(unlockedTalentIds)].reduce((total, id) => total + (definitions.find((talent) => talent.id === id)?.cost ?? 0), 0);
  return Math.max(0, totalPoints - spentPoints);
}
export function canUnlockTalent(talentId: string, unlockedTalentIds: readonly string[], availablePoints: number, definitions: readonly TalentDefinition[]): boolean {
  const talent = definitions.find((definition) => definition.id === talentId);
  return Boolean(talent && !unlockedTalentIds.includes(talentId) && availablePoints >= talent.cost && talent.prerequisites.every((id) => unlockedTalentIds.includes(id)));
}
export function getTalentBonuses(unlockedTalentIds: readonly string[], definitions: readonly TalentDefinition[]): TalentBonuses {
  const bonuses: TalentBonuses = { maxHp: 0, attack: 0, defense: 0, attackIntervalReduction: 0, bossAttack: 0, openingStrikeDamage: 0, firstHitReduction: 0, bossDamageReduction: 0, enemyAttackIntervalIncrease: 0, regularDamageReduction: 0, potionHealing: 0, victoryHealing: 0, treasureHealing: 0, potionPriceReduction: 0, goldPerKill: 0, xpPerKill: 0, lootSaleIncrease: 0, treasureItems: [], lootChanceIncrease: 0, goldRewardIncrease: 0, combatSpeeds: [1] };
  for (const talent of definitions) {
    if (!unlockedTalentIds.includes(talent.id)) continue;
    const effect = talent.effect;
    if (effect.type === 'stat') bonuses[effect.stat] += effect.amount;
    else if (effect.type === 'attack-interval-reduction') bonuses.attackIntervalReduction += effect.amount;
    else if (effect.type === 'boss-attack') bonuses.bossAttack += effect.amount;
    else if (effect.type === 'opening-strike') bonuses.openingStrikeDamage += effect.amount;
    else if (effect.type === 'first-hit-reduction') bonuses.firstHitReduction += effect.amount;
    else if (effect.type === 'boss-damage-reduction') bonuses.bossDamageReduction += effect.amount;
    else if (effect.type === 'enemy-interval-increase') bonuses.enemyAttackIntervalIncrease += effect.amount;
    else if (effect.type === 'regular-damage-reduction') bonuses.regularDamageReduction += effect.amount;
    else if (effect.type === 'potion-healing') bonuses.potionHealing += effect.amount;
    else if (effect.type === 'victory-healing') bonuses.victoryHealing += effect.amount;
    else if (effect.type === 'treasure-healing') bonuses.treasureHealing += effect.amount;
    else if (effect.type === 'potion-price-reduction') bonuses.potionPriceReduction += effect.amount;
    else if (effect.type === 'gold-per-kill') bonuses.goldPerKill += effect.amount;
    else if (effect.type === 'xp-per-kill') bonuses.xpPerKill += effect.amount;
    else if (effect.type === 'loot-sale-increase') bonuses.lootSaleIncrease += effect.amount;
    else if (effect.type === 'treasure-item') bonuses.treasureItems.push({ itemId: effect.itemId, quantity: effect.quantity });
    else if (effect.type === 'loot-chance-increase') bonuses.lootChanceIncrease += effect.amount;
    else if (effect.type === 'gold-reward-increase') bonuses.goldRewardIncrease += effect.amount;
    else if (effect.type === 'combat-speed-unlock' && !bonuses.combatSpeeds.includes(effect.speed)) bonuses.combatSpeeds.push(effect.speed);
  }
  return bonuses;
}
export function getUnlockedCombatSpeeds(unlockedTalentIds: readonly string[], definitions: readonly TalentDefinition[]): CombatSpeed[] { return getTalentBonuses(unlockedTalentIds, definitions).combatSpeeds; }
