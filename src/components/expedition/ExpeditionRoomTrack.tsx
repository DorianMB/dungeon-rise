import { CheckCircle2, CircleHelp, Crown, Gem, Swords } from 'lucide-react';
import type { ExpeditionState, RoomDefinition } from '../../game/models/dungeon';
import { MONSTERS } from '../../data/monsters';
import { getRoomMonster } from '../../game/models/dungeon';

function roomIdentity(room: RoomDefinition): { label: string; type: string; icon: typeof Swords; tone: string } {
  if (room.type === 'treasure') return { label: 'Treasure Room', type: 'Treasure', icon: Gem, tone: 'treasure' };
  if (room.type === 'boss') return { label: getRoomMonster(room, MONSTERS)?.name ?? 'Boss', type: 'Boss', icon: Crown, tone: 'boss' };
  if (room.type === 'miniboss') return { label: getRoomMonster(room, MONSTERS)?.name ?? 'Miniboss', type: 'Miniboss', icon: Swords, tone: 'miniboss' };
  return { label: getRoomMonster(room, MONSTERS)?.name ?? 'Encounter', type: 'Combat', icon: Swords, tone: 'combat' };
}

export function ExpeditionRoomTrack({ expedition }: { expedition: ExpeditionState }) {
  const lastClearedIndex = expedition.completedRooms - 1;
  const revealedNextIndex = expedition.phase === 'decision' ? expedition.completedRooms : -1;
  return <section className="expedition-room-track" aria-label="Expedition room progress">
    <div className="expedition-room-track-scroll"><ol>{expedition.rooms.map((room, index) => {
      const cleared = index <= lastClearedIndex;
      const current = !cleared && index === expedition.currentRoomIndex && expedition.phase !== 'decision' && expedition.phase !== 'result';
      const revealedNext = index === revealedNextIndex;
      const known = cleared || current || revealedNext;
      const identity = known ? roomIdentity(room) : null;
      const Icon = cleared ? CheckCircle2 : identity?.icon ?? CircleHelp;
      const state = cleared ? 'Cleared' : current ? 'Current' : revealedNext ? 'Next' : 'Unknown';
      const label = known && identity ? `${identity.label} · ${state}` : `Room ${index + 1} · Unknown`;
      return <li key={room.index} title={known ? label : undefined} aria-label={label} className={`expedition-room-step ${cleared ? 'is-cleared' : current ? 'is-current' : revealedNext ? `is-next next-${identity?.tone ?? 'combat'}` : 'is-unknown'}`}>
        <span className="expedition-room-step-icon"><Icon size={17} aria-hidden="true" /></span><strong>Room {index + 1}</strong><span className="expedition-room-step-label">{known && identity ? identity.label : 'Unknown'}</span><small>{state}</small>
        {known && identity && <span className="sr-only">{identity.type} room</span>}
      </li>;
    })}</ol></div>
  </section>;
}
