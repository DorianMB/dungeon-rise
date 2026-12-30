import type { Inventory } from './item';

export type ExplorerRank = 'Recruit' | 'Trained' | 'Veteran';
export interface RecruitmentCandidate { id: string; name: string; explorationPower: number; speed: number; recruitmentCost: number; }
export interface RecruitmentSelection { id: string; dungeonRank: number; candidates: RecruitmentCandidate[]; }
export interface GuildRewardPool {
  grossValue: number;
  commissionPaid: number;
  netGold: number;
  xp: number;
  loot: Inventory;
  completedMissions: number;
}
export interface ExplorerState {
  id: string;
  name: string;
  explorationPower: number;
  speed: number;
  recruitmentCost: number;
  status: 'idle' | 'exploring';
  dungeonId: string | null;
  missionElapsedMs: number;
  missionCycle: number;
  pending: GuildRewardPool;
}
export interface GuildState {
  founded: boolean;
  revision: number;
  explorers: ExplorerState[];
  recruitmentSelection: RecruitmentSelection | null;
}
export interface LegacyExplorerState {
  profileId: string;
  status: 'idle' | 'exploring';
  dungeonId: string | null;
  missionElapsedMs: number;
  missionCycle: number;
  pending: GuildRewardPool;
}
export interface LegacyGuildState { founded: boolean; revision: number; explorers: LegacyExplorerState[]; }
export interface GuildLootRange { itemId: string; min: number; max: number; }
export interface GuildLootBonus { itemId: string; quantity: number; chance: number; }
export interface GuildDungeonDefinition {
  id: string;
  rank: number;
  baseDurationMs: number;
  directGold: { min: number; max: number };
  xp: { min: number; max: number };
  guaranteedLoot: GuildLootRange[];
  bonusLoot: GuildLootBonus[];
}
export function createEmptyGuildRewardPool(): GuildRewardPool {
  return { grossValue: 0, commissionPaid: 0, netGold: 0, xp: 0, loot: [], completedMissions: 0 };
}
export function createEmptyGuildState(): GuildState {
  return { founded: false, revision: 0, explorers: [], recruitmentSelection: null };
}
