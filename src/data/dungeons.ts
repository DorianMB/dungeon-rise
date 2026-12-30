import type { DungeonDefinition } from '../game/models/dungeon';
import { TREASURE_LOOT } from './monsters';

export const DUNGEONS: readonly DungeonDefinition[] = [
  {
    id: 'rat-nest', rank: 1, name: 'Rat Nest', description: 'A forgotten nest beneath the town, infested with giant rats.', difficulty: 'Beginner', roomCount: 2, unlockRequirements: [],
    roomEncounters: [
      [{ type: 'combat', monsterId: 'giant-rat', chance: 1 }],
      [{ type: 'boss', monsterId: 'rat-matriarch', chance: 1 }],
    ],
  },
  {
    id: 'forgotten-caverns', rank: 2, name: 'Forgotten Caverns', description: 'Ancient caverns occupied by goblins and restless dead.', difficulty: 'Intermediate', roomCount: 5, unlockRequirements: ['rat-nest'],
    roomEncounters: [
      [{ type: 'combat', monsterId: 'giant-rat', chance: 1 }],
      [{ type: 'combat', monsterId: 'goblin', chance: 0.75 }, { type: 'combat', monsterId: 'skeleton', chance: 0.10 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'skeleton', chance: 0.75 }, { type: 'combat', monsterId: 'hobgoblin', chance: 0.10 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'hobgoblin', chance: 0.70 }, { type: 'combat', monsterId: 'skeleton', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'boss', monsterId: 'goblin-chief', chance: 1 }],
    ],
  },
  {
    id: 'abandoned-mines', rank: 3, name: 'Abandoned Mines', description: 'Once a prosperous mining complex, its depths are now inhabited by twisted creatures and ancient stone guardians.', difficulty: 'Advanced', roomCount: 6, unlockRequirements: ['forgotten-caverns'],
    treasureReward: { guaranteed: [{ itemId: 'ancient-coin', quantity: 2 }], bonus: [{ itemId: 'crystal-shard', quantity: 1, chance: 0.3 }], goldReward: 30 },
    roomEncounters: [
      [{ type: 'combat', monsterId: 'cave-spider', chance: 1 }],
      [{ type: 'combat', monsterId: 'cave-spider', chance: 0.65 }, { type: 'combat', monsterId: 'miner-revenant', chance: 0.2 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'miner-revenant', chance: 0.7 }, { type: 'combat', monsterId: 'stone-guardian', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'stone-guardian', chance: 0.65 }, { type: 'combat', monsterId: 'miner-revenant', chance: 0.2 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'stone-guardian', chance: 0.8 }, { type: 'combat', monsterId: 'miner-revenant', chance: 0.1 }, { type: 'treasure', chance: 0.1 }],
      [{ type: 'boss', monsterId: 'deepstone-golem', chance: 1 }],
    ],
  },
  {
    id: 'sunken-crypt', rank: 4, name: 'Sunken Crypt', description: 'Beneath the ruins of an ancient sanctuary, restless spirits and cursed warriors protect a forgotten burial chamber.', difficulty: 'Expert', roomCount: 7, unlockRequirements: ['abandoned-mines'],
    treasureReward: { guaranteed: [{ itemId: 'engraved-rune', quantity: 1 }], bonus: [{ itemId: 'ectoplasm', quantity: 1, chance: 0.3 }], goldReward: 60 },
    roomEncounters: [
      [{ type: 'combat', monsterId: 'bone-knight', chance: 1 }],
      [{ type: 'combat', monsterId: 'bone-knight', chance: 0.6 }, { type: 'combat', monsterId: 'wraith', chance: 0.25 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'wraith', chance: 0.7 }, { type: 'combat', monsterId: 'bone-knight', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'crypt-sentinel', chance: 0.7 }, { type: 'combat', monsterId: 'wraith', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'crypt-sentinel', chance: 0.45 }, { type: 'combat', monsterId: 'wraith', chance: 0.4 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'crypt-sentinel', chance: 0.8 }, { type: 'combat', monsterId: 'wraith', chance: 0.1 }, { type: 'treasure', chance: 0.1 }],
      [{ type: 'boss', monsterId: 'crypt-warden', chance: 1 }],
    ],
  },
];

export function getTreasureReward(dungeonId: string) {
  return DUNGEONS.find((dungeon) => dungeon.id === dungeonId)?.treasureReward ?? TREASURE_LOOT;
}
