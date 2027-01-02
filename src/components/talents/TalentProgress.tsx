import { createElement, useMemo } from 'react';
import { Check, Coins, Lock, Sparkles } from 'lucide-react';
import { LOOT_ITEMS } from '../../data/loot';
import type { TalentBranch } from '../../game/models/player';
import { TALENTS, TALENT_COUNT, TALENT_TOTAL_COST } from '../../data/talents';
import { getTalentBonuses } from '../../game/systems/progression/progression';
import { TALENT_BRANCHES, talentStatus, type TalentBranchPresentation } from './talentTreeModel';

const number = (value: number) => new Intl.NumberFormat('en-US').format(value);
const percent = (value: number) => `${Math.round(value * 100)}%`;

export function TalentOverallProgress({ unlocked }: { unlocked: readonly string[] }) {
  const { acquired, spent, progress } = useMemo(() => {
    const count = TALENTS.filter((talent) => unlocked.includes(talent.id)).length;
    const invested = TALENTS.reduce((sum, talent) => sum + (unlocked.includes(talent.id) ? talent.cost : 0), 0);
    return { acquired: count, spent: invested, progress: TALENT_COUNT ? count / TALENT_COUNT * 100 : 0 };
  }, [unlocked]);
  const completed = acquired === TALENT_COUNT;
  return <section className={`talent-overall-card talent-overall-progress${completed ? ' is-completed' : ''}`} aria-label="Overall talent tree progress">
    <header><strong>{completed ? 'Talent Tree Completed' : 'Overall Progress'}</strong><span>{acquired} / {TALENT_COUNT} talents</span></header><div className="talent-progress-track" role="progressbar" aria-label="Overall talent progress" aria-valuemin={0} aria-valuemax={TALENT_COUNT} aria-valuenow={acquired}><span style={{ width: `${progress}%` }} /></div><footer><span>{spent} TP invested</span><span>{TALENT_TOTAL_COST} TP total cost</span>{completed && <span className="talent-completed-bonus">All permanent bonuses active</span>}</footer>
  </section>;
}

export function TalentBranchSelector({ selected, unlocked, availablePoints, onSelect }: { selected: TalentBranch; unlocked: readonly string[]; availablePoints: number; onSelect: (branch: TalentBranch) => void }) {
  const metrics = useMemo(() => new Map(TALENT_BRANCHES.map((branch) => {
    const branchTalents = TALENTS.filter((talent) => talent.branch === branch.id);
    const acquired = branchTalents.filter((talent) => unlocked.includes(talent.id)).length;
    return [branch.id, { total: branchTalents.length, acquired, progress: branchTalents.length ? acquired / branchTalents.length * 100 : 0, immediatelyPurchasable: branchTalents.filter((talent) => talentStatus(talent, unlocked, availablePoints) === 'available').length }] as const;
  })), [unlocked, availablePoints]);
  return <nav className="talent-branch-selector" aria-label="Talent branches">{TALENT_BRANCHES.map((branch) => {
    const Icon = branch.icon;
    const { total, acquired, progress, immediatelyPurchasable } = metrics.get(branch.id) ?? { total: 0, acquired: 0, progress: 0, immediatelyPurchasable: 0 };
    return <button key={branch.id} type="button" className={`talent-branch-button${selected === branch.id ? ' is-selected' : ''}`} style={{ '--branch-accent': branch.accent, '--branch-tint': branch.tint } as React.CSSProperties} aria-pressed={selected === branch.id} onClick={() => onSelect(branch.id)}>
      {createElement(Icon, { size: 24, 'aria-hidden': true })}<span><strong>{branch.name}</strong><small>{acquired} / {total} talents</small><i aria-hidden="true"><b style={{ width: `${progress}%` }} /></i></span>{immediatelyPurchasable > 0 && <em aria-label={`${immediatelyPurchasable} immediately available talents`}>{immediatelyPurchasable} ready</em>}
    </button>;
  })}</nav>;
}

function branchBonusRows(branch: TalentBranchPresentation, unlocked: readonly string[]): Array<{ label: string; value: string }> {
  const ids = TALENTS.filter((talent) => talent.branch === branch.id && unlocked.includes(talent.id)).map((talent) => talent.id);
  const bonuses = getTalentBonuses(ids, TALENTS);
  if (branch.id === 'offense') return [
    { label: 'Personal Attack', value: `+${number(bonuses.attack)}` },
    { label: 'Final Boss Attack', value: `+${number(bonuses.bossAttack)}` },
    { label: 'Base Attack Interval Reduction', value: `−${percent(bonuses.attackIntervalReduction)}` },
    { label: 'Opening Strike Damage', value: `+${number(bonuses.openingStrikeDamage)}` },
  ];
  if (branch.id === 'protection') return [
    { label: 'Personal Defense', value: `+${number(bonuses.defense)}` },
    { label: 'First Incoming Hit Reduction', value: `−${number(bonuses.firstHitReduction)}` },
    { label: 'Final Boss Damage Reduction', value: `−${number(bonuses.bossDamageReduction)}` },
    { label: 'Ordinary Monster / Miniboss Reduction', value: `−${number(bonuses.regularDamageReduction)}` },
    { label: 'Enemy Attack Interval Increase', value: `+${percent(bonuses.enemyAttackIntervalIncrease)}` },
  ];
  if (branch.id === 'vitality') return [
    { label: 'Maximum HP', value: `+${number(bonuses.maxHp)}` },
    { label: 'Potion Healing', value: `+${number(bonuses.potionHealing)} HP` },
    { label: 'Victory Healing', value: `+${number(bonuses.victoryHealing)} HP` },
    { label: 'Treasure Room Healing', value: `+${number(bonuses.treasureHealing)} HP` },
    { label: 'Health Potion Price Reduction', value: `−${percent(bonuses.potionPriceReduction)}` },
  ];
  const rewardItems = bonuses.treasureItems.map((entry) => `${LOOT_ITEMS.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×${entry.quantity}`).join(', ');
  return [
    { label: 'Monster Gold', value: `+${percent(bonuses.goldRewardIncrease)}` },
    { label: 'Monster XP', value: `+${percent(bonuses.xpRewardIncrease)}` },
    { label: 'Bonus Loot Chance (percentage points)', value: `+${percent(bonuses.lootChanceIncrease)}` },
    { label: 'Loot Sale Value', value: `+${percent(bonuses.lootSaleIncrease)}` },
    { label: 'Treasure Room Items', value: rewardItems || 'None unlocked' },
    { label: 'Combat Speeds', value: bonuses.combatSpeeds.filter((speed) => speed > 1).map((speed) => `×${speed}`).join(' · ') || '×1 only' },
    { label: 'Automation Systems', value: `${ids.filter((id) => TALENTS.find((talent) => talent.id === id)?.effect.type.startsWith('automation-')).length} unlocked` },
  ];
}

export function TalentBranchSummary({ branch, unlocked }: { branch: TalentBranchPresentation; unlocked: readonly string[] }) {
  const { talents, acquired, invested, rows } = useMemo(() => {
    const branchTalents = TALENTS.filter((talent) => talent.branch === branch.id);
    const count = branchTalents.filter((talent) => unlocked.includes(talent.id)).length;
    const total = branchTalents.reduce((sum, talent) => sum + (unlocked.includes(talent.id) ? talent.cost : 0), 0);
    return { talents: branchTalents, acquired: count, invested: total, rows: branchBonusRows(branch, unlocked) };
  }, [branch, unlocked]);
  return <section className="talent-branch-summary" style={{ '--branch-accent': branch.accent, '--branch-tint': branch.tint } as React.CSSProperties}>
    <header>{createElement(branch.icon, { size: 24, 'aria-hidden': true })}<div><h2>{branch.name}</h2><span>{acquired} / {talents.length} talents · {invested} TP invested</span></div></header>
    <div className="talent-branch-bonuses">{rows.slice(0, 3).map((row) => <div key={row.label}><span>{row.label}</span><strong>{row.value}</strong></div>)}</div>
    <details className="talent-branch-more"><summary>All branch effects</summary><dl>{rows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl></details>
  </section>;
}

export function TalentLegend() {
  return <nav className="talent-legend" aria-label="Talent state legend"><span><i className="purchased"><Check size={12} /></i>Purchased</span><span><i className="available"><Sparkles size={12} /></i>Available</span><span><i className="locked"><Lock size={12} /></i>Locked</span><span><i className="not-enough"><Coins size={12} /></i>Not Enough Points</span></nav>;
}

