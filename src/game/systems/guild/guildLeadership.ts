export const GUILD_LEADERSHIP_LOCK_NAME = 'dungeonrise-guild-progression-v1';
export const GUILD_LEADERSHIP_LEASE_KEY = 'dungeonrise-guild-writer-lease';
const LEASE_MS = 8_000;

type Lease = { owner: string; expiresAt: number };

function readLease(): Lease | null {
  try {
    const raw = localStorage.getItem(GUILD_LEADERSHIP_LEASE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || !('owner' in parsed) || !('expiresAt' in parsed)) return null;
    const value = parsed as Record<string, unknown>;
    return typeof value.owner === 'string' && typeof value.expiresAt === 'number' ? { owner: value.owner, expiresAt: value.expiresAt } : null;
  } catch { return null; }
}

/** Runs a one-shot guild initialization while holding the same exclusive lock as the live scheduler. */
export async function withGuildInitializationLock<T>(operation: () => Promise<T>): Promise<{ acquired: boolean; value?: T }> {
  if (navigator.locks) {
    let acquired = false;
    let value: T | undefined;
    await navigator.locks.request(GUILD_LEADERSHIP_LOCK_NAME, { mode: 'exclusive', ifAvailable: true }, async (lock) => {
      if (!lock) return;
      acquired = true;
      value = await operation();
    });
    return { acquired, value };
  }

  const owner = crypto.randomUUID();
  const existing = readLease();
  if (existing && existing.expiresAt > Date.now()) return { acquired: false };
  const writeLease = () => localStorage.setItem(GUILD_LEADERSHIP_LEASE_KEY, JSON.stringify({ owner, expiresAt: Date.now() + LEASE_MS } satisfies Lease));
  writeLease();
  if (readLease()?.owner !== owner) return { acquired: false };
  const renewTimer = window.setInterval(() => {
    if (readLease()?.owner === owner) writeLease();
  }, Math.floor(LEASE_MS / 3));
  try { return { acquired: true, value: await operation() }; }
  finally {
    window.clearInterval(renewTimer);
    if (readLease()?.owner === owner) localStorage.removeItem(GUILD_LEADERSHIP_LEASE_KEY);
  }
}
