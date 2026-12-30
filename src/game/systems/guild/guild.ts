import { DUNGEONS } from '../../../data/dungeons';
import { EXPLORER_NAME_POOL, GUILD_COMMISSION_RATE, GUILD_DUNGEONS, LEGACY_EXPLORERS, RECRUITMENT_CANDIDATE_COUNT } from '../../../data/guild';
import { LOOT_ITEMS } from '../../../data/loot';
import { addItems } from '../inventory/inventory';
import { createEmptyGuildRewardPool, type ExplorerRank, type ExplorerState, type GuildDungeonDefinition, type GuildRewardPool, type GuildState, type LegacyGuildState, type RecruitmentCandidate, type RecruitmentSelection } from '../../models/guild';

export function getDungeonProgression(completedDungeonIds: readonly string[]): { completedCount: number; highestRank: number } {
  const completed = DUNGEONS.filter((dungeon) => completedDungeonIds.includes(dungeon.id));
  return { completedCount: completed.length, highestRank: completed.reduce((rank, dungeon) => Math.max(rank, dungeon.rank), 0) };
}

export function getGuildCapacity(completedDungeonIds: readonly string[]): number {
  return getDungeonProgression(completedDungeonIds).completedCount * 2;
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
  return { ...candidate, status: 'idle', dungeonId: null, missionElapsedMs: 0, missionCycle: 0, pending: createEmptyGuildRewardPool() };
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
      status: explorer.status,
      dungeonId: explorer.dungeonId,
      missionElapsedMs: explorer.missionElapsedMs,
      missionCycle: explorer.missionCycle,
      pending: explorer.pending,
    } satisfies ExplorerState;
  });
  return { founded: legacy.founded, revision: legacy.revision, explorers, recruitmentSelection: null };
}

function rollMission(dungeon: GuildDungeonDefinition, random: () => number) {
  const directGold = rollInteger(dungeon.directGold.min, dungeon.directGold.max, random);
  const xp = rollInteger(dungeon.xp.min, dungeon.xp.max, random);
  const loot = dungeon.guaranteedLoot.map((entry) => ({ itemId: entry.itemId, quantity: rollInteger(entry.min, entry.max, random) }));
  for (const bonus of dungeon.bonusLoot) if (random() < bonus.chance) loot.push({ itemId: bonus.itemId, quantity: bonus.quantity });
  const lootValue = loot.reduce((sum, entry) => sum + (LOOT_ITEMS.find((item) => item.id === entry.itemId)?.sellPrice ?? 0) * entry.quantity, 0);
  const grossValue = directGold + lootValue;
  const commissionPaid = Math.min(directGold, Math.floor(grossValue * GUILD_COMMISSION_RATE));
  return { grossValue, commissionPaid, netGold: Math.max(0, directGold - commissionPaid), xp, loot };
}

function addMissionRewards(pool: GuildRewardPool, dungeon: GuildDungeonDefinition, random: () => number): GuildRewardPool {
  const result = rollMission(dungeon, random);
  return {
    grossValue: pool.grossValue + result.grossValue,
    commissionPaid: pool.commissionPaid + result.commissionPaid,
    netGold: pool.netGold + result.netGold,
    xp: pool.xp + result.xp,
    loot: addItems(pool.loot, result.loot),
    completedMissions: pool.completedMissions + 1,
  };
}

function getRemainingMs(explorer: ExplorerState): number {
  const dungeon = explorer.dungeonId ? getGuildDungeon(explorer.dungeonId) : undefined;
  if (!dungeon) return Number.POSITIVE_INFINITY;
  return Math.max(0, getMissionDurationMs(explorer, dungeon) - explorer.missionElapsedMs);
}

function finishMission(explorer: ExplorerState, random: () => number): ExplorerState {
  const dungeon = explorer.dungeonId ? getGuildDungeon(explorer.dungeonId) : undefined;
  if (!dungeon) return { ...explorer, status: 'idle', dungeonId: null, missionElapsedMs: 0 };
  return { ...explorer, missionElapsedMs: 0, missionCycle: explorer.missionCycle + 1, pending: addMissionRewards(explorer.pending, dungeon, random) };
}

/** Advances all active guild missions by real session time, completing every elapsed cycle exactly once. */
export function advanceGuildState(state: GuildState, deltaMs: number, random: () => number = Math.random): GuildState {
  if (!state.founded || deltaMs <= 0 || !state.explorers.some((explorer) => explorer.status === 'exploring')) return state;
  let explorers = state.explorers.map((explorer) => ({ ...explorer, pending: { ...explorer.pending, loot: explorer.pending.loot.map((entry) => ({ ...entry })) } }));
  let remaining = deltaMs;
  while (remaining > 0) {
    const active = explorers.filter((explorer) => explorer.status === 'exploring');
    if (active.length === 0) break;
    const untilCompletion = Math.min(...active.map(getRemainingMs));
    const step = Math.min(remaining, untilCompletion);
    if (step > 0) {
      explorers = explorers.map((explorer) => explorer.status === 'exploring' ? { ...explorer, missionElapsedMs: explorer.missionElapsedMs + step } : explorer);
      remaining -= step;
    }
    const completed = explorers.filter((explorer) => explorer.status === 'exploring' && getRemainingMs(explorer) === 0);
    if (completed.length === 0) break;
    const completedIds = new Set(completed.map((explorer) => explorer.id));
    explorers = explorers.map((explorer) => completedIds.has(explorer.id) ? finishMission(explorer, random) : explorer);
  }
  return { ...state, revision: state.revision + 1, explorers };
}
