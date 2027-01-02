import { create } from 'zustand';
import type { CombatSpeed, CombatantState } from '../game/models/combat';
import { advanceCombat, createCombatant, EMPTY_COMBAT_RULES, type CombatRules, type CombatSnapshot } from '../game/systems/combat/engine';
import { createMonsterPassiveStates } from '../game/systems/combat/passives';
interface CombatStore extends CombatSnapshot {
  combatLogEvents: import('../game/models/combat').CombatEvent[]; combatLogTruncated: boolean;
  combatSpeed: CombatSpeed; allowedSpeeds: CombatSpeed[]; lastFrameTime: number | null; realElapsedMs: number;
  startCombat: (player: CombatantState, enemy: CombatantState, playerName: string, enemyName: string, rules?: Partial<CombatRules>, speed?: CombatSpeed, allowedSpeeds?: CombatSpeed[]) => void;
  tickAt: (timestamp: number) => void; reset: () => void; setPaused: (paused: boolean, timestamp?: number) => void;
  setAllowedSpeeds: (speeds: CombatSpeed[]) => void; selectSpeed: (speed: CombatSpeed, timestamp?: number) => boolean;
  names: { player: string; enemy: string }; paused: boolean;
}
const empty: CombatSnapshot = { status: 'idle', player: createCombatant('player', { maxHp: 1, attack: 0, defense: 0, attackIntervalMs: 1 }), enemy: createCombatant('enemy', { maxHp: 1, attack: 0, defense: 0, attackIntervalMs: 1 }), elapsedMs: 0, events: [], newEvents: [], rules: EMPTY_COMBAT_RULES, playerAttackCount: 0, playerHitCount: 0, enemyAttackCount: 0, passiveStates: [] };
export const useCombatStore = create<CombatStore>((set, get) => {
  const advanceTo = (timestamp: number) => {
    const state = get();
    const previous = state.lastFrameTime;
    if (previous === null) { set({ lastFrameTime: timestamp }); return; }
    const realDelta = Math.max(0, timestamp - previous);
    if (state.status === 'running' && !state.paused && realDelta > 0) {
      const next = advanceCombat(state, realDelta * state.combatSpeed, state.names);
      const combined = next.newEvents.length > 0 ? [...state.combatLogEvents, ...next.newEvents] : state.combatLogEvents;
      const truncated = state.combatLogTruncated || combined.length > 2000;
      set({ ...next, combatLogEvents: combined.slice(-2000), combatLogTruncated: truncated, realElapsedMs: state.realElapsedMs + realDelta, lastFrameTime: timestamp });
    } else set({ lastFrameTime: timestamp });
  };
  return {
    ...empty, combatLogEvents: [], combatLogTruncated: false, combatSpeed: 1, allowedSpeeds: [1], lastFrameTime: null, realElapsedMs: 0,
    names: { player: 'Explorer', enemy: 'Monster' }, paused: false,
    startCombat: (player, enemy, playerName, enemyName, rules = {}, speed = 1, allowedSpeeds = [1]) => {
      if (get().status === 'running') return;
      const mergedRules = { ...EMPTY_COMBAT_RULES, ...rules };
      const adjustedEnemy = createCombatant(enemy.id, { ...enemy.stats, attackIntervalMs: Math.max(1, Math.round(enemy.stats.attackIntervalMs * (1 + mergedRules.enemyAttackIntervalIncrease))) }, enemy.currentHp);
      const normalizedSpeeds: CombatSpeed[] = allowedSpeeds.includes(1) ? allowedSpeeds : [1, ...allowedSpeeds];
      const initialSpeed = normalizedSpeeds.includes(speed) ? speed : 1;
      set({ status: 'running', player: createCombatant(player.id, player.stats, player.currentHp), enemy: adjustedEnemy, elapsedMs: 0, realElapsedMs: 0, events: [], newEvents: [], combatLogEvents: [], combatLogTruncated: false, names: { player: playerName, enemy: enemyName }, paused: false, rules: mergedRules, playerAttackCount: 0, playerHitCount: 0, enemyAttackCount: 0, passiveStates: createMonsterPassiveStates(mergedRules.enemyPassives), combatSpeed: initialSpeed, allowedSpeeds: normalizedSpeeds, lastFrameTime: null });
    },
    tickAt: (timestamp) => advanceTo(timestamp),
    setPaused: (paused, timestamp = performance.now()) => { advanceTo(timestamp); set({ paused, lastFrameTime: timestamp }); },
    setAllowedSpeeds: (speeds) => { const allowedSpeeds: CombatSpeed[] = speeds.includes(1) ? [...speeds] : [1, ...speeds]; const current = get().combatSpeed; set({ allowedSpeeds, combatSpeed: allowedSpeeds.includes(current) ? current : 1 }); },
    selectSpeed: (speed, timestamp = performance.now()) => {
      if (!get().allowedSpeeds.includes(speed)) return false;
      advanceTo(timestamp);
      set({ combatSpeed: speed });
      return true;
    },
    reset: () => set({ ...empty, combatLogEvents: [], combatLogTruncated: false, combatSpeed: get().combatSpeed, allowedSpeeds: get().allowedSpeeds, lastFrameTime: null, realElapsedMs: 0, paused: false, events: [] }),
  };
});
