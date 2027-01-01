import type { GuildState, GuildUpgradeId } from '../../game/models/guild';

export interface GuildViewProps {
  guild: GuildState;
  guildWriterActive: boolean;
  gold: number;
  completedDungeonIds: readonly string[];
  recruitmentSlotUnlockInFlight: boolean;
  onIncomeStatistics: () => void;
  onUnlockSlot: () => boolean;
  onFound: () => boolean;
  onEnsureOffers: () => boolean;
  onRecruit: (candidateId: string) => boolean;
  onRefreshOffers: () => boolean;
  onAssign: (explorerId: string, dungeonId: string) => boolean;
  onRecall: (explorerId: string) => boolean;
  onRename: (explorerId: string, name: string) => boolean;
  onDismiss: (explorerId: string) => boolean;
  onClaim: (explorerId?: string) => boolean;
  onUpgrade: (upgradeId: GuildUpgradeId) => boolean;
  onBack: () => void;
}
