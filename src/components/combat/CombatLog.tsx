import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, ScrollText } from 'lucide-react';
import type { CombatEvent } from '../../game/models/combat';

export function CombatLog({ events, enemyId, title = 'Combat Log', subtitle, truncated = false }: { events: readonly CombatEvent[]; enemyId: string; title?: string; subtitle?: string; truncated?: boolean }) {
  const [open, setOpen] = useState(false);
  const [followLatest, setFollowLatest] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = scrollRef.current;
    if (!node || !open || !followLatest) return;
    node.scrollTop = node.scrollHeight;
  }, [events.length, open, followLatest]);
  const visibleEvents = open ? events : events.slice(-3);
  return <section className={`combat-log-panel ${open ? 'is-open' : ''}`}>
    <button type="button" className="combat-log-trigger" aria-expanded={open} onClick={() => { setOpen((value) => !value); setFollowLatest(true); }}><span className="combat-log-heading"><ScrollText size={18} /><span className="combat-log-title">{title}{subtitle && <small> · {subtitle}</small>}</span><small className="combat-log-count">{events.length} {events.length === 1 ? 'event' : 'events'}</small></span>{open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button>
    <div ref={scrollRef} className={`combat-log-scroll ${open ? '' : 'is-compact'}`} aria-label={open ? 'Combat event history' : 'Latest combat events'} onScroll={(event) => { const node = event.currentTarget; setFollowLatest(node.scrollHeight - node.scrollTop - node.clientHeight < 40); }}>
      {visibleEvents.length === 0 ? <p className="combat-log-empty">Combat events will appear here.</p> : <ol>{visibleEvents.map((event) => <li key={event.id} className={`combat-log-event log-${event.type} ${event.attackerId === enemyId ? 'log-enemy' : ''}`}>{event.message}</li>)}</ol>}
      {truncated && <p className="combat-log-truncated">Earlier events omitted (maximum 2,000 entries).</p>}
    </div>
  </section>;
}
