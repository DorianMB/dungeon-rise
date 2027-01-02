import { useLayoutEffect, useRef, useState } from 'react';
import { DoorOpen, Swords } from 'lucide-react';

export function ExpeditionActionBar({ disabled, onReturn, onContinue }: { disabled: boolean; onReturn: () => void; onContinue: () => void }) {
  const barRef = useRef<HTMLElement>(null);
  const [submitted, setSubmitted] = useState(false);
  useLayoutEffect(() => {
    const bar = barRef.current;
    const page = bar?.closest<HTMLElement>('.expedition-intermission');
    if (!bar || !page) return;
    const update = () => page.style.setProperty('--expedition-action-bar-height', `${bar.getBoundingClientRect().height}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => { observer.disconnect(); page.style.removeProperty('--expedition-action-bar-height'); };
  }, []);
  const lockAction = (action: () => void) => { if (disabled || submitted) return; setSubmitted(true); action(); };
  return <aside ref={barRef} className="expedition-action-bar"><div className="expedition-action-bar-inner"><p>Retreat to secure Gold and loot. Earned XP is retained.</p><div><button type="button" className="expedition-retreat-button" disabled={disabled || submitted} onClick={() => lockAction(onReturn)}><DoorOpen size={18} />Secure Loot &amp; Retreat</button><button type="button" className="expedition-continue-button" disabled={disabled || submitted} onClick={() => lockAction(onContinue)}><Swords size={18} />Continue Expedition</button></div></div></aside>;
}
