import { DoorOpen, Swords } from 'lucide-react';

export function ExpeditionActionBar({ disabled, onReturn, onContinue }: { disabled: boolean; onReturn: () => void; onContinue: () => void }) {
  return <aside className="expedition-action-bar"><div className="expedition-action-bar-inner"><p>Retreat to secure Gold and loot. Earned XP is retained.</p><div><button type="button" className="expedition-retreat-button" disabled={disabled} onClick={onReturn}><DoorOpen size={18} />Secure Loot &amp; Retreat</button><button type="button" className="expedition-continue-button" disabled={disabled} onClick={onContinue}><Swords size={18} />Continue Expedition</button></div></div></aside>;
}
