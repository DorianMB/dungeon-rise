import { ArrowDown, CheckCircle, Heart, Lock, Shield, Sparkles, Swords } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TALENTS } from '../data/talents';
import type { TalentBranch, TalentDefinition } from '../game/models/player';

const BRANCHES: readonly { id: TalentBranch; name: string; icon: LucideIcon }[] = [
  { id: 'offense', name: 'Offense', icon: Swords },
  { id: 'vitality', name: 'Vitality', icon: Heart },
  { id: 'protection', name: 'Protection', icon: Shield },
];

function TalentNode({ talent, unlocked, availablePoints, onUnlock }: { talent: TalentDefinition; unlocked: readonly string[]; availablePoints: number; onUnlock: (id: string) => boolean }) {
  const acquired = unlocked.includes(talent.id);
  const missingPrerequisite = talent.prerequisites.find((id) => !unlocked.includes(id));
  const prerequisite = missingPrerequisite ? TALENTS.find((item) => item.id === missingPrerequisite) : undefined;
  const locked = Boolean(missingPrerequisite);
  const noPoints = !acquired && !locked && availablePoints < talent.cost;
  const bonusLabel = talent.bonus.stat === 'maxHp' ? 'Max HP' : talent.bonus.stat === 'attack' ? 'Attack' : 'Defense';

  return <article className={`talent-node ${acquired ? 'acquired' : locked ? 'locked' : 'available'}`}>
    <div className="talent-node-heading">{acquired ? <CheckCircle /> : locked ? <Lock /> : <Sparkles />}<span>{acquired ? 'Acquired' : locked ? 'Locked' : 'Available'}</span></div>
    <h3>{talent.name}</h3>
    <strong className="talent-bonus">+{talent.bonus.amount} {bonusLabel}</strong>
    <p className="talent-cost">Cost: {talent.cost} Talent Point</p>
    {locked && <p className="talent-requirement">Requires {prerequisite?.name ?? missingPrerequisite}</p>}
    {!acquired && !locked && <button className="talent-unlock" disabled={noPoints} onClick={() => onUnlock(talent.id)}>Unlock</button>}
    {noPoints && <p className="talent-requirement">Not enough points</p>}
  </article>;
}

export function TalentTreeView({ availablePoints, unlocked, onUnlock, onBack }: { availablePoints: number; unlocked: readonly string[]; onUnlock: (id: string) => boolean; onBack: () => void }) {
  return <main className="talent-tree-view">
    <header className="talent-tree-header"><div><h2><Sparkles size={24} />Talents</h2><p>Unlock permanent bonuses for your Explorer.</p></div><div className="talent-points-total"><Sparkles size={19} /><strong>{availablePoints}</strong><span>Talent Points</span></div></header>
    <div className="talent-branches">{BRANCHES.map((branch) => {
      const Icon = branch.icon;
      const branchTalents = TALENTS.filter((talent) => talent.branch === branch.id).sort((a, b) => a.rank - b.rank);
      return <section className={`talent-branch ${branch.id}`} key={branch.id}>
        <h2><Icon />{branch.name}</h2>
        <div className="talent-branch-nodes">{branchTalents.map((talent, index) => <div className="talent-node-wrap" key={talent.id}>{index > 0 && <div className="talent-connector"><ArrowDown size={18} /></div>}<TalentNode talent={talent} unlocked={unlocked} availablePoints={availablePoints} onUnlock={onUnlock} /></div>)}</div>
      </section>;
    })}</div>
    <button className="secondary-button talent-back" onClick={onBack}>Back to Town</button>
  </main>;
}
