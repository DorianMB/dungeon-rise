import { useMemo, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { TalentBranch, TalentDefinition } from '../../game/models/player';
import { Button, PageContainer, PageHeader } from '../ui';
import { Toast } from '../Toast';
import { TalentDetailsPanel } from './TalentDetailsPanel';
import { TalentBranchSelector, TalentBranchSummary, TalentLegend, TalentOverallProgress, findNextAvailableTalent } from './TalentProgress';
import { TalentTreeGraph, type TalentMobilePath } from './TalentTreeGraph';
import { buildTalentBranchGraph, TALENT_BRANCHES } from './talentTreeModel';

export function TalentTreeView({ level, availablePoints, unlocked, onUnlock, onBack }: {
  level: number;
  availablePoints: number;
  unlocked: readonly string[];
  onUnlock: (id: string) => boolean;
  onBack: () => void;
}) {
  const [branchId, setBranchId] = useState<TalentBranch>('offense');
  const [selectedId, setSelectedId] = useState<string>('strength-1');
  const [mobilePath, setMobilePath] = useState<TalentMobilePath>('stats');
  const [feedback, setFeedback] = useState<{ id: number; variant: 'success' | 'error'; title: string; message: string } | null>(null);
  const branch = TALENT_BRANCHES.find((entry) => entry.id === branchId) ?? TALENT_BRANCHES[0];
  const graph = useMemo(() => buildTalentBranchGraph(branchId), [branchId]);
  const selectedTalent = graph.talents.find((talent) => talent.id === selectedId) ?? graph.root;
  const nextAvailable = findNextAvailableTalent(branchId, unlocked, availablePoints);

  const selectTalent = (talent: TalentDefinition) => {
    setBranchId(talent.branch);
    setSelectedId(talent.id);
    const nextGraph = buildTalentBranchGraph(talent.branch);
    if (talent.path === 'stats') setMobilePath('stats');
    else if (talent.path === 'automation') setMobilePath('automation');
    else if (nextGraph.rewards.some((entry) => entry.id === talent.id)) setMobilePath('rewards');
    else setMobilePath('special');
  };

  const purchaseTalent = (id: string) => {
    const talent = graph.talents.find((entry) => entry.id === id);
    if (!talent) return false;
    const success = onUnlock(id);
    setFeedback({ id: Date.now(), variant: success ? 'success' : 'error', title: success ? 'Talent unlocked' : 'Talent purchase failed', message: success ? `${talent.name} is now active.` : 'Check its requirements and your available Talent Points.' });
    return success;
  };

  const goToNextAvailable = () => {
    if (!nextAvailable) return;
    selectTalent(nextAvailable);
    window.setTimeout(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      [...document.querySelectorAll<HTMLButtonElement>('.talent-node')].find((node) => node.dataset.talentId === nextAvailable.id && node.getClientRects().length > 0)?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'center', inline: 'nearest' });
    }, 0);
  };

  return <PageContainer size="wide" className="talent-tree-page">
    <PageHeader icon={Sparkles} title="Talent Tree" description={`Level ${level}`} onBack={onBack} actions={<div className="talent-header-points"><strong>{availablePoints} TP</strong><span>Available Talent Points</span></div>} />
    <TalentOverallProgress unlocked={unlocked} />
    <TalentBranchSelector selected={branchId} unlocked={unlocked} onSelect={(next) => { setBranchId(next); setSelectedId(buildTalentBranchGraph(next).root?.id ?? ''); setMobilePath('stats'); }} />
    <TalentBranchSummary branch={branch} unlocked={unlocked} />
    <div className="talent-tree-workspace" style={{ '--branch-accent': branch.accent, '--branch-tint': branch.tint } as React.CSSProperties}>
      <section className="talent-tree-main-panel">
        <header className="talent-tree-main-heading"><div><h2><branch.icon size={21} />{branch.name} Talent Tree</h2><span>Choose a node to inspect it. Purchases happen in the details panel.</span></div>{nextAvailable && <Button variant="secondary" className="talent-next-button" onClick={goToNextAvailable}><Sparkles size={15} />Next Available Talent<ArrowRight size={15} /></Button>}</header>
        <TalentTreeGraph graph={graph} branch={branchId} accent={branch.accent} unlocked={unlocked} availablePoints={availablePoints} selectedId={selectedTalent?.id ?? null} mobilePath={mobilePath} onSelect={selectTalent} onMobilePath={setMobilePath} />
        <TalentLegend />
      </section>
      <TalentDetailsPanel talent={selectedTalent} unlocked={unlocked} availablePoints={availablePoints} onPurchase={purchaseTalent} onSelectPrerequisite={selectTalent} />
    </div>
    {feedback && <Toast key={feedback.id} variant={feedback.variant} title={feedback.title} message={feedback.message} duration={2400} onClose={() => setFeedback(null)} />}
  </PageContainer>;
}
