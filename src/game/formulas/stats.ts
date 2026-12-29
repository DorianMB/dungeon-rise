import type { CombatStats } from '../models/combat';
import type { EquipmentDefinition } from '../models/item';
import type { PlayerState } from '../models/player';

export interface TalentBonuses {
  maxHp: number;
  attack: number;
  defense: number;
}

export function calculatePlayerStats(
  baseStats: CombatStats,
  player: PlayerState,
  equipment: readonly EquipmentDefinition[],
  talents: TalentBonuses = { maxHp: 0, attack: 0, defense: 0 },
): CombatStats {
  const weapon = equipment.find((item) => item.id === player.equippedWeaponId);
  const armor = equipment.find((item) => item.id === player.equippedArmorId);

  return {
    maxHp: baseStats.maxHp + talents.maxHp,
    attack: baseStats.attack + (weapon?.slot === 'weapon' ? weapon.statBonus : 0) + talents.attack,
    defense: baseStats.defense + (armor?.slot === 'armor' ? armor.statBonus : 0) + talents.defense,
    attackIntervalMs: baseStats.attackIntervalMs,
  };
}

/** Dégâts fixes et déterministes, avec un minimum de 1. */
export function calculateDamage(attack: number, defense: number): number {
  return Math.max(1, attack - defense);
}
