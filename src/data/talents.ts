import type { TalentDefinition } from '../game/models/player';

export const TALENTS: readonly TalentDefinition[] = [
  { id: 'strength-1', name: 'Strength I', branch: 'offense', rank: 1, cost: 1, prerequisites: [], bonus: { stat: 'attack', amount: 2 } },
  { id: 'strength-2', name: 'Strength II', branch: 'offense', rank: 2, cost: 1, prerequisites: ['strength-1'], bonus: { stat: 'attack', amount: 3 } },
  { id: 'vitality-1', name: 'Vitality I', branch: 'vitality', rank: 1, cost: 1, prerequisites: [], bonus: { stat: 'maxHp', amount: 10 } },
  { id: 'vitality-2', name: 'Vitality II', branch: 'vitality', rank: 2, cost: 1, prerequisites: ['vitality-1'], bonus: { stat: 'maxHp', amount: 20 } },
  { id: 'protection-1', name: 'Protection I', branch: 'protection', rank: 1, cost: 1, prerequisites: [], bonus: { stat: 'defense', amount: 1 } },
  { id: 'protection-2', name: 'Protection II', branch: 'protection', rank: 2, cost: 1, prerequisites: ['protection-1'], bonus: { stat: 'defense', amount: 2 } },
];
