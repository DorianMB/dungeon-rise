import type { ExplorerState, GuildUpgradeId, GuildUpgradeRanks } from '../../game/models/guild';
import { getExplorerProgression, getGuildDungeon, getMissionDurationMs } from '../../game/systems/guild/guild';
import { DUNGEONS } from '../../data/dungeons';
import { LOOT_ITEMS } from '../../data/loot';

export const RANK_COLORS = { Recruit: '#72BD96', Trained: '#83ADDB', Veteran: '#D4B46A' } as const;

export function formatGuildDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0 ? `${hours}h ${String(minutes).padStart(2, '0')}m` : `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

export function getExplorerMission(explorer: ExplorerState, upgrades: GuildUpgradeRanks) {
  const progression = getExplorerProgression(explorer, upgrades);
  const dungeon = explorer.dungeonId ? getGuildDungeon(explorer.dungeonId) : undefined;
  const duration = dungeon ? getMissionDurationMs({ speed: progression.effectiveSpeed }, dungeon) : 0;
  const remaining = Math.max(0, duration - explorer.missionElapsedMs);
  const definition = dungeon ? DUNGEONS.find((entry) => entry.id === dungeon.id) : undefined;
  return { dungeon, definition, duration, remaining, progress: duration > 0 ? Math.min(1, explorer.missionElapsedMs / duration) : 0 };
}

export function getPendingLootValue(loot: ExplorerState['pending']['loot']): number {
  return loot.reduce((sum, entry) => sum + (LOOT_ITEMS.find((item) => item.id === entry.itemId)?.sellPrice ?? 0) * entry.quantity, 0);
}

export function getPendingLootCount(loot: ExplorerState['pending']['loot']): number {
  return loot.reduce((sum, entry) => sum + entry.quantity, 0);
}

export function getGuildUpgradeBonusPercent(id: GuildUpgradeId, ranks: GuildUpgradeRanks): number {
  const progression = getExplorerProgression({ explorationPower: 1, speed: 1, explorerXp: 0 }, ranks);
  switch (id) {
    case 'expedition-logistics': return progression.guildSpeedBonusPercent;
    case 'trade-network': return progression.goldBonusPercent;
    case 'research-archives': return progression.playerXpBonusPercent;
    case 'loot-specialists': return progression.lootBonusPercent;
  }
}

export function groupPendingLoot(explorers: readonly ExplorerState[]) {
  const totals = new Map<string, number>();
  for (const explorer of explorers) for (const item of explorer.pending.loot) totals.set(item.itemId, (totals.get(item.itemId) ?? 0) + item.quantity);
  return [...totals].map(([itemId, quantity]) => {
    const definition = LOOT_ITEMS.find((item) => item.id === itemId);
    const unitValue = definition?.sellPrice ?? 0;
    return { itemId, quantity, name: definition?.name ?? itemId, unitValue, totalValue: unitValue * quantity };
  });
}
