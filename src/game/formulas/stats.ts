import type { CombatSpeed, CombatStats } from '../models/combat';
import type { EquipmentDefinition } from '../models/item';
import type { PlayerState } from '../models/player';
import { getEffectiveEquipmentStat } from '../systems/blacksmith/blacksmith';
import { EMPTY_TALISMAN_BONUSES, type TalismanBonuses } from '../models/legendaryTalisman';

export interface TalentBonuses {
  maxHp: number; attack: number; defense: number; attackIntervalReduction: number; bossAttack: number;
  openingStrikeDamage: number; firstHitReduction: number; bossDamageReduction: number;
  enemyAttackIntervalIncrease: number; regularDamageReduction: number; potionHealing: number;
  victoryHealing: number; treasureHealing: number; potionPriceReduction: number;
  lootSaleIncrease: number; treasureItems: Array<{ itemId: string; quantity: number }>;
  lootChanceIncrease: number; goldRewardIncrease: number; xpRewardIncrease: number; combatSpeeds: CombatSpeed[];
}
export const EMPTY_TALENT_BONUSES: TalentBonuses = { maxHp: 0, attack: 0, defense: 0, attackIntervalReduction: 0, bossAttack: 0, openingStrikeDamage: 0, firstHitReduction: 0, bossDamageReduction: 0, enemyAttackIntervalIncrease: 0, regularDamageReduction: 0, potionHealing: 0, victoryHealing: 0, treasureHealing: 0, potionPriceReduction: 0, lootSaleIncrease: 0, treasureItems: [], lootChanceIncrease: 0, goldRewardIncrease: 0, xpRewardIncrease: 0, combatSpeeds: [1] };
export interface TemporaryStatBonuses { attack?: number; defense?: number; }
export function applyPositiveStatBonus(base: number, ratio: number): number {
  return ratio > 0 ? base + Math.max(1, Math.round(base * ratio)) : base;
}
export function calculatePotionHealing(baseHealing: number, flatTalentBonus: number, talismanRatio = 0): number {
  const healing = baseHealing + flatTalentBonus;
  return talismanRatio > 0 ? Math.round(healing * (1 + talismanRatio)) : healing;
}
export function calculatePlayerStats(baseStats: CombatStats, player: PlayerState, equipment: readonly EquipmentDefinition[], talents: TalentBonuses = EMPTY_TALENT_BONUSES, temporary: TemporaryStatBonuses = {}, equipmentUpgradeRanks: Readonly<Record<string, number>> = {}, talismans: TalismanBonuses = EMPTY_TALISMAN_BONUSES): CombatStats {
  const weapon = equipment.find((item) => item.id === player.equippedWeaponId);
  const armor = equipment.find((item) => item.id === player.equippedArmorId);
  const permanentAttack = baseStats.attack + (weapon?.slot === 'weapon' ? getEffectiveEquipmentStat(weapon.statBonus, equipmentUpgradeRanks[weapon.id] ?? 0) : 0) + talents.attack;
  const permanentDefense = baseStats.defense + (armor?.slot === 'armor' ? getEffectiveEquipmentStat(armor.statBonus, equipmentUpgradeRanks[armor.id] ?? 0) : 0) + talents.defense;
  const permanentMaxHp = baseStats.maxHp + talents.maxHp;
  return {
    maxHp: applyPositiveStatBonus(permanentMaxHp, talismans.maxHp),
    attack: applyPositiveStatBonus(permanentAttack, talismans.attack) + (temporary.attack ?? 0),
    defense: applyPositiveStatBonus(permanentDefense, talismans.defense) + (temporary.defense ?? 0),
    attackIntervalMs: Math.max(
      1,
      Math.max(1, Math.round(baseStats.attackIntervalMs * (1 - Math.min(1, talents.attackIntervalReduction))))
        * (1 - Math.min(1, talismans.attackIntervalReduction)),
    ),
  };
}
export function calculateDamage(attack: number, defense: number): number { return Math.max(1, attack - defense); }
export function applyDamageReductions(damage: number, ...reductions: number[]): number { return Math.max(1, damage - reductions.reduce((total, reduction) => total + Math.max(0, reduction), 0)); }
export function applyPercentageDamageReduction(damage: number, ratio: number): number { return damage <= 0 || ratio <= 0 ? damage : Math.max(0, Math.round(damage * (1 - Math.min(1, ratio)))); }
export function adjustedProbability(baseProbability: number, bonus: number): number { return Math.min(1, baseProbability + bonus); }
export function applyFractionalReward(baseReward: number, percentageIncrease: number, previousRemainder = 0): { reward: number; remainder: number } {
  const percentagePoints = Math.round(Math.max(0, percentageIncrease) * 100);
  const numerator = Math.max(0, Math.floor(baseReward)) * (100 + percentagePoints) + Math.max(0, Math.min(99, Math.floor(previousRemainder)));
  return { reward: Math.floor(numerator / 100), remainder: numerator % 100 };
}
export function adjustedMonsterGold(baseGold: number, percentageIncrease: number, previousRemainder = 0): number { return applyFractionalReward(baseGold, percentageIncrease, previousRemainder).reward; }
export function adjustedMonsterXp(baseXp: number, percentageIncrease: number, previousRemainder = 0): number { return applyFractionalReward(baseXp, percentageIncrease, previousRemainder).reward; }
export function adjustedPotionPrice(basePrice: number, reduction: number): number { return Math.floor(basePrice * (1 - Math.min(1, reduction))); }
export function adjustedLootSale(totalBasePrice: number, increase: number): number { return Math.floor(totalBasePrice * (1 + increase)); }
