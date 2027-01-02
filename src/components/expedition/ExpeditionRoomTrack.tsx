import { useLayoutEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { CheckCircle2, CircleHelp, Crown, Gem, Swords } from 'lucide-react';
import type { ExpeditionState, RoomDefinition } from '../../game/models/dungeon';
import { MONSTERS } from '../../data/monsters';
import { getRoomMonster } from '../../game/models/dungeon';
import { Tooltip } from '../ui/Tooltip';
import { useReduceAnimationsPreference } from '../../utils/appearancePreferences';

function roomIdentity(room: RoomDefinition): { label: string; type: string; icon: typeof Swords; tone: string } {
  if (room.type === 'treasure') return { label: 'Treasure Room', type: 'Treasure', icon: Gem, tone: 'treasure' };
  if (room.type === 'boss') return { label: getRoomMonster(room, MONSTERS)?.name ?? 'Boss', type: 'Boss', icon: Crown, tone: 'boss' };
  if (room.type === 'miniboss') return { label: getRoomMonster(room, MONSTERS)?.name ?? 'Miniboss', type: 'Miniboss', icon: Swords, tone: 'miniboss' };
  return { label: getRoomMonster(room, MONSTERS)?.name ?? 'Encounter', type: 'Combat', icon: Swords, tone: 'combat' };
}

export function ExpeditionRoomTrack({ expedition }: { expedition: ExpeditionState }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduceAnimations = useReduceAnimationsPreference();
  const lastClearedIndex = expedition.completedRooms - 1;
  const revealedNextIndex = expedition.phase === 'decision' ? expedition.completedRooms : -1;
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container || container.scrollWidth <= container.clientWidth) return;
    const target = container.querySelector<HTMLElement>('.expedition-room-step.is-current, .expedition-room-step.is-next, .expedition-room-step.is-cleared:last-child');
    if (!target) return;
    const targetRect = target.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const left = Math.max(0, container.scrollLeft + targetRect.left - containerRect.left - (container.clientWidth - targetRect.width) / 2);
    container.scrollTo({ left, behavior: reduceAnimations || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [expedition.id, expedition.currentRoomIndex, expedition.phase, reduceAnimations]);
  return <section className="expedition-room-track" aria-label="Expedition room progress">
    <div className="expedition-room-track-scroll" ref={scrollRef}><ol style={{ '--room-count': expedition.rooms.length } as CSSProperties}>{expedition.rooms.map((room, index) => {
      const cleared = index <= lastClearedIndex;
      const current = !cleared && index === expedition.currentRoomIndex && expedition.phase !== 'decision' && expedition.phase !== 'result';
      const revealedNext = index === revealedNextIndex;
      const known = cleared || current || revealedNext;
      const identity = known ? roomIdentity(room) : null;
      const Icon = cleared ? CheckCircle2 : identity?.icon ?? CircleHelp;
      const state = cleared ? 'Cleared' : current ? 'Current' : revealedNext ? 'Next' : 'Unknown';
      const label = known && identity ? `Room ${index + 1} · ${identity.label} · ${state}` : `Room ${index + 1} · Unknown encounter`;
      const tooltip = <div className="room-track-tooltip"><strong>Room {index + 1}</strong><span>{known && identity ? `${identity.type} · ${identity.label}` : 'Unknown encounter'}</span><small>{state}</small></div>;
      return <li key={room.index} className={`expedition-room-step ${cleared ? 'is-cleared' : current ? 'is-current' : revealedNext ? `is-next next-${identity?.tone ?? 'combat'}` : 'is-unknown'}`}>
        <Tooltip content={tooltip} label={label} className="expedition-room-tooltip"><span className="expedition-room-step-icon"><Icon size={16} aria-hidden="true" /></span><strong>{index + 1}</strong><span className="sr-only">{label}</span></Tooltip>
      </li>;
    })}</ol></div>
  </section>;
}
