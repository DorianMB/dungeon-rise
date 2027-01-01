import { Check, Coins, Lock, Sparkles } from 'lucide-react';
import { LOOT_ITEMS } from '../../data/loot';
import type { TalentBranch } from '../../game/models/player';
import { TALENTS, TALENT_COUNT, TALENT_TOTAL_COST } from '../../data/talents';
import { getTalentBonuses } from '../../game/systems/progression/progression';
import { TALENT_BRANCHES, type TalentBranchPresentation } from './talentTreeModel';

const number = (value: number) => new Intl.NumberFormat('en-US').format(value);
const percent = (value: number) => `${Math.round(value * 100)}%`;

export function TalentOverallProgress({ unlocked }: { unlocked: readonly string[] }) {
  const acquired = TALENTS.filter((talent) => unlocked.includes(talent.id)).length;
  const spent = TALENTS.reduce((sum, talent) => sum + (unlocked.includes(talent.id) ? talent.cost : 0), 0);
  const progress = TALENT_COUNT ? acquired / TALENT_COUNT * 100 : 0;
  return <section className="talent-overall-card talent-overall-progress" aria-label="Overall talent tree progress">
    <header><strong>Overall Progress</strong><span>{acquired} / {TALENT_COUNT} talents</span></header><div className="talent-progress-track" role="progressbar" aria-label="Overall talent progress" aria-valuemin={0} aria-valuemax={TALENT_COUNT} aria-valuenow={acquired}><span style={{ width: `${progress}%` }} /></div><footer><span>{spent} TP invested</span><span>{TALENT_TOTAL_COST} TP total cost</span></footer>
  </section>;
}

export function TalentBranchSelector({ selected, unlocked, onSelect }: { selected: TalentBranch; unlocked: readonly string[]; onSelect: (branch: TalentBranch) => void }) {
  return <nav className="talent-branch-selector" aria-label="Talent branches">{TALENT_BRANCHES.map((branch) => {
    const Icon = branch.icon;
    const branchTalents = TALENTS.filter((talent) => talent.branch === branch.id);
    const acquired = branchTalents.filter((talent) => unlocked.includes(talent.id)).length;
    const progress = branchTalents.length ? acquired / branchTalents.length * 100 : 0;
    return <button key={branch.id} type="button" className={`talent-branch-button${selected === branch.id ? ' is-selected' : ''}`} style={{ '--branch-accent': branch.accent, '--branch-tint': branch.tint } as React.CSSProperties} aria-pressed={selected === branch.id} onClick={() => onSelect(branch.id)}>
      <Icon size={26} aria-hidden="true" /><span><strong>{branch.name}</strong><small>{acquired} / {branchTalents.length} talents</small><i aria-hidden="true"><b style={{ width: `${progress}%` }} /></i></span>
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
  const Icon = branch.icon;
  const talents = TALENTS.filter((talent) => talent.branch === branch.id);
  const acquired = talents.filter((talent) => unlocked.includes(talent.id)).length;
  const invested = talents.reduce((sum, talent) => sum + (unlocked.includes(talent.id) ? talent.cost : 0), 0);
  const rows = branchBonusRows(branch, unlocked);
  return <section className="talent-branch-summary" style={{ '--branch-accent': branch.accent, '--branch-tint': branch.tint } as React.CSSProperties}>
    <header><Icon size={24} aria-hidden="true" /><div><h2>{branch.name}</h2><span>{acquired} / {talents.length} talents · {invested} TP invested</span></div></header>
    <div className="talent-branch-bonuses">{rows.slice(0, 3).map((row) => <div key={row.label}><span>{row.label}</span><strong>{row.value}</strong></div>)}</div>
    <details className="talent-branch-more"><summary>All branch effects</summary><dl>{rows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl></details>
  </section>;
}

export function TalentLegend() {
  return <nav className="talent-legend" aria-label="Talent state legend"><span><i className="purchased"><Check size={12} /></i>Purchased</span><span><i className="available"><Sparkles size={12} /></i>Available</span><span><i className="locked"><Lock size={12} /></i>Locked</span><span><i className="not-enough"><Coins size={12} /></i>Not Enough Points</span></nav>;
}

export function findNextAvailableTalent(branch: TalentBranch, unlocked: readonly string[], availablePoints: number) {
  return TALENTS.find((talent) => talent.branch === branch && !unlocked.includes(talent.id) && talent.cost <= availablePoints && talent.prerequisites.every((id) => unlocked.includes(id)));
}

