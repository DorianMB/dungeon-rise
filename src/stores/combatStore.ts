import { create } from 'zustand';
import type { CombatantState } from '../game/models/combat';
import { advanceCombat, createCombatant, EMPTY_COMBAT_RULES, type CombatRules, type CombatSnapshot } from '../game/systems/combat/engine';
interface CombatStore extends CombatSnapshot {
  startCombat: (player: CombatantState, enemy: CombatantState, playerName: string, enemyName: string, rules?: Partial<CombatRules>) => void;
  tick: (deltaMs: number) => void; reset: () => void; setPaused: (paused: boolean) => void;
  names: { player: string; enemy: string }; paused: boolean;
}
const empty: CombatSnapshot = { status: 'idle', player: createCombatant('player', { maxHp: 1, attack: 0, defense: 0, attackIntervalMs: 1 }), enemy: createCombatant('enemy', { maxHp: 1, attack: 0, defense: 0, attackIntervalMs: 1 }), elapsedMs: 0, events: [], rules: EMPTY_COMBAT_RULES, playerAttackCount: 0, playerHitCount: 0 };
export const useCombatStore = create<CombatStore>((set, get) => ({
  ...empty, names: { player: 'Explorer', enemy: 'Monster' }, paused: false,
  startCombat: (player, enemy, playerName, enemyName, rules = {}) => {
    if (get().status === 'running') return;
    const mergedRules = { ...EMPTY_COMBAT_RULES, ...rules };
    const adjustedEnemy = createCombatant(enemy.id, { ...enemy.stats, attackIntervalMs: Math.max(1, Math.round(enemy.stats.attackIntervalMs * (1 + mergedRules.enemyAttackIntervalIncrease))) }, enemy.currentHp);
    set({ status: 'running', player: createCombatant(player.id, player.stats, player.currentHp), enemy: adjustedEnemy, elapsedMs: 0, events: [], names: { player: playerName, enemy: enemyName }, paused: false, rules: mergedRules, playerAttackCount: 0, playerHitCount: 0 });
  },
  tick: (deltaMs) => { const state = get(); if (state.paused || state.status !== 'running') return; set(advanceCombat(state, deltaMs, state.names)); },
  reset: () => set({ ...empty, paused: false, events: [] }), setPaused: (paused) => set({ paused }),
}));
