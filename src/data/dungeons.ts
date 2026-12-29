import type { DungeonDefinition } from '../game/models/dungeon';

export const DUNGEONS: readonly DungeonDefinition[] = [
  {
    id: 'rat-nest', name: 'Rat Nest', description: 'A forgotten nest beneath the town, infested with giant rats.', difficulty: 'Beginner', roomCount: 2, unlockRequirements: [],
    roomEncounters: [
      [{ type: 'combat', monsterId: 'giant-rat', chance: 1 }],
      [{ type: 'boss', monsterId: 'rat-matriarch', chance: 1 }],
    ],
  },
  {
    id: 'forgotten-caverns', name: 'Forgotten Caverns', description: 'Ancient caverns occupied by goblins and restless dead.', difficulty: 'Intermediate', roomCount: 5, unlockRequirements: ['rat-nest'],
    roomEncounters: [
      [{ type: 'combat', monsterId: 'giant-rat', chance: 1 }],
      [{ type: 'combat', monsterId: 'goblin', chance: 0.75 }, { type: 'combat', monsterId: 'skeleton', chance: 0.10 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'skeleton', chance: 0.75 }, { type: 'combat', monsterId: 'hobgoblin', chance: 0.10 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'hobgoblin', chance: 0.70 }, { type: 'combat', monsterId: 'skeleton', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'boss', monsterId: 'goblin-chief', chance: 1 }],
    ],
  },
];
