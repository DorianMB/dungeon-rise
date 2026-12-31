import type { TalentDefinition, TalentEffect, TalentBranch } from '../game/models/player';

const ROMAN_RANKS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'] as const;
const rankCost = (rank: number, firstTierEnd: number, secondTierEnd: number): number => rank <= firstTierEnd ? 1 : rank <= secondTierEnd ? 2 : 3;

const statRanks = (branch: TalentBranch, base: string, count: number, stat: 'attack' | 'defense' | 'maxHp', amount: number): TalentDefinition[] =>
  Array.from({ length: count }, (_, index) => {
    const rank = index + 1;
    const id = `${base.toLowerCase()}-${rank}`;
    const previous = rank > 1 ? `${base.toLowerCase()}-${rank - 1}` : undefined;
    return {
      id,
      name: `${base} ${ROMAN_RANKS[index]}`,
      branch,
      path: 'stats',
      rank,
      cost: rankCost(rank, 10, 15),
      prerequisites: previous ? [previous] : [],
      description: `Permanently increases ${stat === 'maxHp' ? 'maximum HP' : stat === 'attack' ? 'Attack' : 'Defense'} by ${amount}.`,
      effect: { type: 'stat', stat, amount },
    };
  });

interface SpecialEntry { id?: string; name: string; effect: TalentEffect; description: string; cost?: number; }
const special = (branch: TalentBranch, rootId: string, entries: SpecialEntry[]): TalentDefinition[] => {
  let previous = rootId;
  return entries.map((entry, index) => {
    const id = entry.id ?? entry.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const talent: TalentDefinition = {
      id,
      name: entry.name,
      branch,
      path: 'special',
      rank: index + 1,
      cost: entry.cost ?? 1,
      prerequisites: [previous],
      description: entry.description,
      effect: entry.effect,
    };
    previous = id;
    return talent;
  });
};

const offenseStats = statRanks('offense', 'Strength', 20, 'attack', 1);
const protectionStats = statRanks('protection', 'Defense', 20, 'defense', 1);
const vitalityStats = statRanks('vitality', 'Constitution', 20, 'maxHp', 5);
const explorationMain: TalentDefinition[] = [];
let explorationPrevious: string | undefined;
for (let index = 0; index < 15; index += 1) {
  for (const [name, effect] of [
    [`Prosperity ${ROMAN_RANKS[index]}`, { type: 'gold-reward-increase', amount: 0.01 }],
    [`Wisdom ${ROMAN_RANKS[index]}`, { type: 'xp-reward-increase', amount: 0.01 }],
  ] as Array<[string, TalentEffect]>) {
    const id = name.toLowerCase().replace(/ /g, '-');
    const rank = index + 1;
    explorationMain.push({
      id,
      name,
      branch: 'exploration',
      path: 'stats',
      rank: explorationMain.length + 1,
      cost: rankCost(rank, 5, 10),
      prerequisites: explorationPrevious ? [explorationPrevious] : [],
      description: effect.type === 'gold-reward-increase' ? '+1% Monster Gold per rank.' : '+1% Monster XP per rank.',
      effect,
    });
    explorationPrevious = id;
  }
}

export const TALENTS: readonly TalentDefinition[] = [
  ...offenseStats,
  ...special('offense', 'strength-1', [
    { name: 'Quick Strikes', description: 'Reduces your base attack interval by 10%.', effect: { type: 'attack-interval-reduction', amount: 0.1 } },
    { name: 'Boss Hunter', description: 'Gain 3 Attack during final boss fights.', effect: { type: 'boss-attack', amount: 3 } },
    { name: 'Opening Strike', description: 'Your first attack in each combat deals 3 additional damage.', effect: { type: 'opening-strike', amount: 3 } },
    { name: 'Quick Strikes II', description: 'Reduces your base attack interval by an additional 10%.', effect: { type: 'attack-interval-reduction', amount: 0.1 } },
    { id: 'keen-edge', name: 'Keen Edge', cost: 2, description: 'Permanently increases your Attack by 4.', effect: { type: 'stat', stat: 'attack', amount: 4 } },
    { id: 'boss-hunter-2', name: 'Boss Hunter II', cost: 2, description: 'Gain 5 additional Attack during final boss fights.', effect: { type: 'boss-attack', amount: 5 } },
    { id: 'quick-strikes-3', name: 'Quick Strikes III', cost: 3, description: 'Reduces your base attack interval by an additional 5%.', effect: { type: 'attack-interval-reduction', amount: 0.05 } },
  ]),
  ...protectionStats,
  ...special('protection', 'defense-1', [
    { name: 'Brace', description: 'Reduce the first incoming hit in each combat by 2.', effect: { type: 'first-hit-reduction', amount: 2 } },
    { name: 'Boss Ward', description: 'Reduce damage received from final bosses by 2.', effect: { type: 'boss-damage-reduction', amount: 2 } },
    { name: 'Intimidation', description: 'Increase every enemy base attack interval by 10%.', effect: { type: 'enemy-interval-increase', amount: 0.1 } },
    { name: 'Veteran Guard', description: 'Reduce damage from ordinary monsters and minibosses by 1.', effect: { type: 'regular-damage-reduction', amount: 1 } },
    { id: 'iron-guard', name: 'Iron Guard', cost: 2, description: 'Permanently increases your Defense by 4.', effect: { type: 'stat', stat: 'defense', amount: 4 } },
    { id: 'boss-ward-2', name: 'Boss Ward II', cost: 2, description: 'Reduce damage received from final bosses by an additional 3.', effect: { type: 'boss-damage-reduction', amount: 3 } },
    { id: 'intimidation-2', name: 'Intimidation II', cost: 3, description: 'Increase every enemy base attack interval by an additional 5%.', effect: { type: 'enemy-interval-increase', amount: 0.05 } },
  ]),
  ...vitalityStats,
  ...special('vitality', 'constitution-1', [
    { name: 'Potion Mastery', description: 'Health Potions restore 5 additional HP.', effect: { type: 'potion-healing', amount: 5 } },
    { name: 'Second Wind', description: 'Restore 3 HP after each victory against an ordinary monster or miniboss.', effect: { type: 'victory-healing', amount: 3 } },
    { name: 'Resting Place', description: 'Restore 5 HP when entering a treasure room.', effect: { type: 'treasure-healing', amount: 5 } },
    { name: 'Herbalist', description: 'Health Potions cost 20% less to purchase.', effect: { type: 'potion-price-reduction', amount: 0.2 } },
    { id: 'greater-potion-mastery', name: 'Greater Potion Mastery', cost: 2, description: 'Health Potions restore 10 additional HP.', effect: { type: 'potion-healing', amount: 10 } },
    { id: 'second-wind-2', name: 'Second Wind II', cost: 2, description: 'Restore 5 additional HP after each victory against an ordinary monster or miniboss.', effect: { type: 'victory-healing', amount: 5 } },
    { id: 'endurance', name: 'Endurance', cost: 3, description: 'Permanently increases maximum HP by 20.', effect: { type: 'stat', stat: 'maxHp', amount: 20 } },
  ]),
  ...explorationMain,
  ...special('exploration', 'prosperity-i', [
    { name: 'Swift Expeditions I', description: 'Unlocks x1.5 combat speed.', effect: { type: 'combat-speed-unlock', speed: 1.5 } },
    { name: 'Appraiser', description: 'Increase loot item sale value by 10%.', effect: { type: 'loot-sale-increase', amount: 0.1 } },
    { name: 'Treasure Hunter', description: 'Find 1 guaranteed Ancient Coin in every treasure room.', effect: { type: 'treasure-item', itemId: 'ancient-coin', quantity: 1 } },
    { name: 'Swift Expeditions II', description: 'Unlocks x2 combat speed.', effect: { type: 'combat-speed-unlock', speed: 2 } },
    { name: 'Scavenger', description: 'Increase bonus loot chances by 10 percentage points, up to 100%.', effect: { type: 'loot-chance-increase', amount: 0.1 } },
    { name: 'Gold Hunter', description: 'Increase monster Gold rewards by 20%.', effect: { type: 'gold-reward-increase', amount: 0.2 } },
    { id: 'gold-hunter-2', name: 'Gold Hunter II', cost: 2, description: 'Increase monster Gold rewards by an additional 15 percentage points.', effect: { type: 'gold-reward-increase', amount: 0.15 } },
    { id: 'wisdom-mastery', name: 'Wisdom Mastery', cost: 2, description: 'Increase monster XP rewards by 10 percentage points.', effect: { type: 'xp-reward-increase', amount: 0.1 } },
    { id: 'scavenger-2', name: 'Scavenger II', cost: 3, description: 'Increase bonus loot chances by an additional 10 percentage points, up to 100%.', effect: { type: 'loot-chance-increase', amount: 0.1 } },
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
export const TALENT_TOTAL_COST = TALENTS.reduce((total, talent) => total + talent.cost, 0);
