import { Check, Lock, Sparkles } from 'lucide-react';
import type { TalentDefinition } from '../../game/models/player';
import { TALENTS } from '../../data/talents';
import { getTalentIcon, talentStatus } from './talentTreeModel';

export function TalentNode({ talent, unlocked, availablePoints, accent, selected, compact = false, onSelect }: {
  talent: TalentDefinition;
  unlocked: readonly string[];
  availablePoints: number;
  accent: string;
  selected: boolean;
  compact?: boolean;
  onSelect: (talent: TalentDefinition) => void;
}) {
  const status = talentStatus(talent, unlocked, availablePoints);
  const Icon = status === 'purchased' ? Check : status === 'locked' ? Lock : getTalentIcon(talent);
  const statusLabel = status === 'purchased' ? 'Purchased' : status === 'locked' ? 'Locked' : status === 'not-enough-points' ? 'Not Enough Points' : 'Available';
  const prerequisites = talent.prerequisites.map((id) => TALENTS.find((entry) => entry.id === id)?.name ?? id).join(', ');
  const label = `${talent.name}, ${statusLabel}${status !== 'purchased' ? `, ${talent.cost} Talent Point${talent.cost === 1 ? '' : 's'}` : ''}${prerequisites ? `, requires ${prerequisites}` : ''}`;
  return <button data-talent-id={talent.id} type="button" className={`talent-node talent-node-${status}${compact ? ' talent-node-compact' : ''}${selected ? ' is-selected' : ''}`} style={{ '--talent-accent': accent } as React.CSSProperties} aria-label={label} aria-pressed={selected} title={talent.description} onClick={() => onSelect(talent)}>
    <span className="talent-node-icon"><Icon size={compact ? 17 : 19} aria-hidden="true" /></span>
    {compact ? <><b className="talent-node-rank">{talent.rank}</b><small>{status === 'purchased' ? '✓' : status === 'not-enough-points' ? `Need ${talent.cost - availablePoints}` : `${talent.cost} TP`}</small></> : <><span className="talent-node-copy"><strong>{talent.name}</strong><small>{statusLabel}</small></span><b className="talent-node-cost">{status === 'purchased' ? '✓' : `${talent.cost} TP`}</b></>}
    {status === 'not-enough-points' && !compact && <span className="talent-node-shortfall"><Sparkles size={12} />Need {talent.cost - availablePoints} more</span>}
  </button>;
}
