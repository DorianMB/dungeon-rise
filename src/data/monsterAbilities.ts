import type { MonsterPassiveDefinition, MonsterPassiveId } from '../game/models/monster';

export const MONSTER_PASSIVE_ABILITIES: Readonly<Record<MonsterPassiveId, MonsterPassiveDefinition>> = {
  frenzy: {
    id: 'frenzy', name: 'Frenzy', description: 'Reduces attack interval by 20% when health falls below 50%.',
    trigger: { type: 'health-below', ratio: 0.5 }, effect: { type: 'attack-interval-multiplier', multiplier: 0.8 },
    display: { icon: 'Zap', color: '#E5AA6B' }, messages: { activated: '{monster} enters a frenzy!' },
  },
  'bone-armor': {
    id: 'bone-armor', name: 'Bone Armor', description: 'Reduces damage from the first incoming attack by 2.',
    trigger: { type: 'first-incoming-attack' }, effect: { type: 'first-hit-damage-reduction', amount: 2 },
    display: { icon: 'Shield', color: '#5A9CE8' }, messages: { consumed: "{monster}'s Bone Armor absorbs {damage} damage." },
  },
  'heavy-strike': {
    id: 'heavy-strike', name: 'Heavy Strike', description: 'Every third attack gains 50% Attack.',
    trigger: { type: 'every-nth-attack', count: 3 }, effect: { type: 'attack-multiplier', multiplier: 1.5 },
    display: { icon: 'Hammer', color: '#D4AF65' }, messages: { attack: '{monster} uses Heavy Strike!' },
  },
  enrage: {
    id: 'enrage', name: 'Enrage', description: 'Gains +3 Attack when health falls below 50%.',
    trigger: { type: 'health-below', ratio: 0.5 }, effect: { type: 'attack-bonus', amount: 3 },
    display: { icon: 'Flame', color: '#DC5B5B' }, messages: { activated: '{monster} becomes enraged!' },
  },
};
