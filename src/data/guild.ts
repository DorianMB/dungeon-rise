import type { GuildDungeonDefinition, GuildUpgradeDefinition } from '../game/models/guild';

export const GUILD_CREATION_COST = 500;
export const GUILD_PLAYER_GOLD_SHARE = 0.2;
export const GUILD_PLAYER_LOOT_SHARE = 0.2;
export const GUILD_PLAYER_XP_SHARE = 0.1;
export const FREE_GUILD_RECRUITMENT_SLOTS = 2;
export const getRecruitmentSlotPrice = (slotIndex: number): number => 500 * (slotIndex - 2) ** 2;

export const LEGACY_EXPLORERS = [
  { id: 'explorer-1', name: 'Explorer I', explorationPower: 1, speed: 1, recruitmentCost: 100 },
  { id: 'explorer-2', name: 'Explorer II', explorationPower: 1, speed: 1.1, recruitmentCost: 175 },
  { id: 'explorer-3', name: 'Explorer III', explorationPower: 2, speed: 1.15, recruitmentCost: 300 },
  { id: 'explorer-4', name: 'Explorer IV', explorationPower: 2, speed: 1.2, recruitmentCost: 450 },
  { id: 'explorer-5', name: 'Explorer V', explorationPower: 3, speed: 1.25, recruitmentCost: 700 },
  { id: 'explorer-6', name: 'Explorer VI', explorationPower: 4, speed: 1.3, recruitmentCost: 1000 },
] as const;

export const RECRUITMENT_CANDIDATE_COUNT = 3;
export const RECRUITMENT_REFRESH_COST_PER_RANK = 50;
export const GUILD_UPGRADE_PRICES = [500, 1_500, 4_000, 10_000, 25_000] as const;
export const GUILD_UPGRADES: readonly GuildUpgradeDefinition[] = [
  { id: 'expedition-logistics', name: 'Expedition Logistics', description: 'Increase all explorersâ€™ mission speed.', prices: GUILD_UPGRADE_PRICES },
  { id: 'trade-network', name: 'Trade Network', description: 'Increase Gold earned from guild missions.', prices: GUILD_UPGRADE_PRICES },
  { id: 'research-archives', name: 'Research Archives', description: 'Increase player XP earned from guild missions.', prices: GUILD_UPGRADE_PRICES },
  { id: 'loot-specialists', name: 'Loot Specialists', description: 'Increase loot quantities from guild missions.', prices: GUILD_UPGRADE_PRICES },
];
export const EXPLORER_NAME_POOL = [
  'Edric', 'Rowan', 'Kaelen', 'Alden', 'Brenna', 'Lyra', 'Mira', 'Thalia', 'Elara', 'Cedric', 'Gareth', 'Alaric',
  'Nessa', 'Riven', 'Soren', 'Dorian', 'Freya', 'Maeve', 'Corvin', 'Eira', 'Sylas', 'Leif', 'Talia', 'Orin',
] as const;

export const GUILD_DUNGEONS: readonly GuildDungeonDefinition[] = [
  { id: 'rat-nest', rank: 1, baseDurationMs: 360_000, explorerXp: 10, directGold: { min: 4, max: 8 }, xp: { min: 4, max: 6 }, guaranteedLoot: [{ itemId: 'rat-tooth', min: 1, max: 2 }], bonusLoot: [{ itemId: 'metal-scrap', quantity: 1, chance: 0.2 }] },
  { id: 'forgotten-caverns', rank: 2, baseDurationMs: 900_000, explorerXp: 30, directGold: { min: 16, max: 24 }, xp: { min: 12, max: 18 }, guaranteedLoot: [{ itemId: 'goblin-ear', min: 1, max: 2 }, { itemId: 'skeleton-bone', min: 1, max: 1 }], bonusLoot: [{ itemId: 'hobgoblin-badge', quantity: 1, chance: 0.15 }] },
  { id: 'abandoned-mines', rank: 3, baseDurationMs: 1_440_000, explorerXp: 55, directGold: { min: 35, max: 55 }, xp: { min: 25, max: 40 }, guaranteedLoot: [{ itemId: 'spider-silk', min: 1, max: 2 }, { itemId: 'rusted-pickaxe-head', min: 1, max: 1 }], bonusLoot: [{ itemId: 'guardian-core', quantity: 1, chance: 0.3 }] },
  { id: 'sunken-crypt', rank: 4, baseDurationMs: 2_160_000, explorerXp: 90, directGold: { min: 75, max: 110 }, xp: { min: 55, max: 80 }, guaranteedLoot: [{ itemId: 'tarnished-emblem', min: 1, max: 2 }, { itemId: 'ectoplasm', min: 1, max: 1 }], bonusLoot: [{ itemId: 'engraved-rune', quantity: 1, chance: 0.2 }] },
];
