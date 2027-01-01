import { useState } from 'react';
import { ChevronDown, ChevronUp, ScrollText } from 'lucide-react';
import type { CombatEvent } from '../../game/models/combat';

export function CombatLog({ events, enemyId }: { events: readonly CombatEvent[]; enemyId: string }) {
  const [open, setOpen] = useState(true);
  return <section className={`combat-log-panel ${open ? 'is-open' : ''}`}>
    <button type="button" className="combat-log-trigger" aria-expanded={open} onClick={() => setOpen((value) => !value)}><span><ScrollText size={18} />Combat Log</span>{open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button>
    {open && <div className="combat-log-scroll" aria-label="Recent combat events">{events.length === 0 ? <p className="combat-log-empty">Combat events will appear here.</p> : <ol>{events.map((event) => <li key={event.id} className={`combat-log-event log-${event.type} ${event.attackerId === enemyId ? 'log-enemy' : ''}`}>{event.message}</li>)}</ol>}</div>}
  </section>;
}
