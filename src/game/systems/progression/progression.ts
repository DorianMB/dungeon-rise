import type { TalentDefinition } from '../../models/player';
import type { TalentBonuses } from '../../formulas/stats';

export function xpRequiredForNextLevel(level: number): number {
  return 50 + 30 * (Math.max(1, Math.floor(level)) - 1);
}

export function xpRequiredToReachLevel(level: number): number {
  const targetLevel = Math.max(1, Math.floor(level));
  let total = 0;
  for (let currentLevel = 1; currentLevel < targetLevel; currentLevel += 1) total += xpRequiredForNextLevel(currentLevel);
  return total;
}

export function getLevelFromXp(totalXp: number): number {
  const xp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let threshold = xpRequiredForNextLevel(level);
  let remainingXp = xp;
  while (remainingXp >= threshold) {
    remainingXp -= threshold;
    level += 1;
    threshold = xpRequiredForNextLevel(level);
  }
  return level;
}

export function getXpIntoCurrentLevel(totalXp: number): number {
  return Math.max(0, Math.floor(totalXp)) - xpRequiredToReachLevel(getLevelFromXp(totalXp));
}

export function getXpRequiredForCurrentLevel(totalXp: number): number {
  return xpRequiredForNextLevel(getLevelFromXp(totalXp));
}

export function getLevelProgressPercent(totalXp: number): number {
  return Math.min(100, getXpIntoCurrentLevel(totalXp) / getXpRequiredForCurrentLevel(totalXp) * 100);
}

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
  const bonuses: TalentBonuses = { maxHp: 0, attack: 0, defense: 0 };
  for (const talent of definitions) {
    if (unlockedTalentIds.includes(talent.id)) bonuses[talent.bonus.stat] += talent.bonus.amount;
  }
  return bonuses;
}
