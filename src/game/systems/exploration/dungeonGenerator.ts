import type { DungeonDefinition, RoomDefinition } from '../../models/dungeon';

export function generateRooms(dungeon: DungeonDefinition, random: () => number = Math.random): RoomDefinition[] {
  if (dungeon.roomCount < 1 || dungeon.roomCount > 10 || dungeon.roomEncounters.length !== dungeon.roomCount) throw new Error('Dungeon must define between 1 and 10 room encounter tables.');
  return dungeon.roomEncounters.map((options, index) => {
    const roll = random();
    let cumulative = 0;
    const selected = options.find((option) => { cumulative += option.chance; return roll < cumulative; });
    if (!selected) throw new Error(`Room ${index + 1} encounter chances must total 1.`);
    return { index, type: selected.type, ...(selected.monsterId ? { monsterId: selected.monsterId } : {}) };
  });
}
