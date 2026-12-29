import { create } from 'zustand';
import type { CombatantState } from '../game/models/combat';
import { advanceCombat, createCombatant, type CombatSnapshot } from '../game/systems/combat/engine';

interface CombatStore extends CombatSnapshot {
  startCombat: (player: CombatantState, enemy: CombatantState, playerName: string, enemyName: string) => void;
  tick: (deltaMs: number) => void;
  reset: () => void;
  setPaused: (paused: boolean) => void;
  names: { player: string; enemy: string };
  paused: boolean;
}

const empty: CombatSnapshot = { status: 'idle', player: createCombatant('player', { maxHp: 1, attack: 0, defense: 0, attackIntervalMs: 1 }), enemy: createCombatant('enemy', { maxHp: 1, attack: 0, defense: 0, attackIntervalMs: 1 }), elapsedMs: 0, events: [] };

export const useCombatStore = create<CombatStore>((set, get) => ({
  ...empty,
  names: { player: 'Explorer', enemy: 'Monster' },
  paused: false,
  startCombat: (player, enemy, playerName, enemyName) => {
    if (get().status === 'running') return;
    set({ status: 'running', player: createCombatant(player.id, player.stats, player.currentHp), enemy: createCombatant(enemy.id, enemy.stats, enemy.currentHp), elapsedMs: 0, events: [], names: { player: playerName, enemy: enemyName }, paused: false });
  },
  tick: (deltaMs) => {
    const state = get();
    if (state.paused || state.status !== 'running') return;
    const next = advanceCombat(state, deltaMs, state.names);
    set(next);
  },
  reset: () => set({ ...empty, paused: false, events: [] }),
  setPaused: (paused) => set({ paused }),
}));
