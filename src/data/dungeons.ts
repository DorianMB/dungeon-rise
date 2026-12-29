import type { DungeonDefinition } from '../game/models/dungeon';

export const DUNGEONS: readonly DungeonDefinition[] = [{
  id: 'forgotten-caverns', name: 'Forgotten Caverns', roomCount: 5,
  roomEncounters: [
    [{ type: 'combat', monsterId: 'giant-rat', chance: 1 }],
    [{ type: 'combat', monsterId: 'goblin', chance: 0.75 }, { type: 'combat', monsterId: 'skeleton', chance: 0.10 }, { type: 'treasure', chance: 0.15 }],
    [{ type: 'combat', monsterId: 'skeleton', chance: 0.75 }, { type: 'combat', monsterId: 'hobgoblin', chance: 0.10 }, { type: 'treasure', chance: 0.15 }],
    [{ type: 'combat', monsterId: 'hobgoblin', chance: 0.70 }, { type: 'combat', monsterId: 'skeleton', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
    [{ type: 'boss', monsterId: 'goblin-chief', chance: 1 }],
  ],
}];
