import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { TalentDefinition, TalentBranch } from '../../game/models/player';
import { TalentNode } from './TalentNode';
import type { TalentBranchGraph } from './talentTreeModel';

export type TalentMobilePath = 'stats' | 'special' | 'rewards' | 'automation';

function TalentConnection({ from, to, unlocked, selectedId, vertical = false, reverse = false }: { from: TalentDefinition; to: TalentDefinition; unlocked: readonly string[]; selectedId: string | null; vertical?: boolean; reverse?: boolean }) {
  const isDirect = from.prerequisites.includes(to.id) || to.prerequisites.includes(from.id);
  if (!isDirect) return null;
  const parent = from.prerequisites.includes(to.id) ? to : from;
  const child = parent.id === from.id ? from : to;
  const active = unlocked.includes(parent.id) && unlocked.includes(child.id);
  const isOpen = unlocked.includes(parent.id) && !unlocked.includes(child.id) && child.prerequisites.every((id) => unlocked.includes(id));
  const highlighted = selectedId === from.id || selectedId === to.id;
  const Icon = vertical ? ArrowDown : ArrowRight;
  return <span className={`talent-connection${vertical ? ' is-vertical' : ''}${reverse ? ' is-reversed' : ''}${active ? ' is-active' : isOpen ? ' is-open' : ''}${highlighted ? ' is-highlighted' : ''}`} aria-hidden="true"><Icon size={15} /></span>;
}

function TalentChain({ talents, unlocked, availablePoints, accent, selectedId, continuationIds, isMobile, onSelect, compact = false }: {
  talents: readonly TalentDefinition[]; unlocked: readonly string[]; availablePoints: number; accent: string; selectedId: string | null;
  continuationIds: readonly string[]; isMobile: boolean; onSelect: (talent: TalentDefinition) => void; compact?: boolean;
}) {
  return <div className={`talent-chain${compact ? ' is-compact-chain' : ''}`}>{talents.map((talent, index) => <div className="talent-chain-entry" key={talent.id}>
    {index > 0 && <TalentConnection from={talents[index - 1]} to={talent} unlocked={unlocked} selectedId={selectedId} vertical />}
    <TalentNode talent={talent} unlocked={unlocked} availablePoints={availablePoints} accent={accent} selected={selectedId === talent.id} compact={compact} isMobile={isMobile} continuation={continuationIds.includes(talent.id)} special={!compact} onSelect={onSelect} />
  </div>)}</div>;
}

function StatSerpentine({ talents, unlocked, availablePoints, accent, selectedId, continuationIds, isMobile, onSelect }: {
  talents: readonly TalentDefinition[]; unlocked: readonly string[]; availablePoints: number; accent: string; selectedId: string | null; onSelect: (talent: TalentDefinition) => void;
  continuationIds: readonly string[]; isMobile: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(3);
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const updateColumns = () => {
      const width = element.clientWidth;
      const nodeWidth = isMobile ? 56 : 78;
      const connectorWidth = isMobile ? 8 : 10;
      const next = Math.max(1, Math.min(5, Math.floor(width / (nodeWidth + connectorWidth))));
      setColumns((current) => current === next ? current : next);
    };
    updateColumns();
    const observer = new ResizeObserver(updateColumns);
    observer.observe(element);
    return () => observer.disconnect();
  }, [isMobile]);
  const rows: TalentDefinition[][] = [];
  for (let index = 0; index < talents.length; index += columns) {
    const row = talents.slice(index, index + columns);
    rows.push(rows.length % 2 === 0 ? row : [...row].reverse());
  }
  return <div className="talent-stat-serpentine" ref={containerRef}>{rows.map((row, rowIndex) => <div className="talent-stat-row-wrap" key={row[0]?.id ?? rowIndex}>
    <div className={`talent-stat-row${rowIndex % 2 ? ' is-reversed' : ''}`} style={{ '--talent-columns': columns } as React.CSSProperties}>{row.map((talent, index) => <div className="talent-stat-entry" key={talent.id} style={{ gridColumn: rowIndex % 2 ? columns - row.length + index + 1 : index + 1 }}>
      {index > 0 && <TalentConnection from={row[index - 1]} to={talent} unlocked={unlocked} selectedId={selectedId} reverse={rowIndex % 2 === 1} />}
    <TalentNode talent={talent} unlocked={unlocked} availablePoints={availablePoints} accent={accent} selected={selectedId === talent.id} compact isMobile={isMobile} continuation={continuationIds.includes(talent.id)} onSelect={onSelect} />
    </div>)}</div>
    {rowIndex < rows.length - 1 && (() => { const fromIndex = rowIndex % 2 === 0 ? (rowIndex + 1) * columns - 1 : rowIndex * columns; const from = talents[fromIndex]; const to = talents[fromIndex + 1]; const direct = Boolean(from && to && to.prerequisites.includes(from.id)); const active = Boolean(direct && from && to && unlocked.includes(from.id) && unlocked.includes(to.id)); const open = Boolean(direct && from && to && unlocked.includes(from.id) && !unlocked.includes(to.id) && to.prerequisites.every((id) => unlocked.includes(id))); const highlighted = Boolean(direct && from && to && (selectedId === from.id || selectedId === to.id)); return <div className={`talent-stat-turn${rowIndex % 2 ? ' turn-left' : ' turn-right'}${active ? ' is-active' : open ? ' is-open' : ''}${highlighted ? ' is-highlighted' : ''}`} aria-hidden="true"><ArrowDown size={15} /></div>; })()}
  </div>)}</div>;
}

export function TalentTreeGraph({ graph, branch, accent, unlocked, availablePoints, selectedId, continuationIds, isMobile, mobilePath, onSelect, onMobilePath }: {
  graph: TalentBranchGraph; branch: TalentBranch; accent: string; unlocked: readonly string[]; availablePoints: number; selectedId: string | null; mobilePath: TalentMobilePath;
  continuationIds: readonly string[]; isMobile: boolean;
  onSelect: (talent: TalentDefinition) => void; onMobilePath: (path: TalentMobilePath) => void;
}) {
  const statsFirst = graph.stats[0];
  const specialFirst = graph.specialLead[0];
  const exploration = branch === 'exploration';
  const pathChoices: Array<{ id: TalentMobilePath; label: string }> = exploration
    ? [{ id: 'stats', label: 'Stats' }, { id: 'special', label: 'Special' }, ...(graph.rewards.length ? [{ id: 'rewards' as const, label: 'Rewards' }] : []), ...(graph.automation.length ? [{ id: 'automation' as const, label: 'Automation' }] : [])]
    : [{ id: 'stats', label: 'Stats' }, { id: 'special', label: 'Special' }];
  const fork = graph.fork;
  const select = (talent: TalentDefinition) => onSelect(talent);
  return <section className="talent-tree-graph" aria-label={`${branch} talent tree`}>
    <div className="talent-tree-root-block">
      <span className="talent-tree-root-label">Branch Root</span>
      {graph.root && <TalentNode talent={graph.root} unlocked={unlocked} availablePoints={availablePoints} accent={accent} selected={selectedId === graph.root.id} isMobile={isMobile} continuation={continuationIds.includes(graph.root.id)} onSelect={select} />}
    </div>
    {graph.root && (statsFirst || specialFirst) && <div className={`talent-root-connectors${unlocked.includes(graph.root.id) ? ' root-is-active' : ''}`} aria-hidden="true"><span className={statsFirst && statsFirst.prerequisites.includes(graph.root.id) && unlocked.includes(graph.root.id) ? 'is-active' : ''} /><span className={specialFirst && specialFirst.prerequisites.includes(graph.root.id) && unlocked.includes(graph.root.id) ? 'is-active' : ''} /></div>}
    <nav className="talent-mobile-paths" aria-label={`${branch} paths`}>{pathChoices.map((choice) => <button key={choice.id} type="button" className={mobilePath === choice.id ? 'active' : ''} aria-pressed={mobilePath === choice.id} onClick={() => onMobilePath(choice.id)}>{choice.label}</button>)}</nav>
    <div className="talent-tree-columns">
      <section className={`talent-tree-path talent-tree-stats-path${mobilePath === 'stats' ? ' mobile-path-active' : ''}`}>
        <header><h3>{branch === 'exploration' ? 'Prosperity / Wisdom' : branch === 'offense' ? 'Strength' : branch === 'protection' ? 'Defense' : 'Constitution'}</h3><span>{graph.stats.filter((talent) => unlocked.includes(talent.id)).length + (graph.root && unlocked.includes(graph.root.id) ? 1 : 0)} / {graph.stats.length + (graph.root ? 1 : 0)} ranks</span></header>
        <StatSerpentine talents={graph.stats} unlocked={unlocked} availablePoints={availablePoints} accent={accent} selectedId={selectedId} continuationIds={continuationIds} isMobile={isMobile} onSelect={select} />
      </section>
      <section className={`talent-tree-path talent-tree-special-path${mobilePath === 'special' ? ' mobile-path-active' : ''}`}>
        <header><h3>Special Talents</h3><span>{graph.specialLead.filter((talent) => unlocked.includes(talent.id)).length} / {graph.specialLead.length} in main chain</span></header>
        <TalentChain talents={graph.specialLead} unlocked={unlocked} availablePoints={availablePoints} accent={accent} selectedId={selectedId} continuationIds={continuationIds} isMobile={isMobile} onSelect={select} />
        {fork && graph.rewards.length > 0 && graph.automation.length > 0 && <div className="talent-special-fork">
          <div className="talent-fork-heading"><span>Branches from</span><strong>{fork.name}</strong></div>
          <div className="talent-fork-columns">
            <section className="talent-fork-path talent-fork-rewards"><header><h4>Rewards</h4><span>{graph.rewards.filter((talent) => unlocked.includes(talent.id)).length} / {graph.rewards.length}</span></header>{fork && graph.rewards[0] && <TalentConnection from={fork} to={graph.rewards[0]} unlocked={unlocked} selectedId={selectedId} vertical />}<TalentChain talents={graph.rewards} unlocked={unlocked} availablePoints={availablePoints} accent={accent} selectedId={selectedId} continuationIds={continuationIds} isMobile={isMobile} onSelect={select} /></section>
            <section className="talent-fork-path talent-fork-automation"><header><h4>Automation</h4><span>{graph.automation.filter((talent) => unlocked.includes(talent.id)).length} / {graph.automation.length}</span></header>{fork && graph.automation[0] && <TalentConnection from={fork} to={graph.automation[0]} unlocked={unlocked} selectedId={selectedId} vertical />}<TalentChain talents={graph.automation} unlocked={unlocked} availablePoints={availablePoints} accent={accent} selectedId={selectedId} continuationIds={continuationIds} isMobile={isMobile} onSelect={select} /></section>
          </div>
        </div>}
      </section>
    </div>
    {fork && <div className={`talent-mobile-fork${mobilePath === 'rewards' ? ' mobile-path-active' : ''}${mobilePath === 'automation' ? ' mobile-path-automation' : ''}`}>
      <p>Branch point</p><TalentNode talent={fork} unlocked={unlocked} availablePoints={availablePoints} accent={accent} selected={selectedId === fork.id} isMobile={isMobile} continuation={continuationIds.includes(fork.id)} onSelect={select} />
      {(mobilePath === 'rewards' ? graph.rewards : graph.automation)[0] && <TalentConnection from={fork} to={(mobilePath === 'rewards' ? graph.rewards : graph.automation)[0]} unlocked={unlocked} selectedId={selectedId} vertical />}
      <TalentChain talents={mobilePath === 'rewards' ? graph.rewards : graph.automation} unlocked={unlocked} availablePoints={availablePoints} accent={accent} selectedId={selectedId} continuationIds={continuationIds} isMobile={isMobile} onSelect={select} />
    </div>}
  </section>;
}
