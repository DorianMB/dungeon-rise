import { loadGame } from '../../../services/save/saveService';
import { useExpeditionStore } from '../../../stores/expeditionStore';

const LOCK_NAME = 'dungeonrise-guild-progression-v1';
const LEASE_KEY = 'dungeonrise-guild-writer-lease';
const LEASE_MS = 8_000;
let references = 0;
let generation = 0;
let retryTimer: number | undefined;
let tickTimer: number | undefined;
let releaseLock: (() => void) | null = null;
let activeLeaderGeneration = -1;
let flushActiveTick: (() => void) | null = null;
let storageListener: ((event: StorageEvent) => void) | null = null;

type Lease = { owner: string; expiresAt: number };

function leaseValue(): Lease | null {
  try {
    const raw = localStorage.getItem(LEASE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || !('owner' in parsed) || !('expiresAt' in parsed)) return null;
    const value = parsed as Record<string, unknown>;
    return typeof value.owner === 'string' && typeof value.expiresAt === 'number' ? { owner: value.owner, expiresAt: value.expiresAt } : null;
  } catch { return null; }
}

function startLeader(owner: string, currentGeneration: number, webLock: boolean): void {
  if (references === 0 || currentGeneration !== generation || activeLeaderGeneration === currentGeneration) return;
  activeLeaderGeneration = currentGeneration;
  useExpeditionStore.getState().setGuildWriterActive(true);
  let lastTime = performance.now();
  let lastSavedAt = lastTime;
  const tick = () => {
    if (activeLeaderGeneration !== currentGeneration) return;
    const now = performance.now();
    if (!webLock) {
      const currentLease = leaseValue();
      if (currentLease?.owner !== owner) { stopLeader(currentGeneration, owner, false); scheduleRetry(currentGeneration); return; }
      localStorage.setItem(LEASE_KEY, JSON.stringify({ owner, expiresAt: Date.now() + LEASE_MS } satisfies Lease));
    }
    const delta = Math.max(0, now - lastTime);
    lastTime = now;
    const before = useExpeditionStore.getState().guild.explorers.map((explorer) => `${explorer.id}:${explorer.missionCycle}`).join(',');
    useExpeditionStore.getState().advanceGuild(delta);
    const state = useExpeditionStore.getState();
    const after = state.guild.explorers.map((explorer) => `${explorer.id}:${explorer.missionCycle}`).join(',');
    if (after !== before || (state.guild.founded && state.guild.explorers.some((explorer) => explorer.status === 'exploring') && now - lastSavedAt >= 15_000)) {
      lastSavedAt = now;
      void state.persist();
    }
  };
  flushActiveTick = tick;
  tickTimer = window.setInterval(tick, 1_000);
  const onVisible = () => tick();
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', onVisible);
  leaderCleanup = () => {
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', onVisible);
  };
}

let leaderCleanup: (() => void) | null = null;
function stopLeader(currentGeneration: number, owner?: string, releaseWebLock = true): void {
  if (activeLeaderGeneration !== currentGeneration) return;
  activeLeaderGeneration = -1;
  if (tickTimer !== undefined) window.clearInterval(tickTimer);
  tickTimer = undefined;
  flushActiveTick = null;
  leaderCleanup?.();
  leaderCleanup = null;
  useExpeditionStore.getState().setGuildWriterActive(false);
  if (releaseWebLock) releaseLock?.();
  releaseLock = null;
  if (owner && leaseValue()?.owner === owner) localStorage.removeItem(LEASE_KEY);
}

/** Flushes elapsed session time before a guild action that removes an explorer. */
export function flushGuildScheduler(): void { flushActiveTick?.(); }

function scheduleRetry(currentGeneration: number): void {
  if (references === 0 || currentGeneration !== generation || retryTimer !== undefined) return;
  retryTimer = window.setTimeout(() => { retryTimer = undefined; attemptLeadership(currentGeneration); }, 1_500);
}

function attemptFallback(currentGeneration: number): void {
  if (references === 0 || currentGeneration !== generation) return;
  const owner = crypto.randomUUID();
  const now = Date.now();
  const current = leaseValue();
  if (current && current.expiresAt > now && current.owner !== owner) { scheduleRetry(currentGeneration); return; }
  localStorage.setItem(LEASE_KEY, JSON.stringify({ owner, expiresAt: now + LEASE_MS } satisfies Lease));
  if (leaseValue()?.owner === owner) startLeader(owner, currentGeneration, false);
  else scheduleRetry(currentGeneration);
}

function attemptLeadership(currentGeneration: number): void {
  if (references === 0 || currentGeneration !== generation) return;
  if (!navigator.locks) { attemptFallback(currentGeneration); return; }
  let heldWebLock = false;
  void navigator.locks.request(LOCK_NAME, { mode: 'exclusive', ifAvailable: true }, async (lock) => {
    if (!lock || references === 0 || currentGeneration !== generation) return;
    heldWebLock = true;
    startLeader('', currentGeneration, true);
    await new Promise<void>((resolve) => { releaseLock = resolve; });
  }).catch(() => { if (references > 0 && currentGeneration === generation) attemptFallback(currentGeneration); }).finally(() => {
    if (heldWebLock && activeLeaderGeneration === currentGeneration) stopLeader(currentGeneration);
    scheduleRetry(currentGeneration);
  });
}

async function syncFromOtherTab(event: StorageEvent): Promise<void> {
  if (event.key !== 'dungeonrise-save') return;
  if (!event.newValue) {
    useExpeditionStore.getState().resetFromExternalDeletion();
    return;
  }
  try {
    const save = await loadGame();
    if (save) useExpeditionStore.getState().syncGuildSnapshot(save.guild);
  } catch { /* A failed external read must not interrupt this tab's game. */ }
}

/** Starts one session-time scheduler; React StrictMode and page switches share the same leader. */
export function startGuildScheduler(): () => void {
  references += 1;
  if (references === 1) {
    generation += 1;
    const currentGeneration = generation;
    storageListener = (event) => { void syncFromOtherTab(event); };
    window.addEventListener('storage', storageListener);
    attemptLeadership(currentGeneration);
  }
  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    references = Math.max(0, references - 1);
    if (references !== 0) return;
    generation += 1;
    if (storageListener) window.removeEventListener('storage', storageListener);
    storageListener = null;
    if (retryTimer !== undefined) window.clearTimeout(retryTimer);
    retryTimer = undefined;
    if (activeLeaderGeneration >= 0) stopLeader(activeLeaderGeneration);
  };
}

