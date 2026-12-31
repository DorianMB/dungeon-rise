import type { TalentDefinition, TalentEffect, TalentBranch } from '../game/models/player';

const statRanks = (branch: TalentBranch, base: string, count: number, stat: 'attack' | 'defense' | 'maxHp', amount: number): TalentDefinition[] =>
  Array.from({ length: count }, (_, index) => {
    const n = index + 1;
    const id = `${base.toLowerCase()}-${n}`;
    const previous = n > 1 ? `${base.toLowerCase()}-${n - 1}` : undefined;
    return { id, name: `${base} ${['I','II','III','IV','V','VI','VII','VIII','IX','X'][index]}`, branch, path: 'stats', rank: n, cost: 1, prerequisites: previous ? [previous] : [], description: `Permanently increases ${stat === 'maxHp' ? 'maximum HP' : stat === 'attack' ? 'Attack' : 'Defense'} by ${amount}.`, effect: { type: 'stat', stat, amount } };
  });
const special = (branch: TalentBranch, rootId: string, entries: Array<{ name: string; effect: TalentEffect; description: string }>): TalentDefinition[] => {
  let previous = rootId;
  return entries.map((entry, index) => {
    const id = entry.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const talent: TalentDefinition = { id, name: entry.name, branch, path: 'special', rank: index + 1, cost: 1, prerequisites: [previous], description: entry.description, effect: entry.effect };
    previous = id;
    return talent;
  });
};

const offenseStats = statRanks('offense', 'Strength', 10, 'attack', 1);
const protectionStats = statRanks('protection', 'Defense', 10, 'defense', 1);
const vitalityStats = statRanks('vitality', 'Constitution', 10, 'maxHp', 5);
const explorationMain: TalentDefinition[] = [];
let explorationPrevious: string | undefined;
for (let index = 0; index < 5; index += 1) {
  for (const [name, effect] of [
    [`Prosperity ${['I','II','III','IV','V'][index]}`, { type: 'gold-per-kill', amount: 1 }],
    [`Wisdom ${['I','II','III','IV','V'][index]}`, { type: 'xp-per-kill', amount: 1 }],
  ] as Array<[string, TalentEffect]>) {
    const id = name.toLowerCase().replace(/ /g, '-');
    explorationMain.push({ id, name, branch: 'exploration', path: 'stats', rank: explorationMain.length + 1, cost: 1, prerequisites: explorationPrevious ? [explorationPrevious] : [], description: effect.type === 'gold-per-kill' ? 'Gain 1 additional Gold for each monster defeated.' : 'Gain 1 additional XP for each monster defeated.', effect });
    explorationPrevious = id;
  }
}

export const TALENTS: readonly TalentDefinition[] = [
  ...offenseStats,
  ...special('offense', 'strength-1', [
    { name: 'Quick Strikes', description: 'Reduces your attack interval by 10%.', effect: { type: 'attack-interval-reduction', amount: 0.1 } },
    { name: 'Boss Hunter', description: 'Gain 3 Attack during boss fights.', effect: { type: 'boss-attack', amount: 3 } },
    { name: 'Opening Strike', description: 'Your first attack in each combat deals 3 additional damage.', effect: { type: 'opening-strike', amount: 3 } },
    { name: 'Quick Strikes II', description: 'Reduces your attack interval by an additional 10%.', effect: { type: 'attack-interval-reduction', amount: 0.1 } },
  ]),
  ...protectionStats,
  ...special('protection', 'defense-1', [
    { name: 'Brace', description: 'Reduce the first incoming hit in each combat by 2.', effect: { type: 'first-hit-reduction', amount: 2 } },
    { name: 'Boss Ward', description: 'Reduce damage received from bosses by 2.', effect: { type: 'boss-damage-reduction', amount: 2 } },
    { name: 'Intimidation', description: 'Increase every enemy attack interval by 10%.', effect: { type: 'enemy-interval-increase', amount: 0.1 } },
    { name: 'Veteran Guard', description: 'Reduce damage received from regular monsters by 1.', effect: { type: 'regular-damage-reduction', amount: 1 } },
  ]),
  ...vitalityStats,
  ...special('vitality', 'constitution-1', [
    { name: 'Potion Mastery', description: 'Health Potions restore 5 additional HP.', effect: { type: 'potion-healing', amount: 5 } },
    { name: 'Second Wind', description: 'Restore 3 HP after each victory against a regular monster.', effect: { type: 'victory-healing', amount: 3 } },
    { name: 'Resting Place', description: 'Restore 5 HP when entering a treasure room.', effect: { type: 'treasure-healing', amount: 5 } },
    { name: 'Herbalist', description: 'Health Potions cost 20% less to purchase.', effect: { type: 'potion-price-reduction', amount: 0.2 } },
  ]),
  ...explorationMain,
  ...special('exploration', 'prosperity-i', [
    { name: 'Swift Expeditions I', description: 'Unlocks x1.5 combat speed.', effect: { type: 'combat-speed-unlock', speed: 1.5 } },
    { name: 'Appraiser', description: 'Increase loot item sale value by 10%.', effect: { type: 'loot-sale-increase', amount: 0.1 } },
    { name: 'Treasure Hunter', description: 'Find 1 guaranteed Ancient Coin in every treasure room.', effect: { type: 'treasure-item', itemId: 'ancient-coin', quantity: 1 } },
    { name: 'Swift Expeditions II', description: 'Unlocks x2 combat speed.', effect: { type: 'combat-speed-unlock', speed: 2 } },
    { name: 'Scavenger', description: 'Increase bonus loot chances by 10 percentage points.', effect: { type: 'loot-chance-increase', amount: 0.1 } },
    { name: 'Gold Hunter', description: 'Increase monster Gold rewards by 20%.', effect: { type: 'gold-reward-increase', amount: 0.2 } },
  ]),
  { id: 'auto-advance', name: 'Auto Advance', branch: 'exploration', path: 'automation', rank: 1, cost: 1, prerequisites: ['swift-expeditions-ii'], description: 'Allows you to explicitly automate room transitions in personally completed dungeons.', effect: { type: 'automation-auto-advance' } },
  { id: 'safe-passage', name: 'Safe Passage', branch: 'exploration', path: 'automation', rank: 2, cost: 1, prerequisites: ['auto-advance'], description: 'Unlocks automatic low-health retreats and predicted-defeat protection.', effect: { type: 'automation-safe-passage' } },
  { id: 'field-medic', name: 'Field Medic', branch: 'exploration', path: 'automation', rank: 3, cost: 1, prerequisites: ['safe-passage'], description: 'Unlocks automatic use of health potions during automated expeditions.', effect: { type: 'automation-field-medic' } },
  { id: 'battle-preparation', name: 'Battle Preparation', branch: 'exploration', path: 'automation', rank: 4, cost: 1, prerequisites: ['field-medic'], description: 'Unlocks automatic attack and defense potion preparation.', effect: { type: 'automation-battle-preparation' } },
  { id: 'endless-expeditions', name: 'Endless Expeditions', branch: 'exploration', path: 'automation', rank: 5, cost: 1, prerequisites: ['battle-preparation'], description: 'Unlocks automatic repetition of personally completed expeditions.', effect: { type: 'automation-endless-expeditions' } },
  { id: 'loot-trader', name: 'Loot Trader', branch: 'exploration', path: 'automation', rank: 6, cost: 1, prerequisites: ['endless-expeditions'], description: 'Unlocks automatic sale of newly secured ordinary loot after expeditions.', effect: { type: 'automation-loot-trader' } },
  { id: 'stockkeeper', name: 'Stockkeeper', branch: 'exploration', path: 'automation', rank: 7, cost: 1, prerequisites: ['loot-trader'], description: 'Unlocks automatic potion restocking after expeditions.', effect: { type: 'automation-stockkeeper' } },
  { id: 'guild-steward', name: 'Guild Steward', branch: 'exploration', path: 'automation', rank: 8, cost: 1, prerequisites: ['stockkeeper'], description: 'Unlocks automatic collection of guild rewards after expeditions.', effect: { type: 'automation-guild-steward' } },
];

export const TALENT_COUNT = TALENTS.length;
