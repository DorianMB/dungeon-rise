import { useState } from 'react';
import { ArrowDown, Check, Compass, Heart, Lock, Shield, Sparkles, Swords } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TALENTS, TALENT_COUNT } from '../data/talents';
import type { TalentBranch, TalentDefinition } from '../game/models/player';

const BRANCHES: readonly { id: TalentBranch; name: string; icon: LucideIcon; color: string }[] = [
  { id: 'offense', name: 'Offense', icon: Swords, color: '#DC5B5B' },
  { id: 'protection', name: 'Protection', icon: Shield, color: '#5A9CE8' },
  { id: 'vitality', name: 'Vitality', icon: Heart, color: '#36A269' },
  { id: 'exploration', name: 'Exploration', icon: Compass, color: '#D4AF65' },
];
function TalentNode({ talent, unlocked, availablePoints, onUnlock }: { talent: TalentDefinition; unlocked: readonly string[]; availablePoints: number; onUnlock: (id: string) => boolean }) {
  const acquired = unlocked.includes(talent.id);
  const prerequisite = talent.prerequisites.find((id) => !unlocked.includes(id));
  const locked = Boolean(prerequisite);
  const noPoints = !acquired && !locked && availablePoints < talent.cost;
  const state = acquired ? 'unlocked' : locked ? 'locked' : noPoints ? 'no-points' : 'available';
  return <article className={`talent-node ${state}`}>
    <div className="talent-node-heading">{acquired ? <Check /> : locked ? <Lock /> : <Sparkles />}<span>{acquired ? 'Unlocked' : locked ? 'Locked' : noPoints ? 'Not Enough Points' : 'Available'}</span></div>
    <h3>{talent.name}</h3><p className="talent-description">{talent.description}</p>
    <p className="talent-cost">Cost: {talent.cost} Talent Point</p>
    {locked && <p className="talent-requirement">Requires {TALENTS.find((item) => item.id === prerequisite)?.name ?? prerequisite}</p>}
    {!acquired && !locked && <button className="talent-unlock" disabled={noPoints} onClick={() => onUnlock(talent.id)}>Unlock</button>}
  </article>;
}
function TalentPath({ title, talents, unlocked, availablePoints, onUnlock }: { title: string; talents: readonly TalentDefinition[]; unlocked: readonly string[]; availablePoints: number; onUnlock: (id: string) => boolean }) {
  return <section className="talent-path"><h3>{title}</h3>{talents.length === 0 ? <p className="talent-path-empty">No talents on this path.</p> : talents.map((talent, index) => <div className="talent-path-node" key={talent.id}>{index > 0 && <div className="talent-path-connector"><ArrowDown size={17} /></div>}<TalentNode talent={talent} unlocked={unlocked} availablePoints={availablePoints} onUnlock={onUnlock} /></div>)}</section>;
}
export function TalentTreeView({ level, availablePoints, unlocked, onUnlock, onBack }: { level: number; availablePoints: number; unlocked: readonly string[]; onUnlock: (id: string) => boolean; onBack: () => void }) {
  const [selected, setSelected] = useState<TalentBranch>('offense');
  const branch = BRANCHES.find((entry) => entry.id === selected) ?? BRANCHES[0];
  const branchTalents = TALENTS.filter((talent) => talent.branch === selected);
  const root = branchTalents.find((talent) => talent.prerequisites.length === 0);
  const statsPath = branchTalents.filter((talent) => talent.path === 'stats' && talent !== root);
  const specialPath = branchTalents.filter((talent) => talent.path === 'special');
  const automationPath = branchTalents.filter((talent) => talent.path === 'automation');
  const isExplorationBranch = selected === 'exploration';
  const branchUnlocked = branchTalents.filter((talent) => unlocked.includes(talent.id)).length;
  const BranchIcon = branch.icon;
  return <main className="talent-tree-view">
    <header className="talent-tree-header"><div><h2><Sparkles size={24} />Talent Tree</h2><p>Level {level} · {availablePoints} Talent Points · {unlocked.length} / {TALENT_COUNT} talents unlocked</p></div><button className="secondary-button talent-back" onClick={onBack}>Back to Town</button></header>
    <nav className="talent-branch-tabs" aria-label="Talent branches">{BRANCHES.map((item) => { const Icon = item.icon; const count = TALENTS.filter((talent) => talent.branch === item.id && unlocked.includes(talent.id)).length; return <button key={item.id} className={selected === item.id ? 'active' : ''} style={{ '--branch-color': item.color } as React.CSSProperties} onClick={() => setSelected(item.id)}><Icon /><span>{item.name}</span><b>{count}</b></button>; })}</nav>
    <section className={`talent-branch ${branch.id}`} style={{ '--branch-color': branch.color } as React.CSSProperties}>
      <h2><BranchIcon />{branch.name}<span>{branchUnlocked} / {branchTalents.length}</span></h2>
      {root && <div className="talent-root"><TalentNode talent={root} unlocked={unlocked} availablePoints={availablePoints} onUnlock={onUnlock} /></div>}
      <div className="talent-branch-paths"><TalentPath title={isExplorationBranch ? "Adventurer's Knowledge" : 'Stat Progression'} talents={statsPath} unlocked={unlocked} availablePoints={availablePoints} onUnlock={onUnlock} />{isExplorationBranch ? <div className="talent-special-fork"><TalentPath title="Exploration Mastery" talents={specialPath.slice(0, 4)} unlocked={unlocked} availablePoints={availablePoints} onUnlock={onUnlock} /><p className="talent-fork-caption"><ArrowDown size={16} />Branches from Swift Expeditions II</p><div className="talent-branch-paths"><TalentPath title="Scavenging" talents={specialPath.slice(4)} unlocked={unlocked} availablePoints={availablePoints} onUnlock={onUnlock} /><TalentPath title="Automation" talents={automationPath} unlocked={unlocked} availablePoints={availablePoints} onUnlock={onUnlock} /></div></div> : <TalentPath title="Special Talents" talents={specialPath} unlocked={unlocked} availablePoints={availablePoints} onUnlock={onUnlock} />}</div>
    </section>
  </main>;
}
