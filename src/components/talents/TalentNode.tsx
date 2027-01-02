import { createElement } from 'react';
import { Check, Lock, Sparkles } from 'lucide-react';
import type { TalentDefinition } from '../../game/models/player';
import { TALENTS } from '../../data/talents';
import { Tooltip } from '../ui';
import { getTalentIcon, TALENT_BRANCHES, talentEffectSummary, talentStatus } from './talentTreeModel';

export function TalentNode({ talent, unlocked, availablePoints, accent, selected, compact = false, isMobile = false, continuation = false, special = false, onSelect }: {
  talent: TalentDefinition;
  unlocked: readonly string[];
  availablePoints: number;
  accent: string;
  selected: boolean;
  compact?: boolean;
  isMobile?: boolean;
  continuation?: boolean;
  special?: boolean;
  onSelect: (talent: TalentDefinition) => void;
}) {
  const status = talentStatus(talent, unlocked, availablePoints);
  const Icon = getTalentIcon(talent);
  const branch = TALENT_BRANCHES.find((entry) => entry.id === talent.branch) ?? TALENT_BRANCHES[0];
  const statusLabel = status === 'purchased' ? 'Purchased · Effect Active' : status === 'locked' ? 'Locked' : status === 'not-enough-points' ? 'Not Enough Points' : 'Available';
  const prerequisites = talent.prerequisites.map((id) => TALENTS.find((entry) => entry.id === id)).filter((entry): entry is TalentDefinition => Boolean(entry));
  const missingPrerequisites = prerequisites.filter((entry) => !unlocked.includes(entry.id));
  const effectSummary = talentEffectSummary(talent);
  const availableText = status === 'purchased' ? 'Active' : status === 'not-enough-points' ? `Need ${talent.cost - availablePoints}` : `${talent.cost} TP`;
  const button = <button data-talent-id={talent.id} type="button" className={`talent-node talent-node-${status}${compact ? ' talent-node-compact' : ''}${special ? ' special-talent-node' : ''}${selected ? ' is-selected' : ''}${continuation ? ' is-continuation' : ''}`} style={{ '--talent-accent': accent } as React.CSSProperties} aria-label={`${talent.name}, ${statusLabel}, ${effectSummary}, ${talent.cost} Talent Point${talent.cost === 1 ? '' : 's'}`} aria-pressed={selected} onClick={() => onSelect(talent)}>
    <span className="talent-node-icon">{createElement(Icon, { size: compact ? 20 : 19, 'aria-hidden': true })}</span>
    <strong className="talent-node-name">{talent.name}</strong>
    <small className="talent-node-effect">{effectSummary}</small>
    {special && <small className={`talent-node-status-label is-${status}`}>{status === 'purchased' ? 'Purchased' : status === 'not-enough-points' ? 'Not Enough Points' : status === 'locked' ? 'Locked' : 'Available'}</small>}
    <span className="talent-node-cost">{availableText}</span>
    {status === 'purchased' && <span className="talent-node-status-indicator is-purchased" aria-hidden="true"><Check size={12} /></span>}
    {status === 'locked' && <span className="talent-node-status-indicator is-locked" aria-hidden="true"><Lock size={11} /></span>}
    {status === 'available' && <span className="talent-node-status-indicator is-available" aria-hidden="true"><Sparkles size={10} /></span>}
  </button>;
  if (isMobile) return button;

  const tooltip = <div className="talent-node-tooltip-content" style={{ '--talent-accent': accent } as React.CSSProperties}>
    <header><span className="talent-tooltip-icon">{createElement(Icon, { size: 22 })}</span><div><strong>{talent.name}</strong><small>{branch.name} · {statusLabel}</small></div></header>
    <p>{talent.description}</p>
    <dl><div><dt>Effect</dt><dd>{effectSummary}</dd></div><div><dt>Cost</dt><dd>{talent.cost} TP</dd></div><div><dt>Status</dt><dd>{statusLabel}</dd></div></dl>
    {missingPrerequisites.length > 0 && <small className="talent-tooltip-prerequisites">Requires {missingPrerequisites.map((entry) => entry.name).join(', ')}</small>}
  </div>;

  return <Tooltip className={`talent-node-tooltip${special ? ' special-talent-node-tooltip' : ''}`} content={tooltip} variant="detailed" label={`Talent details: ${talent.name}`} interactiveTrigger={false}>{button}</Tooltip>;
}
