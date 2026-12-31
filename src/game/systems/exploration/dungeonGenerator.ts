import type { DungeonDefinition, RoomDefinition } from '../../models/dungeon';

export function generateRooms(dungeon: DungeonDefinition, random: () => number = Math.random): RoomDefinition[] {
  if (dungeon.roomCount < 1 || dungeon.roomCount > 10 || dungeon.roomEncounters.length !== dungeon.roomCount) {
    throw new Error('Dungeon must define between 1 and 10 room encounter tables.');
  }
  const rooms = dungeon.roomEncounters.map((options, index) => {
    const totalChance = options.reduce((total, option) => total + option.chance, 0);
    if (Math.abs(totalChance - 1) > 0.000001) throw new Error(`Room ${index + 1} encounter chances must total 1.`);
    const roll = random();
    let cumulative = 0;
    const selected = options.find((option) => { cumulative += option.chance; return roll < cumulative; });
    if (!selected) throw new Error(`Room ${index + 1} encounter chances must total 1.`);
    return { index, type: selected.type, ...(selected.monsterId ? { monsterId: selected.monsterId } : {}) };
  });
  if (rooms.some((room, index) => index < rooms.length - 1 && room.type === 'boss') || rooms[rooms.length - 1].type !== 'boss') {
    throw new Error('The final room must be the dungeon boss, with no boss rooms before it.');
  }
  const minibossRooms = rooms.filter((room) => room.type === 'miniboss');
  if (dungeon.minibossRoomIndex !== undefined && (minibossRooms.length !== 1 || minibossRooms[0].index !== dungeon.minibossRoomIndex)) {
    throw new Error('The dungeon must generate its guaranteed miniboss in the configured room.');
  }
  if (dungeon.minibossRoomIndex === undefined && minibossRooms.length > 0) throw new Error('A miniboss room requires a configured dungeon position.');
  return rooms;
}
