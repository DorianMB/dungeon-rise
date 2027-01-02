import type { Inventory } from './item';

export type AutoExpeditionStatus = 'running' | 'saving-result' | 'countdown' | 'stopped' | 'completed';
export interface AutoExpeditionSession {
  id: string;
  dungeonId: string;
  status: AutoExpeditionStatus;
  startedAt: number;
  endedAt: number | null;
  completedExpeditions: number;
  victories: number;
  retreats: number;
  defeats: number;
  expeditionLimit: number;
  retreatLimit: number;
  repeatMode: 'limited' | 'unlimited';
  goldSecured: number;
  xpEarned: number;
  lootSecured: Inventory;
  potionsUsed: number;
  stopReason: string | null;
  nextStartAt: number | null;
  currentExpeditionId: string | null;
  recordedExpeditionIds: string[];
  stopAfterCurrent: boolean;
  recordingClosed: boolean;
}
