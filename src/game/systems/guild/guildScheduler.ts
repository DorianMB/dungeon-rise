import { loadGame } from '../../../services/save/saveService';
import { useExpeditionStore } from '../../../stores/expeditionStore';
import { GUILD_LEADERSHIP_LEASE_KEY, GUILD_LEADERSHIP_LOCK_NAME } from './guildLeadership';

const LEASE_MS = 8_000;
let references = 0;
let generation = 0;
let retryTimer: number | undefined;
let tickTimer: number | undefined;
let releaseLock: (() => void) | null = null;
let activeLeaderGeneration = -1;
let leadershipBlocked = false;
let flushActiveTick: (() => void) | null = null;
let storageListener: ((event: StorageEvent) => void) | null = null;

type Lease = { owner: string; expiresAt: number };

function leaseValue(): Lease | null {
  try {
    const raw = localStorage.getItem(GUILD_LEADERSHIP_LEASE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || !('owner' in parsed) || !('expiresAt' in parsed)) return null;
    const value = parsed as Record<string, unknown>;
    return typeof value.owner === 'string' && typeof value.expiresAt === 'number' ? { owner: value.owner, expiresAt: value.expiresAt } : null;
  } catch { return null; }
}

async function startLeader(owner: string, currentGeneration: number, webLock: boolean): Promise<void> {
  if (references === 0 || currentGeneration !== generation || activeLeaderGeneration === currentGeneration) return;
  activeLeaderGeneration = currentGeneration;
  try {
    const latestSave = await loadGame();
    if (latestSave) useExpeditionStore.getState().syncGuildSnapshot(latestSave.guild, latestSave.guildProcessedAtMs);
  } catch { /* The already validated in-memory state remains available if a cross-tab refresh fails. */ }
  if (references === 0 || currentGeneration !== generation || activeLeaderGeneration !== currentGeneration) return;
  if (!await useExpeditionStore.getState().prepareGuildLeadership()) {
    activeLeaderGeneration = -1;
    leadershipBlocked = true;
    useExpeditionStore.getState().setGuildWriterActive(false);
    if (owner && leaseValue()?.owner === owner) localStorage.removeItem(GUILD_LEADERSHIP_LEASE_KEY);
    return;
  }
  if (references === 0 || currentGeneration !== generation || activeLeaderGeneration !== currentGeneration) return;
  leadershipBlocked = false;
  useExpeditionStore.getState().setGuildWriterActive(true);
  let lastTime = performance.now();
  let lastSavedAt = lastTime;
  const tick = () => {
    if (activeLeaderGeneration !== currentGeneration) return;
    const now = performance.now();
    if (!webLock) {
      const currentLease = leaseValue();
      if (currentLease?.owner !== owner) { stopLeader(currentGeneration, owner, false); scheduleRetry(currentGeneration); return; }
      localStorage.setItem(GUILD_LEADERSHIP_LEASE_KEY, JSON.stringify({ owner, expiresAt: Date.now() + LEASE_MS } satisfies Lease));
    }
    const delta = Math.max(0, Math.floor(now - lastTime));
    lastTime += delta;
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
  const onVisible = () => {
    tick();
    if (document.hidden) void useExpeditionStore.getState().persist();
  };
  const onPageHide = () => { tick(); void useExpeditionStore.getState().persist(); };
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', onVisible);
  window.addEventListener('pagehide', onPageHide);
  leaderCleanup = () => {
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', onVisible);
    window.removeEventListener('pagehide', onPageHide);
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
  if (owner && leaseValue()?.owner === owner) localStorage.removeItem(GUILD_LEADERSHIP_LEASE_KEY);
}

/** Flushes elapsed session time before a guild action that removes an explorer. */
export function flushGuildScheduler(): void { flushActiveTick?.(); }
export function retryGuildScheduler(): void {
  if (references === 0) return;
  leadershipBlocked = false;
  attemptLeadership(generation);
}

function scheduleRetry(currentGeneration: number): void {
  if (references === 0 || currentGeneration !== generation || leadershipBlocked || retryTimer !== undefined) return;
  retryTimer = window.setTimeout(() => { retryTimer = undefined; attemptLeadership(currentGeneration); }, 1_500);
}

function attemptFallback(currentGeneration: number): void {
  if (references === 0 || currentGeneration !== generation) return;
  const owner = crypto.randomUUID();
  const now = Date.now();
  const current = leaseValue();
  if (current && current.expiresAt > now && current.owner !== owner) { scheduleRetry(currentGeneration); return; }
  localStorage.setItem(GUILD_LEADERSHIP_LEASE_KEY, JSON.stringify({ owner, expiresAt: now + LEASE_MS } satisfies Lease));
  if (leaseValue()?.owner === owner) void startLeader(owner, currentGeneration, false);
  else scheduleRetry(currentGeneration);
}

function attemptLeadership(currentGeneration: number): void {
  if (references === 0 || currentGeneration !== generation || leadershipBlocked) return;
  if (!navigator.locks) { attemptFallback(currentGeneration); return; }
  let heldWebLock = false;
  void navigator.locks.request(GUILD_LEADERSHIP_LOCK_NAME, { mode: 'exclusive', ifAvailable: true }, async (lock) => {
    if (!lock || references === 0 || currentGeneration !== generation) return;
    heldWebLock = true;
    await startLeader('', currentGeneration, true);
    if (activeLeaderGeneration !== currentGeneration) return;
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
    if (save) useExpeditionStore.getState().syncGuildSnapshot(save.guild, save.guildProcessedAtMs);
  } catch { /* A failed external read must not interrupt this tab's game. */ }
}

/** Starts one session-time scheduler; React StrictMode and page switches share the same leader. */
export function startGuildScheduler(): () => void {
  references += 1;
  if (references === 1) {
    leadershipBlocked = false;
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

