import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { CombatStats } from '../../game/models/combat';
import type { TalentBranch, TalentDefinition } from '../../game/models/player';
import { TALENTS } from '../../data/talents';
import { Button, Modal, PageContainer, PageHeader } from '../ui';
import { Toast } from '../Toast';
import { useReduceAnimationsPreference } from '../../utils/appearancePreferences';
import { TalentDetailsPanel } from './TalentDetailsPanel';
import { TalentBranchSelector, TalentBranchSummary, TalentLegend, TalentOverallProgress } from './TalentProgress';
import { TalentTreeGraph, type TalentMobilePath } from './TalentTreeGraph';
import { buildTalentBranchGraph, findNextAvailableTalent, TALENT_BRANCHES } from './talentTreeModel';
import { useExpeditionStore } from '../../stores/expeditionStore';

type UnlockTalent = (id: string) => readonly string[] | false;
const EMPTY_SELECTIONS: Record<TalentBranch, string> = { offense: 'strength-1', protection: 'defense-1', vitality: 'constitution-1', exploration: 'prosperity-i' };

function pathForTalent(talent: TalentDefinition, branch: TalentBranch): TalentMobilePath {
  if (talent.path === 'stats') return 'stats';
  if (talent.path === 'automation') return 'automation';
  return buildTalentBranchGraph(branch).rewards.some((entry) => entry.id === talent.id) ? 'rewards' : 'special';
}

export function TalentTreeView({ level, availablePoints, unlocked, onUnlock, calculateStats, onBack }: {
  level: number;
  availablePoints: number;
  unlocked: readonly string[];
  onUnlock: UnlockTalent;
  calculateStats: (talentIds: readonly string[]) => CombatStats;
  onBack: () => void;
}) {
  const savedBranch = useExpeditionStore((state) => state.uiPreferences.talents.branch);
  const updateUiPreferences = useExpeditionStore((state) => state.updateUiPreferences);
  const initialBranch = TALENT_BRANCHES.some((entry) => entry.id === savedBranch) ? savedBranch as TalentBranch : 'offense';
  const [branchId, setBranchId] = useState<TalentBranch>(initialBranch);
  const [selections, setSelections] = useState<Record<TalentBranch, string>>(EMPTY_SELECTIONS);
  const [selectedId, setSelectedId] = useState<string>(EMPTY_SELECTIONS.offense);
  const [mobilePath, setMobilePath] = useState<TalentMobilePath>('stats');
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);
  const [continuationIds, setContinuationIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ id: number; variant: 'success' | 'error'; title: string; message: string } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const purchaseInFlight = useRef(new Set<string>());
  const nextToastId = useRef(0);
  const reduceAnimations = useReduceAnimationsPreference();
  const branch = TALENT_BRANCHES.find((entry) => entry.id === branchId) ?? TALENT_BRANCHES[0];
  const graph = useMemo(() => buildTalentBranchGraph(branchId), [branchId]);
  const selectedTalent = graph.talents.find((talent) => talent.id === selectedId) ?? graph.root;
  const nextAvailable = useMemo(() => findNextAvailableTalent(branchId, unlocked, availablePoints), [branchId, unlocked, availablePoints]);
  const continuationTalents = useMemo(() => continuationIds.map((id) => TALENTS.find((talent) => talent.id === id)).filter((talent): talent is TalentDefinition => Boolean(talent && !unlocked.includes(talent.id) && talent.prerequisites.every((id) => unlocked.includes(id)))), [continuationIds, unlocked]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const update = () => { setIsMobile(media.matches); if (!media.matches) setMobileDetailsOpen(false); };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const revealTalentIfNeeded = (talentId: string) => {
    window.requestAnimationFrame(() => {
      const target = [...document.querySelectorAll<HTMLButtonElement>('.talent-node')].find((node) => node.dataset.talentId === talentId && node.getClientRects().length > 0);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const topLimit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navbar-height')) || 0;
      const bottomLimit = window.innerHeight - 12;
      const delta = rect.top < topLimit + 12 ? rect.top - topLimit - 12 : rect.bottom > bottomLimit ? rect.bottom - bottomLimit : 0;
      if (delta !== 0) window.scrollBy({ top: delta, behavior: reduceAnimations || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  };

  const selectTalent = (talent: TalentDefinition, openMobileDetails = true, preserveContinuation = false) => {
    setBranchId(talent.branch);
    updateUiPreferences((current) => ({ ...current, talents: { branch: talent.branch } }));
    setSelectedId(talent.id);
    setSelections((current) => ({ ...current, [talent.branch]: talent.id }));
    setMobilePath(pathForTalent(talent, talent.branch));
    if (!preserveContinuation) setContinuationIds([]);
    if (isMobile && openMobileDetails) setMobileDetailsOpen(true);
  };

  const selectBranch = (nextBranch: TalentBranch) => {
    const nextGraph = buildTalentBranchGraph(nextBranch);
    const candidateId = selections[nextBranch];
    const candidate = nextGraph.talents.find((talent) => talent.id === candidateId) ?? nextGraph.root;
    setBranchId(nextBranch);
    updateUiPreferences((current) => ({ ...current, talents: { branch: nextBranch } }));
    setSelectedId(candidate?.id ?? '');
    setMobilePath(candidate ? pathForTalent(candidate, nextBranch) : 'stats');
    setContinuationIds([]);
  };

  const purchaseTalent = (id: string) => {
    if (purchaseInFlight.current.has(id)) return false;
    const talent = TALENTS.find((entry) => entry.id === id);
    if (!talent) return false;
    purchaseInFlight.current.add(id);
    let unlockedAfter: readonly string[] | false;
    try { unlockedAfter = onUnlock(id); }
    finally { purchaseInFlight.current.delete(id); }
    const success = unlockedAfter !== false;
    setFeedback({ id: ++nextToastId.current, variant: success ? 'success' : 'error', title: success ? 'Talent unlocked' : 'Talent purchase failed', message: success ? `${talent.name} is now active.` : 'Check its requirements and your available Talent Points.' });
    if (unlockedAfter === false) return false;

    const nextUnlocked = unlockedAfter;
    const successors = TALENTS.filter((candidate) => candidate.prerequisites.includes(id) && !nextUnlocked.includes(candidate.id) && candidate.prerequisites.every((prerequisiteId) => nextUnlocked.includes(prerequisiteId)));
    setContinuationIds(successors.map((candidate) => candidate.id));
    if (successors.length === 1) {
      const next = successors[0];
      selectTalent(next, false, true);
      revealTalentIfNeeded(next.id);
    }
    return true;
  };

  const selectContinuation = (talent: TalentDefinition) => {
    setContinuationIds([]);
    selectTalent(talent);
  };

  const goToNextAvailable = () => {
    if (!nextAvailable) return;
    selectTalent(nextAvailable);
    revealTalentIfNeeded(nextAvailable.id);
  };

  const details = <TalentDetailsPanel talent={selectedTalent} unlocked={unlocked} availablePoints={availablePoints} calculateStats={calculateStats} continuationTalents={continuationTalents} onPurchase={purchaseTalent} onSelectPrerequisite={(talent) => selectTalent(talent)} onSelectContinuation={selectContinuation} />;

  return <PageContainer size="wide" className="talent-tree-page">
    <PageHeader icon={Sparkles} title="Talent Tree" description={`Level ${level}`} onBack={onBack} actions={<div className="talent-header-points"><strong>{availablePoints} TP</strong><span>Available Talent Points</span></div>} />
    <TalentOverallProgress unlocked={unlocked} />
    <TalentBranchSelector selected={branchId} unlocked={unlocked} availablePoints={availablePoints} onSelect={selectBranch} />
    <TalentBranchSummary branch={branch} unlocked={unlocked} />
    <div className="talent-tree-workspace" style={{ '--branch-accent': branch.accent, '--branch-tint': branch.tint } as React.CSSProperties}>
      <section className="talent-tree-main-panel">
        <header className="talent-tree-main-heading"><div><h2>{createElement(branch.icon, { size: 21 })}{branch.name} Talent Tree</h2><span>Choose a node to inspect it. Purchases happen in the details panel.</span></div>{nextAvailable && <Button variant="secondary" className="talent-next-button" onClick={goToNextAvailable}><Sparkles size={15} />Next Available Talent<ArrowRight size={15} /></Button>}</header>
        <TalentTreeGraph graph={graph} branch={branchId} accent={branch.accent} unlocked={unlocked} availablePoints={availablePoints} selectedId={selectedTalent?.id ?? null} continuationIds={continuationIds} isMobile={isMobile} mobilePath={mobilePath} onSelect={selectTalent} onMobilePath={setMobilePath} />
        <TalentLegend />
      </section>
      <div className="talent-details-desktop">{details}</div>
    </div>
    {isMobile && <Modal open={mobileDetailsOpen} title="Talent Details" className="talent-details-sheet" onClose={() => setMobileDetailsOpen(false)}>{details}</Modal>}
    {feedback && <Toast key={feedback.id} variant={feedback.variant} title={feedback.title} message={feedback.message} duration={2400} onClose={() => setFeedback(null)} />}
  </PageContainer>;
}
