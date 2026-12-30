import type { CombatantState, CombatEvent, CombatStatus, MonsterPassiveState } from '../../models/combat';
import type { MonsterPassiveDefinition } from '../../models/monster';
import { applyDamageReductions, calculateDamage } from '../../formulas/stats';
import { createMonsterPassiveStates } from './passives';

export interface CombatRules {
  isBoss: boolean;
  bossAttackBonus: number;
  openingStrikeDamage: number;
  firstHitReduction: number;
  bossDamageReduction: number;
  regularDamageReduction: number;
  enemyAttackIntervalIncrease: number;
  enemyPassives: MonsterPassiveDefinition[];
}
export const EMPTY_COMBAT_RULES: CombatRules = { isBoss: false, bossAttackBonus: 0, openingStrikeDamage: 0, firstHitReduction: 0, bossDamageReduction: 0, regularDamageReduction: 0, enemyAttackIntervalIncrease: 0, enemyPassives: [] };
export interface CombatSnapshot {
  status: CombatStatus;
  player: CombatantState;
  enemy: CombatantState;
  elapsedMs: number;
  events: CombatEvent[];
  rules: CombatRules;
  playerAttackCount: number;
  playerHitCount: number;
  enemyAttackCount: number;
  passiveStates: MonsterPassiveState[];
}
export function createCombatant(id: string, stats: CombatantState['stats'], currentHp = stats.maxHp): CombatantState { return { id, stats: { ...stats }, currentHp: Math.min(stats.maxHp, Math.max(0, currentHp)), attackProgressMs: 0 }; }

export type CombatPrediction = { status: 'victory' | 'defeat' } | { status: 'unavailable'; reason: string };

/** Runs the exact deterministic combat rules on an isolated snapshot without touching stores or game rewards. */
export function predictCombatOutcome(player: CombatantState, enemy: CombatantState, rules: Partial<CombatRules> = {}, names = { player: 'Explorer', enemy: 'Monster' }): CombatPrediction {
  const mergedRules: CombatRules = { ...EMPTY_COMBAT_RULES, ...rules };
  const inputs = [player.stats.maxHp, player.stats.attack, player.stats.defense, player.stats.attackIntervalMs, player.currentHp, enemy.stats.maxHp, enemy.stats.attack, enemy.stats.defense, enemy.stats.attackIntervalMs, enemy.currentHp];
  if (inputs.some((value) => !Number.isFinite(value)) || player.stats.maxHp <= 0 || enemy.stats.maxHp <= 0 || player.stats.attackIntervalMs <= 0 || enemy.stats.attackIntervalMs <= 0 || player.currentHp <= 0 || enemy.currentHp <= 0) {
    return { status: 'unavailable', reason: 'The combat state is invalid.' };
  }
  const isolatedEnemy = createCombatant(enemy.id, { ...enemy.stats, attackIntervalMs: Math.max(1, Math.round(enemy.stats.attackIntervalMs * (1 + mergedRules.enemyAttackIntervalIncrease))) }, enemy.currentHp);
  let snapshot: CombatSnapshot = {
    status: 'running', player: createCombatant(player.id, player.stats, player.currentHp), enemy: isolatedEnemy,
    elapsedMs: 0, events: [], rules: mergedRules, playerAttackCount: 0, playerHitCount: 0, enemyAttackCount: 0,
    passiveStates: createMonsterPassiveStates(mergedRules.enemyPassives),
  };
  for (let step = 0; step < 10_000 && snapshot.status === 'running'; step += 1) snapshot = advanceCombat(snapshot, 60_000, names);
  if (snapshot.status === 'victory') return { status: 'victory' };
  if (snapshot.status === 'defeat') return { status: 'defeat' };
  return { status: 'unavailable', reason: 'Combat prediction reached its safety limit.' };
}

export function advanceCombat(snapshot: CombatSnapshot, deltaMs: number, names: { player: string; enemy: string }): CombatSnapshot {
  if (snapshot.status !== 'running' || deltaMs <= 0) return snapshot;
  const player = { ...snapshot.player };
  const enemy = { ...snapshot.enemy, stats: { ...snapshot.enemy.stats } };
  const events = [...snapshot.events];
  let passiveStates = snapshot.passiveStates.map((state) => ({ ...state }));
  let remaining = deltaMs;
  let elapsedMs = snapshot.elapsedMs;
  let status: CombatStatus = 'running';
  let eventId = events.at(-1)?.id ?? 0;
  let playerAttackCount = snapshot.playerAttackCount;
  let playerHitCount = snapshot.playerHitCount;
  let enemyAttackCount = snapshot.enemyAttackCount;

  const addEvent = (event: Omit<CombatEvent, 'id'>) => { events.push({ ...event, id: ++eventId }); };
  const passiveMessage = (message: string | undefined, fallback: string) => (message ?? fallback).replaceAll('{monster}', names.enemy);
  const setPassiveState = (nextState: MonsterPassiveState) => {
    passiveStates = passiveStates.map((state) => state.passiveId === nextState.passiveId ? nextState : state);
  };
  const activateHealthPassives = () => {
    if (enemy.currentHp <= 0) return;
    for (const ability of snapshot.rules.enemyPassives) {
      if (ability.trigger.type !== 'health-below' || enemy.currentHp >= enemy.stats.maxHp * ability.trigger.ratio) continue;
      if (ability.effect.type === 'attack-interval-multiplier') {
        const state = passiveStates.find((entry) => entry.passiveId === ability.id);
        if (state?.passiveId !== 'frenzy' || state.active) continue;
        const oldInterval = enemy.stats.attackIntervalMs;
        const relativeProgress = oldInterval > 0 ? enemy.attackProgressMs / oldInterval : 0;
        enemy.stats.attackIntervalMs = Math.max(1, Math.round(oldInterval * ability.effect.multiplier));
        enemy.attackProgressMs = relativeProgress * enemy.stats.attackIntervalMs;
        setPassiveState({ passiveId: 'frenzy', active: true });
        addEvent({ type: 'passive', passiveId: ability.id, passiveAction: 'activated', targetId: enemy.id, message: passiveMessage(ability.messages.activated, `${ability.name} activated!`) });
      } else if (ability.effect.type === 'attack-bonus') {
        const state = passiveStates.find((entry) => entry.passiveId === ability.id);
        if (state?.passiveId !== 'enrage' || state.active) continue;
        enemy.stats.attack += ability.effect.amount;
        setPassiveState({ passiveId: 'enrage', active: true });
        addEvent({ type: 'passive', passiveId: ability.id, passiveAction: 'activated', targetId: enemy.id, message: passiveMessage(ability.messages.activated, `${ability.name} activated!`) });
      }
    }
  };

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

    if (playerDue) {
      const bonus = playerAttackCount === 0 ? snapshot.rules.openingStrikeDamage : 0;
      const attack = player.stats.attack + (snapshot.rules.isBoss ? snapshot.rules.bossAttackBonus : 0);
      let damage = calculateDamage(attack, enemy.stats.defense) + bonus;
      const boneAbility = snapshot.rules.enemyPassives.find((ability) => ability.effect.type === 'first-hit-damage-reduction');
      if (boneAbility?.effect.type === 'first-hit-damage-reduction') {
        const boneState = passiveStates.find((state) => state.passiveId === boneAbility.id);
        if (boneState?.passiveId === 'bone-armor' && !boneState.consumed) {
          const reduced = Math.min(boneAbility.effect.amount, Math.max(0, damage - 1));
          damage = Math.max(1, damage - reduced);
          setPassiveState({ passiveId: 'bone-armor', consumed: true, lastDamageReduction: reduced });
          addEvent({ type: 'passive', passiveId: boneAbility.id, passiveAction: 'consumed', targetId: enemy.id, damage: reduced, message: passiveMessage(boneAbility.messages.consumed, `${boneAbility.name} absorbs {damage} damage.`).replace('{damage}', String(reduced)) });
        }
      }
      enemy.currentHp = Math.max(0, enemy.currentHp - damage);
      player.attackProgressMs = 0;
      playerAttackCount += 1;
      addEvent({ type: 'attack', attackerId: player.id, targetId: enemy.id, damage, message: `${names.player} deals ${damage} damage to ${names.enemy}.` });
      if (enemy.currentHp === 0) {
        status = 'victory';
        addEvent({ type: 'victory', message: `${names.player} wins!` });
      } else activateHealthPassives();
    }

    const enemyDue = enemy.attackProgressMs >= enemy.stats.attackIntervalMs;
    if (status === 'running' && enemyDue) {
      const nextAttackCount = enemyAttackCount + 1;
      const heavyAbility = snapshot.rules.enemyPassives.find((ability) => ability.effect.type === 'attack-multiplier');
      const heavyStrike = heavyAbility?.effect.type === 'attack-multiplier' && heavyAbility.trigger.type === 'every-nth-attack' && nextAttackCount % heavyAbility.trigger.count === 0;
      if (heavyStrike && heavyAbility) addEvent({ type: 'passive', passiveId: heavyAbility.id, passiveAction: 'attack', attackerId: enemy.id, targetId: player.id, message: passiveMessage(heavyAbility.messages.attack, `${heavyAbility.name}!`) });
      const effectiveAttack = heavyStrike && heavyAbility?.effect.type === 'attack-multiplier' ? Math.floor(enemy.stats.attack * heavyAbility.effect.multiplier) : enemy.stats.attack;
      const baseDamage = calculateDamage(effectiveAttack, player.stats.defense);
      const damage = applyDamageReductions(baseDamage, playerHitCount === 0 ? snapshot.rules.firstHitReduction : 0, snapshot.rules.isBoss ? snapshot.rules.bossDamageReduction : 0, snapshot.rules.isBoss ? 0 : snapshot.rules.regularDamageReduction);
      player.currentHp = Math.max(0, player.currentHp - damage);
      enemy.attackProgressMs = 0;
      playerHitCount += 1;
      enemyAttackCount = nextAttackCount;
      if (heavyAbility?.effect.type === 'attack-multiplier' && heavyAbility.trigger.type === 'every-nth-attack') {
        const heavyState = passiveStates.find((state) => state.passiveId === heavyAbility.id);
        if (heavyState?.passiveId === 'heavy-strike') setPassiveState({ passiveId: 'heavy-strike', attacksInCycle: enemyAttackCount % heavyAbility.trigger.count });
      }
      addEvent({ type: 'attack', attackerId: enemy.id, targetId: player.id, damage, heavyStrike, message: `${names.enemy} deals ${damage} damage to ${names.player}.` });
      if (player.currentHp === 0) {
        status = 'defeat';
        addEvent({ type: 'defeat', message: `${names.player} is defeated.` });
      }
    }
    if (untilAttack === 0 && !playerDue && !enemyDue) break;
  }
  return { status, player, enemy, elapsedMs, events: events.slice(-10), rules: snapshot.rules, playerAttackCount, playerHitCount, enemyAttackCount, passiveStates };
}

export function getAttackProgress(combatant: CombatantState): number { return Math.min(1, combatant.attackProgressMs / combatant.stats.attackIntervalMs); }
export function getAttackRemainingMs(combatant: CombatantState): number { return Math.max(0, combatant.stats.attackIntervalMs - combatant.attackProgressMs); }
