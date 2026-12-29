import type { CombatantState, CombatEvent, CombatStatus } from '../../models/combat';

export interface CombatSnapshot {
  status: CombatStatus;
  player: CombatantState;
  enemy: CombatantState;
  elapsedMs: number;
  events: CombatEvent[];
}

export function createCombatant(id: string, stats: CombatantState['stats'], currentHp = stats.maxHp): CombatantState {
  return { id, stats: { ...stats }, currentHp: Math.min(stats.maxHp, Math.max(0, currentHp)), attackProgressMs: 0 };
}

export function advanceCombat(snapshot: CombatSnapshot, deltaMs: number, names: { player: string; enemy: string }): CombatSnapshot {
  if (snapshot.status !== 'running' || deltaMs <= 0) return snapshot;
  const player = { ...snapshot.player };
  const enemy = { ...snapshot.enemy };
  const events = [...snapshot.events];
  let remaining = deltaMs;
  let elapsedMs = snapshot.elapsedMs;
  let status: CombatStatus = 'running';
  let eventId = events.at(-1)?.id ?? 0;

  while (remaining > 0 && status === 'running') {
    const playerWait = Math.max(0, player.stats.attackIntervalMs - player.attackProgressMs);
    const enemyWait = Math.max(0, enemy.stats.attackIntervalMs - enemy.attackProgressMs);
    const untilAttack = Math.min(playerWait, enemyWait);
    if (untilAttack > remaining) {
      player.attackProgressMs += remaining;
      enemy.attackProgressMs += remaining;
      elapsedMs += remaining;
      remaining = 0;
      break;
    }
    player.attackProgressMs += untilAttack;
    enemy.attackProgressMs += untilAttack;
    elapsedMs += untilAttack;
    remaining -= untilAttack;

    const playerDue = player.attackProgressMs >= player.stats.attackIntervalMs;
    const enemyDue = enemy.attackProgressMs >= enemy.stats.attackIntervalMs;
    if (playerDue) {
      const damage = Math.max(1, player.stats.attack - enemy.stats.defense);
      enemy.currentHp = Math.max(0, enemy.currentHp - damage);
      player.attackProgressMs = 0;
      events.push({ id: ++eventId, type: 'attack', attackerId: player.id, targetId: enemy.id, damage, message: `${names.player} deals ${damage} damage to ${names.enemy}.` });
      if (enemy.currentHp === 0) {
        status = 'victory';
        events.push({ id: ++eventId, type: 'victory', message: `${names.player} wins!` });
      }
    }
    if (status === 'running' && enemyDue) {
      const damage = Math.max(1, enemy.stats.attack - player.stats.defense);
      player.currentHp = Math.max(0, player.currentHp - damage);
      enemy.attackProgressMs = 0;
      events.push({ id: ++eventId, type: 'attack', attackerId: enemy.id, targetId: player.id, damage, message: `${names.enemy} deals ${damage} damage to ${names.player}.` });
      if (player.currentHp === 0) {
        status = 'defeat';
        events.push({ id: ++eventId, type: 'defeat', message: `${names.player} is defeated.` });
      }
    }
    if (untilAttack === 0 && !playerDue && !enemyDue) break;
  }
  return { status, player, enemy, elapsedMs, events: events.slice(-10) };
}

export function getAttackProgress(combatant: CombatantState): number {
  return Math.min(1, combatant.attackProgressMs / combatant.stats.attackIntervalMs);
}

export function getAttackRemainingMs(combatant: CombatantState): number {
  return Math.max(0, combatant.stats.attackIntervalMs - combatant.attackProgressMs);
}
