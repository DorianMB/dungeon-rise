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
  regeneration: {
    id: 'regeneration', name: 'Regeneration', description: 'After each of its first three nonlethal attacks, restores 3% of maximum HP.',
    trigger: { type: 'every-first-n-attacks', count: 3 }, effect: { type: 'heal-max-hp-percent', percent: 3 },
    display: { icon: 'HeartPulse', color: '#4DAE7B' }, messages: { healed: '{monster} regenerates {heal} HP.' },
  },
  'poison-strike': {
    id: 'poison-strike', name: 'Poison Strike', description: 'Every third attack adds direct damage equal to 10% of base Attack, ignoring Defense.',
    trigger: { type: 'every-nth-attack', count: 3 }, effect: { type: 'bonus-base-attack-percent', percent: 10 },
    display: { icon: 'Droplet', color: '#70C690' }, messages: { attack: '{monster} unleashes Poison Strike for {damage} extra damage!' },
  },
  fortification: {
    id: 'fortification', name: 'Fortification', description: 'After surviving the third hit, gains Defense equal to 10% of base Defense.',
    trigger: { type: 'after-nth-player-hit', count: 3 }, effect: { type: 'defense-base-percent', percent: 10 },
    display: { icon: 'ShieldPlus', color: '#83ADDB' }, messages: { activated: '{monster} fortifies itself: +{defense} Defense.' },
  },
  'last-stand': {
    id: 'last-stand', name: 'Last Stand', description: 'Below 50% HP, gains Defense equal to 15% of base Defense.',
    trigger: { type: 'health-below', ratio: 0.5 }, effect: { type: 'defense-base-percent', percent: 15 },
    display: { icon: 'ShieldAlert', color: '#D4B46A' }, messages: { activated: '{monster} makes a Last Stand: +{defense} Defense.' },
  },
  'crushing-blow': {
    id: 'crushing-blow', name: 'Crushing Blow', description: 'Every third attack ignores 20% of the player’s effective Defense.',
    trigger: { type: 'every-nth-attack', count: 3 }, effect: { type: 'ignore-player-defense-percent', percent: 20 },
    display: { icon: 'Hammer', color: '#DC7474' }, messages: { attack: '{monster} uses Crushing Blow, ignoring {defense} Defense!' },
  },
  'life-drain': {
    id: 'life-drain', name: 'Life Drain', description: 'After up to three nonlethal attacks, restores 20% of damage dealt as HP.',
    trigger: { type: 'after-nonlethal-attack', maxActivations: 3 }, effect: { type: 'heal-damage-percent', percent: 20 },
    display: { icon: 'HeartPulse', color: '#B399ED' }, messages: { healed: '{monster} drains life and restores {heal} HP.' },
  },
};
