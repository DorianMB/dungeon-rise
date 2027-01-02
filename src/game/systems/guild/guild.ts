import { DUNGEONS } from '../../../data/dungeons';
import { EXPLORER_NAME_POOL, GUILD_DUNGEONS, GUILD_PLAYER_GOLD_SHARE, GUILD_PLAYER_LOOT_SHARE, GUILD_PLAYER_XP_SHARE, LEGACY_EXPLORERS, RECRUITMENT_CANDIDATE_COUNT } from '../../../data/guild';
import { LOOT_ITEMS } from '../../../data/loot';
import { addItems } from '../inventory/inventory';
import { createEmptyGuildRewardPool, createEmptyGuildUpgradeRanks, type ExplorerRank, type ExplorerState, type GuildDungeonDefinition, type GuildRewardPool, type GuildState, type LegacyGuildState, type PreProgressionGuildState, type PreUpgradeGuildState, type RecruitmentCandidate, type RecruitmentSelection } from '../../models/guild';

export const MAX_EXPLORER_LEVEL = 10;
export const MAX_EXPLORER_XP = 2250;
export function getExplorerLevel(explorerXp: number): number {
  const xp = Math.max(0, Math.min(MAX_EXPLORER_XP, explorerXp));
  for (let level = MAX_EXPLORER_LEVEL; level >= 1; level -= 1) if (xp >= 25 * level * (level - 1)) return level;
  return 1;
}
export function getExplorerProgression(explorer: Pick<ExplorerState, 'explorationPower' | 'speed' | 'explorerXp'>, upgrades = createEmptyGuildUpgradeRanks()) {
  const explorerXp = Math.max(0, Math.min(MAX_EXPLORER_XP, explorer.explorerXp));
  const level = getExplorerLevel(explorerXp);
  const currentThreshold = 25 * level * (level - 1);
  const xpIntoLevel = explorerXp - currentThreshold;
  const xpToNextLevel = level >= MAX_EXPLORER_LEVEL ? 0 : 50 * level;
  const speedBonusPercent = 5 * (level - 1);
  const rewardsBonusPercent = 3 * (level - 1);
  const guildSpeedBonusPercent = upgrades['expedition-logistics'] * 10;
  const goldBonusPercent = rewardsBonusPercent + upgrades['trade-network'] * 10;
  const playerXpBonusPercent = rewardsBonusPercent + upgrades['research-archives'] * 10;
  const lootBonusPercent = rewardsBonusPercent + upgrades['loot-specialists'] * 10;
  const powerBonus = (level >= 5 ? 1 : 0) + (level >= 10 ? 1 : 0);
  const totalSpeedBonusPercent = speedBonusPercent + guildSpeedBonusPercent;
  return { level, explorerXp, xpIntoLevel, xpToNextLevel, maxLevel: level >= MAX_EXPLORER_LEVEL, speedBonusPercent, guildSpeedBonusPercent, totalSpeedBonusPercent, rewardsBonusPercent, goldBonusPercent, playerXpBonusPercent, lootBonusPercent, powerBonus, effectivePower: explorer.explorationPower + powerBonus, effectiveSpeed: explorer.speed * (1 + totalSpeedBonusPercent / 100) };
}

export function getDungeonProgression(completedDungeonIds: readonly string[]): { completedCount: number; highestRank: number } {
  const completed = DUNGEONS.filter((dungeon) => completedDungeonIds.includes(dungeon.id));
  return { completedCount: completed.length, highestRank: completed.reduce((rank, dungeon) => Math.max(rank, dungeon.rank), 0) };
}

export function getGuildCapacity(completedDungeonIds: readonly string[]): number {
  return Math.min(10, getDungeonProgression(completedDungeonIds).completedCount * 2);
}

export function getOpenGuildCapacity(completedDungeonIds: readonly string[], openRecruitmentSlots: number): number {
  const savedSlots = Math.max(0, Math.floor(openRecruitmentSlots));
  return Math.min(Math.max(getGuildCapacity(completedDungeonIds), Math.min(savedSlots, 20)), savedSlots);
}

export function getExplorerRank(power: number): ExplorerRank {
  return power <= 1 ? 'Recruit' : power === 2 ? 'Trained' : 'Veteran';
}

export function getMissionDurationMs(explorer: { speed: number }, dungeon: GuildDungeonDefinition): number {
  return Math.max(1, Math.round(dungeon.baseDurationMs / explorer.speed));
}

export function canAssignExplorer(explorer: { explorationPower: number }, dungeonId: string, completedDungeonIds: readonly string[]): { ok: true } | { ok: false; reason: 'complete-dungeon-first' | 'insufficient-exploration-power' } {
  const dungeon = getGuildDungeon(dungeonId);
  if (!dungeon || !completedDungeonIds.includes(dungeonId)) return { ok: false, reason: 'complete-dungeon-first' };
  if (explorer.explorationPower < dungeon.rank) return { ok: false, reason: 'insufficient-exploration-power' };
  return { ok: true };
}

export function getGuildDungeon(dungeonId: string) { return GUILD_DUNGEONS.find((dungeon) => dungeon.id === dungeonId); }

function rollInteger(min: number, max: number, random: () => number): number {
  const normalized = Math.min(0.999999999999, Math.max(0, random()));
  return Math.floor(normalized * (max - min + 1)) + min;
}

export function generateRecruitmentCandidate(dungeonRank: number, random: () => number = Math.random, makeId: () => string = () => crypto.randomUUID()): RecruitmentCandidate {
  const powerMin = Math.max(1, dungeonRank - 2);
  const speedMin100 = 100 + 10 * (dungeonRank - 3);
  const explorationPower = rollInteger(powerMin, dungeonRank, random);
  const speed100 = rollInteger(speedMin100, speedMin100 + 30, random);
  const name = EXPLORER_NAME_POOL[rollInteger(0, EXPLORER_NAME_POOL.length - 1, random)];
  return {
    id: makeId(),
    name,
    explorationPower,
    speed: speed100 / 100,
    recruitmentCost: 50 * explorationPower * (explorationPower + 1) + (speed100 - speedMin100),
  };
}

export function generateRecruitmentSelection(dungeonRank: number, random: () => number = Math.random, makeId: () => string = () => crypto.randomUUID()): RecruitmentSelection {
  return {
    id: makeId(),
    dungeonRank,
    candidates: Array.from({ length: RECRUITMENT_CANDIDATE_COUNT }, () => generateRecruitmentCandidate(dungeonRank, random, makeId)),
  };
}

export function makeExplorerState(candidate: RecruitmentCandidate): ExplorerState {
  return { ...candidate, rank: getExplorerRank(candidate.explorationPower), explorerXp: 0, lastLevelUpMissionCycle: null, status: 'idle', dungeonId: null, missionElapsedMs: 0, missionCycle: 0, pending: createEmptyGuildRewardPool() };
}

export function migrateLegacyGuildState(legacy: LegacyGuildState): GuildState {
  const explorers = legacy.explorers.map((explorer) => {
    const definition = LEGACY_EXPLORERS.find((entry) => entry.id === explorer.profileId);
    if (!definition) throw new Error(`Unknown legacy explorer profile "${explorer.profileId}" in save data.`);
    return {
      id: explorer.profileId,
      name: definition.name,
      explorationPower: definition.explorationPower,
      speed: definition.speed,
      recruitmentCost: definition.recruitmentCost,
      rank: getExplorerRank(definition.explorationPower),
      explorerXp: 0,
      lastLevelUpMissionCycle: null,
      status: explorer.status,
      dungeonId: explorer.dungeonId,
      missionElapsedMs: explorer.missionElapsedMs,
      missionCycle: explorer.missionCycle,
      pending: explorer.pending,
    } satisfies ExplorerState;
  });
  return { founded: legacy.founded, revision: legacy.revision, openRecruitmentSlots: 0, explorers, recruitmentSelection: null, upgrades: createEmptyGuildUpgradeRanks() };
}

export function migratePreProgressionGuildState(guild: PreProgressionGuildState): GuildState {
  return { ...guild, openRecruitmentSlots: 0, explorers: guild.explorers.map((explorer) => ({ ...explorer, rank: getExplorerRank(explorer.explorationPower), explorerXp: 0, lastLevelUpMissionCycle: null })), upgrades: createEmptyGuildUpgradeRanks() };
}

export function migratePreUpgradeGuildState(guild: PreUpgradeGuildState): GuildState { return { ...guild, openRecruitmentSlots: 0, upgrades: createEmptyGuildUpgradeRanks() }; }

function rollShare(value: number, denominator: number, random: () => number): number {
  const quotient = Math.floor(value / denominator);
  const remainder = value % denominator;
  return quotient + (remainder > 0 && rollInteger(0, denominator - 1, random) < remainder ? 1 : 0);
}

function rollMission(dungeon: GuildDungeonDefinition, goldBonusPercent: number, playerXpBonusPercent: number, lootBonusPercent: number, random: () => number) {
  const directGold = Math.floor(rollInteger(dungeon.directGold.min, dungeon.directGold.max, random) * (100 + goldBonusPercent) / 100);
  const playerXpGross = Math.floor(rollInteger(dungeon.xp.min, dungeon.xp.max, random) * (100 + playerXpBonusPercent) / 100);
  const loot = dungeon.guaranteedLoot.map((entry) => ({ itemId: entry.itemId, quantity: rollInteger(entry.min, entry.max, random) }));
  for (const bonus of dungeon.bonusLoot) if (random() < bonus.chance) loot.push({ itemId: bonus.itemId, quantity: bonus.quantity });
  const aggregated = addItems([], loot);
  const scaledLoot = aggregated.map((entry) => {
    const scaled = entry.quantity * (100 + lootBonusPercent);
    const whole = Math.floor(scaled / 100);
    const remainder = scaled % 100;
    return { ...entry, quantity: whole + (remainder > 0 && rollInteger(0, 99, random) < remainder ? 1 : 0) };
  }).filter((entry) => entry.quantity > 0);
  const grossValue = directGold + scaledLoot.reduce((sum, entry) => sum + (LOOT_ITEMS.find((item) => item.id === entry.itemId)?.sellPrice ?? 0) * entry.quantity, 0);
  const playerLoot = scaledLoot.flatMap((entry) => {
    const quantity = rollShare(entry.quantity, Math.round(1 / GUILD_PLAYER_LOOT_SHARE), random);
    return quantity > 0 ? [{ ...entry, quantity }] : [];
  });
  return {
    grossValue,
    commissionPaid: 0,
    netGold: rollShare(directGold, Math.round(1 / GUILD_PLAYER_GOLD_SHARE), random),
    xp: rollShare(playerXpGross, Math.round(1 / GUILD_PLAYER_XP_SHARE), random),
    loot: playerLoot,
  };
}

function expectedFlooredRange(min: number, max: number, bonusPercent: number): number {
  if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) return 0;
  let total = 0;
  for (let value = min; value <= max; value += 1) total += Math.floor(value * (100 + bonusPercent) / 100);
  return total / (max - min + 1);
}

/** Pure expected player income per hour for an active explorer; this never rolls or advances a mission. */
export function getExpectedGuildHourlyIncome(explorer: ExplorerState, upgrades: GuildState['upgrades']): {
  durationMs: number;
  missionsPerHour: number;
  gold: number;
  playerXp: number;
  lootValue: number;
} | null {
  if (explorer.status !== 'exploring' || !explorer.dungeonId) return null;
  const dungeon = getGuildDungeon(explorer.dungeonId);
  if (!dungeon) return null;
  const progression = getExplorerProgression(explorer, upgrades);
  const durationMs = getMissionDurationMs({ speed: progression.effectiveSpeed }, dungeon);
  const missionsPerHour = 3_600_000 / durationMs;
  const goldPerMission = expectedFlooredRange(dungeon.directGold.min, dungeon.directGold.max, progression.goldBonusPercent) * GUILD_PLAYER_GOLD_SHARE;
  const xpPerMission = expectedFlooredRange(dungeon.xp.min, dungeon.xp.max, progression.playerXpBonusPercent) * GUILD_PLAYER_XP_SHARE;
  const lootValuePerMission = dungeon.guaranteedLoot.reduce((sum, entry) => {
    const definition = LOOT_ITEMS.find((item) => item.id === entry.itemId);
    return sum + (definition?.sellPrice ?? 0) * ((entry.min + entry.max) / 2) * (1 + progression.lootBonusPercent / 100) * GUILD_PLAYER_LOOT_SHARE;
  }, 0) + dungeon.bonusLoot.reduce((sum, entry) => {
    const definition = LOOT_ITEMS.find((item) => item.id === entry.itemId);
    return sum + (definition?.sellPrice ?? 0) * entry.quantity * entry.chance * (1 + progression.lootBonusPercent / 100) * GUILD_PLAYER_LOOT_SHARE;
  }, 0);
  return { durationMs, missionsPerHour, gold: goldPerMission * missionsPerHour, playerXp: xpPerMission * missionsPerHour, lootValue: lootValuePerMission * missionsPerHour };
}

function addMissionRewards(pool: GuildRewardPool, dungeon: GuildDungeonDefinition, progression: ReturnType<typeof getExplorerProgression>, random: () => number): GuildRewardPool {
  const result = rollMission(dungeon, progression.goldBonusPercent, progression.playerXpBonusPercent, progression.lootBonusPercent, random);
  return {
    grossValue: pool.grossValue + result.grossValue,
    commissionPaid: pool.commissionPaid + result.commissionPaid,
    netGold: pool.netGold + result.netGold,
    xp: pool.xp + result.xp,
    loot: addItems(pool.loot, result.loot),
    completedMissions: pool.completedMissions + 1,
  };
}

function getRemainingMs(explorer: ExplorerState, upgrades: GuildState['upgrades']): number {
  const dungeon = explorer.dungeonId ? getGuildDungeon(explorer.dungeonId) : undefined;
  if (!dungeon) return Number.POSITIVE_INFINITY;
  return Math.max(0, getMissionDurationMs({ speed: getExplorerProgression(explorer, upgrades).effectiveSpeed }, dungeon) - explorer.missionElapsedMs);
}

function finishMission(explorer: ExplorerState, upgrades: GuildState['upgrades'], random: () => number): ExplorerState {
  const dungeon = explorer.dungeonId ? getGuildDungeon(explorer.dungeonId) : undefined;
  if (!dungeon) return { ...explorer, status: 'idle', dungeonId: null, missionElapsedMs: 0 };
  const before = getExplorerProgression(explorer, upgrades);
  const nextXp = Math.min(MAX_EXPLORER_XP, explorer.explorerXp + dungeon.explorerXp);
  const nextLevel = getExplorerLevel(nextXp);
  const nextCycle = explorer.missionCycle + 1;
  return { ...explorer, explorerXp: nextXp, lastLevelUpMissionCycle: nextLevel > before.level ? nextCycle : null, missionElapsedMs: 0, missionCycle: nextCycle, pending: addMissionRewards(explorer.pending, dungeon, before, random) };
}

/** Advances all active guild missions by real session time, completing every elapsed cycle exactly once. */
export function advanceGuildState(state: GuildState, deltaMs: number, random: () => number = Math.random): GuildState {
  if (!state.founded || !Number.isFinite(deltaMs) || deltaMs < 0 || !state.explorers.some((explorer) => explorer.status === 'exploring')) return state;
  if (deltaMs === 0 && !state.explorers.some((explorer) => explorer.status === 'exploring' && getRemainingMs(explorer, state.upgrades) === 0)) return state;
  let explorers = state.explorers.map((explorer) => ({ ...explorer, pending: { ...explorer.pending, loot: explorer.pending.loot.map((entry) => ({ ...entry })) } }));
  let remaining = deltaMs;
  while (remaining > 0 || explorers.some((explorer) => explorer.status === 'exploring' && getRemainingMs(explorer, state.upgrades) === 0)) {
    const active = explorers.filter((explorer) => explorer.status === 'exploring');
    if (active.length === 0) break;
    const untilCompletion = Math.min(...active.map((explorer) => getRemainingMs(explorer, state.upgrades)));
    const step = Math.min(remaining, untilCompletion);
    if (step > 0) {
      explorers = explorers.map((explorer) => explorer.status === 'exploring' ? { ...explorer, missionElapsedMs: explorer.missionElapsedMs + step } : explorer);
      remaining -= step;
    }
    const completed = explorers.filter((explorer) => explorer.status === 'exploring' && getRemainingMs(explorer, state.upgrades) === 0).sort((left, right) => left.id.localeCompare(right.id));
    if (completed.length === 0) break;
    const completedById = new Map(explorers.map((explorer) => [explorer.id, explorer]));
    for (const explorer of completed) completedById.set(explorer.id, finishMission(explorer, state.upgrades, random));
    explorers = explorers.map((explorer) => completedById.get(explorer.id) ?? explorer);
  }
  return { ...state, revision: state.revision + 1, explorers };
}
