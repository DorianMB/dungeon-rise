import { useState } from 'react';
import {
  ArrowDown, BookOpen, CheckCircle2, Coins, Compass, Crown, FlaskConical, Heart, HeartPulse, HeartPlus,
  Hourglass, Lock, PackageSearch, Shield, ShieldCheck, ShieldPlus, Sparkles, Sword, Swords, Timer,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TALENTS, TALENT_COUNT, TALENT_TOTAL_COST } from '../data/talents';
import type { TalentBranch, TalentDefinition } from '../game/models/player';
import { getTalentBonuses } from '../game/systems/progression/progression';

const BRANCHES: readonly { id: TalentBranch; name: string; icon: LucideIcon; color: string; tint: string }[] = [
  { id: 'offense', name: 'Offense', icon: Swords, color: '#DC7474', tint: '#342123' },
  { id: 'protection', name: 'Protection', icon: Shield, color: '#83ADDB', tint: '#203344' },
  { id: 'vitality', name: 'Vitality', icon: Heart, color: '#4DAE7B', tint: '#18362A' },
  { id: 'exploration', name: 'Exploration', icon: Compass, color: '#D4B46A', tint: '#30291B' },
];

const SPECIAL_ICONS: Readonly<Record<string, LucideIcon>> = {
  'quick-strikes': Timer,
  'boss-hunter': Crown,
  'opening-strike': Sword,
  'quick-strikes-ii': Timer,
  'keen-edge': Sword,
  'boss-hunter-2': Crown,
  'quick-strikes-3': Timer,
  brace: ShieldCheck,
  'boss-ward': ShieldCheck,
  intimidation: Hourglass,
  'veteran-guard': ShieldPlus,
  'iron-guard': ShieldPlus,
  'boss-ward-2': ShieldCheck,
  'intimidation-2': Hourglass,
  'potion-mastery': FlaskConical,
  'second-wind': HeartPulse,
  'resting-place': Heart,
  herbalist: FlaskConical,
  'greater-potion-mastery': FlaskConical,
  'second-wind-2': HeartPulse,
  endurance: HeartPlus,
  'swift-expeditions-i': Timer,
  appraiser: Coins,
  'treasure-hunter': Compass,
  'swift-expeditions-ii': Timer,
  scavenger: PackageSearch,
  'gold-hunter': Coins,
  'gold-hunter-2': Coins,
  'wisdom-mastery': BookOpen,
  'scavenger-2': PackageSearch,
};

type MobilePath = 'stats' | 'special' | 'rewards' | 'automation';

function talentIcon(talent: TalentDefinition): LucideIcon {
  if (talent.effect.type === 'stat') {
    if (talent.effect.stat === 'attack') return Swords;
    if (talent.effect.stat === 'defense') return Shield;
    return Heart;
  }
  return SPECIAL_ICONS[talent.id] ?? Sparkles;
}

function TalentNode({ talent, unlocked, availablePoints, branchColor, onUnlock }: {
  talent: TalentDefinition;
  unlocked: readonly string[];
  availablePoints: number;
  branchColor: string;
  onUnlock: (id: string) => boolean;
}) {
  const acquired = unlocked.includes(talent.id);
  const missingPrerequisites = talent.prerequisites.filter((id) => !unlocked.includes(id));
  const locked = missingPrerequisites.length > 0;
  const noPoints = !acquired && !locked && availablePoints < talent.cost;
  const state = acquired ? 'purchased' : locked ? 'locked' : noPoints ? 'no-points' : 'available';
  const Icon = talentIcon(talent);
  return <article className={`talent-v153-node ${state}`} style={{ '--node-accent': branchColor } as React.CSSProperties}>
    <div className="talent-v153-node-top">
      <Icon className="talent-v153-node-icon" aria-hidden="true" />
      <span className="talent-v153-node-state">
        {acquired ? <><CheckCircle2 />Purchased</> : locked ? <><Lock />Locked</> : noPoints ? <><Lock />Not Enough Points</> : <><Sparkles />Available</>}
      </span>
      {!acquired && <span className={`talent-v153-cost cost-${talent.cost}`}>{talent.cost} TP</span>}
    </div>
    <h4>{talent.name}</h4>
    <p className="talent-v153-description">{talent.description}</p>
    {locked && <p className="talent-v153-requirement">Requires {missingPrerequisites.map((id) => TALENTS.find((entry) => entry.id === id)?.name ?? id).join(', ')}</p>}
    {acquired ? <p className="talent-v153-purchased-effect"><CheckCircle2 />Effect active</p> : !locked && <button className="talent-v153-purchase" disabled={noPoints} onClick={() => { onUnlock(talent.id); }}>{noPoints ? 'Not Enough Points' : <>Purchase <span>· {talent.cost} TP</span></>}</button>}
  </article>;
}

function TalentPath({ title, talents, unlocked, availablePoints, branchColor, onUnlock, className = '' }: {
  title: string;
  talents: readonly TalentDefinition[];
  unlocked: readonly string[];
  availablePoints: number;
  branchColor: string;
  onUnlock: (id: string) => boolean;
  className?: string;
}) {
  return <section className={`talent-v153-path ${className}`}>
    <h3>{title}</h3>
    {talents.length === 0 ? <p className="talent-v153-empty">No talents on this path.</p> : talents.map((talent, index) => <div className="talent-v153-path-entry" key={talent.id}>
      {index > 0 && <div className={`talent-v153-connector ${unlocked.includes(talent.prerequisites[0] ?? '') ? 'connected' : ''}`} aria-hidden="true"><ArrowDown /></div>}
      <TalentNode talent={talent} unlocked={unlocked} availablePoints={availablePoints} branchColor={branchColor} onUnlock={onUnlock} />
    </div>)}
  </section>;
}

function branchStats(branchId: TalentBranch, bonuses: ReturnType<typeof getTalentBonuses>): Array<{ label: string; value: string }> {
  if (branchId === 'offense') return [
    { label: 'Personal Attack', value: `+${bonuses.attack}` },
    { label: 'Final Boss Attack', value: `+${bonuses.bossAttack}` },
    { label: 'Base Attack Interval', value: `−${Math.round(bonuses.attackIntervalReduction * 100)}%` },
  ];
  if (branchId === 'protection') return [
    { label: 'Personal Defense', value: `+${bonuses.defense}` },
    { label: 'Final Boss Reduction', value: `−${bonuses.bossDamageReduction}` },
    { label: 'Enemy Interval', value: `+${Math.round(bonuses.enemyAttackIntervalIncrease * 100)}%` },
  ];
  if (branchId === 'vitality') return [
    { label: 'Maximum HP', value: `+${bonuses.maxHp}` },
    { label: 'Potion Healing', value: `+${bonuses.potionHealing} HP` },
    { label: 'Victory Healing', value: `+${bonuses.victoryHealing} HP` },
  ];
  return [
    { label: 'Monster Gold', value: `+${Math.round(bonuses.goldRewardIncrease * 100)}%` },
    { label: 'Monster XP', value: `+${Math.round(bonuses.xpRewardIncrease * 100)}%` },
    { label: 'Bonus Loot Chance', value: `+${Math.round(bonuses.lootChanceIncrease * 100)}%` },
  ];
}

export function TalentTreeView({ level, availablePoints, unlocked, onUnlock, onBack }: {
  level: number;
  availablePoints: number;
  unlocked: readonly string[];
  onUnlock: (id: string) => boolean;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState<TalentBranch>('offense');
  const [mobilePath, setMobilePath] = useState<MobilePath>('stats');
  const branch = BRANCHES.find((entry) => entry.id === selected) ?? BRANCHES[0];
  const branchTalents = TALENTS.filter((talent) => talent.branch === selected);
  const root = branchTalents.find((talent) => talent.prerequisites.length === 0);
  const statsPath = branchTalents.filter((talent) => talent.path === 'stats' && talent !== root);
  const specialPath = branchTalents.filter((talent) => talent.path === 'special');
  const automationPath = branchTalents.filter((talent) => talent.path === 'automation');
  const exploration = selected === 'exploration';
  const specialLead = exploration ? specialPath.slice(0, 4) : specialPath;
  const rewardPath = exploration ? specialPath.slice(4) : [];
  const acquiredCount = branchTalents.filter((talent) => unlocked.includes(talent.id)).length;
  const invested = branchTalents.reduce((total, talent) => total + (unlocked.includes(talent.id) ? talent.cost : 0), 0);
  const totalInvested = TALENTS.reduce((total, talent) => total + (unlocked.includes(talent.id) ? talent.cost : 0), 0);
  const allAcquired = TALENTS.filter((talent) => unlocked.includes(talent.id)).length;
  const bonuses = getTalentBonuses(unlocked, TALENTS);
  const summary = branchStats(branch.id, bonuses);
  const BranchIcon = branch.icon;
  const mobileChoices: Array<{ id: MobilePath; label: string }> = exploration
    ? [{ id: 'stats', label: 'Stats' }, { id: 'rewards', label: 'Rewards' }, { id: 'automation', label: 'Automation' }]
    : [{ id: 'stats', label: branch.id === 'offense' ? 'Strength' : branch.id === 'protection' ? 'Defense' : 'Constitution' }, { id: 'special', label: 'Special' }];
  const changeBranch = (next: TalentBranch) => { setSelected(next); setMobilePath('stats'); };

  return <main className="talent-v153" style={{ '--branch-color': branch.color, '--branch-tint': branch.tint } as React.CSSProperties}>
    <header className="talent-v153-header">
      <div className="talent-v153-title"><Sparkles aria-hidden="true" /><div><h2>Talent Tree</h2><p>Level {level} · {allAcquired} / {TALENT_COUNT} talents purchased</p></div></div>
      <div className="talent-v153-available"><strong>{availablePoints}</strong><span>Available Talent Points</span></div>
    </header>

    <section className="talent-v153-overall" aria-label="Overall talent tree progress">
      <div><strong>Overall Progress</strong><span>{allAcquired} / {TALENT_COUNT} talents</span></div>
      <div className="talent-v153-progress-track"><i style={{ width: `${TALENT_COUNT > 0 ? allAcquired / TALENT_COUNT * 100 : 0}%` }} /></div>
      <small>{totalInvested} / {TALENT_TOTAL_COST} TP invested</small>
    </section>

    <nav className="talent-v153-branches" aria-label="Talent branches">
      {BRANCHES.map((item) => {
        const Icon = item.icon;
        const count = TALENTS.filter((talent) => talent.branch === item.id && unlocked.includes(talent.id)).length;
        const total = TALENTS.filter((talent) => talent.branch === item.id).length;
        return <button key={item.id} type="button" className={`talent-v153-branch-card ${selected === item.id ? 'selected' : ''}`} aria-pressed={selected === item.id} style={{ '--card-accent': item.color, '--card-tint': item.tint } as React.CSSProperties} onClick={() => changeBranch(item.id)}>
          <Icon aria-hidden="true" /><span className="talent-v153-branch-copy"><strong>{item.name}</strong><small>{count} / {total}</small><i><b style={{ width: `${total ? count / total * 100 : 0}%` }} /></i></span>
        </button>;
      })}
    </nav>

    <section className="talent-v153-branch-summary">
      <div className="talent-v153-summary-heading"><BranchIcon /><div><h3>{branch.name}</h3><span>{acquiredCount} / {branchTalents.length} talents purchased · {invested} / {branchTalents.reduce((sum, talent) => sum + talent.cost, 0)} TP invested</span></div></div>
      <div className="talent-v153-summary-stats">{summary.map((entry) => <div key={entry.label}><span>{entry.label}</span><strong>{entry.value}</strong></div>)}</div>
    </section>

    <section className="talent-v153-tree">
      <div className="talent-v153-tree-heading"><h3><BranchIcon />{branch.name} Pathways</h3><button className="secondary-button talent-v153-back" onClick={onBack}>Back to Town</button></div>
      {root && <div className="talent-v153-root"><span>Shared Root</span><TalentNode talent={root} unlocked={unlocked} availablePoints={availablePoints} branchColor={branch.color} onUnlock={onUnlock} /></div>}
      <nav className={`talent-v153-path-tabs ${exploration ? 'three-path-tabs' : ''}`} aria-label={`${branch.name} talent paths`}>
        {mobileChoices.map((choice) => <button key={choice.id} type="button" className={mobilePath === choice.id ? 'active' : ''} aria-pressed={mobilePath === choice.id} onClick={() => setMobilePath(choice.id)}>{choice.label}</button>)}
      </nav>
      <div className="talent-v153-columns">
        <TalentPath title={exploration ? 'Prosperity / Wisdom' : branch.id === 'offense' ? 'Strength' : branch.id === 'protection' ? 'Defense' : 'Constitution'} talents={statsPath} unlocked={unlocked} availablePoints={availablePoints} branchColor={branch.color} onUnlock={onUnlock} className={mobilePath === 'stats' ? 'mobile-active' : ''} />
        {exploration ? <section className={`talent-v153-path talent-v153-special-area ${mobilePath === 'rewards' || mobilePath === 'automation' ? 'mobile-active' : ''}`}>
          <h3>Special Talents</h3>
          <TalentPath title="Shared Special Chain" talents={specialLead} unlocked={unlocked} availablePoints={availablePoints} branchColor={branch.color} onUnlock={onUnlock} className="talent-v153-special-lead" />
          <div className="talent-v153-fork-label"><span />Swift Expeditions II branches into Rewards and Automation<span /></div>
          <div className="talent-v153-fork-columns">
            <TalentPath title="Rewards" talents={rewardPath} unlocked={unlocked} availablePoints={availablePoints} branchColor={branch.color} onUnlock={onUnlock} className={mobilePath === 'rewards' ? 'mobile-active' : ''} />
            <TalentPath title="Automation" talents={automationPath} unlocked={unlocked} availablePoints={availablePoints} branchColor={branch.color} onUnlock={onUnlock} className={mobilePath === 'automation' ? 'mobile-active' : ''} />
          </div>
        </section> : <TalentPath title="Special Talents" talents={specialPath} unlocked={unlocked} availablePoints={availablePoints} branchColor={branch.color} onUnlock={onUnlock} className={mobilePath === 'special' ? 'mobile-active' : ''} />}
      </div>
    </section>
  </main>;
}
