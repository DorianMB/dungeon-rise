import { createElement } from 'react';
import { ArrowRight, Check, Lock, Sparkles } from 'lucide-react';
import type { CombatStats } from '../../game/models/combat';
import { LOOT_ITEMS } from '../../data/loot';
import { TALENTS } from '../../data/talents';
import type { TalentDefinition } from '../../game/models/player';
import { getTalentBonuses } from '../../game/systems/progression/progression';
import { Button } from '../ui';
import { getTalentIcon, TALENT_BRANCHES, talentEffectSummary, talentStatus } from './talentTreeModel';

const whole = (value: number) => new Intl.NumberFormat('en-US').format(value);
const percent = (value: number) => `${Math.round(value * 100)}%`;
function speedList(speeds: readonly number[]) { return speeds.map((speed) => `×${speed}`).join(' · '); }
function formatEffectComparison(talent: TalentDefinition, unlocked: readonly string[], calculateStats: (talentIds: readonly string[]) => CombatStats): { label: string; before: string; after: string; change?: string } | null {
  const isPurchased = unlocked.includes(talent.id);
  const nextIds = isPurchased ? unlocked : [...new Set([...unlocked, talent.id])];
  const current = getTalentBonuses(unlocked, TALENTS);
  const future = getTalentBonuses(nextIds, TALENTS);
  const effect = talent.effect;
  if (effect.type === 'stat') {
    const currentStats = calculateStats(unlocked);
    const futureStats = calculateStats(nextIds);
    const key = effect.stat;
    const label = key === 'maxHp' ? 'Effective Maximum HP' : key === 'attack' ? 'Effective Attack' : 'Effective Defense';
    const before = currentStats[key]; const after = futureStats[key]; const difference = after - before;
    return { label, before: whole(before), after: whole(after), change: difference === 0 ? undefined : `${difference > 0 ? '+' : '−'}${whole(Math.abs(difference))} ${key === 'maxHp' ? 'HP' : key === 'attack' ? 'ATK' : 'DEF'}` };
  }
  if (effect.type === 'attack-interval-reduction') {
    const before = calculateStats(unlocked).attackIntervalMs; const after = calculateStats(nextIds).attackIntervalMs; const difference = after - before;
    return { label: 'Effective Attack Interval', before: `${whole(before)} ms`, after: `${whole(after)} ms`, change: difference === 0 ? undefined : `${difference > 0 ? '+' : '−'}${whole(Math.abs(difference))} ms` };
  }
  if (effect.type === 'boss-attack') return { label: 'Final Boss Attack', before: `+${whole(current.bossAttack)}`, after: `+${whole(future.bossAttack)}` };
  if (effect.type === 'opening-strike') return { label: 'Opening Strike Damage', before: `+${whole(current.openingStrikeDamage)}`, after: `+${whole(future.openingStrikeDamage)}` };
  if (effect.type === 'first-hit-reduction') return { label: 'First Incoming Hit Reduction', before: `−${whole(current.firstHitReduction)}`, after: `−${whole(future.firstHitReduction)}` };
  if (effect.type === 'boss-damage-reduction') return { label: 'Final Boss Damage Reduction', before: `−${whole(current.bossDamageReduction)}`, after: `−${whole(future.bossDamageReduction)}` };
  if (effect.type === 'enemy-interval-increase') return { label: 'Enemy Attack Interval Increase', before: `+${percent(current.enemyAttackIntervalIncrease)}`, after: `+${percent(future.enemyAttackIntervalIncrease)}` };
  if (effect.type === 'regular-damage-reduction') return { label: 'Ordinary Monster / Miniboss Damage Reduction', before: `−${whole(current.regularDamageReduction)}`, after: `−${whole(future.regularDamageReduction)}` };
  if (effect.type === 'potion-healing') return { label: 'Health Potion Healing', before: `+${whole(current.potionHealing)} HP`, after: `+${whole(future.potionHealing)} HP` };
  if (effect.type === 'victory-healing') return { label: 'Victory Healing', before: `+${whole(current.victoryHealing)} HP`, after: `+${whole(future.victoryHealing)} HP` };
  if (effect.type === 'treasure-healing') return { label: 'Treasure Room Healing', before: `+${whole(current.treasureHealing)} HP`, after: `+${whole(future.treasureHealing)} HP` };
  if (effect.type === 'potion-price-reduction') return { label: 'Health Potion Price Reduction', before: `−${percent(current.potionPriceReduction)}`, after: `−${percent(future.potionPriceReduction)}` };
  if (effect.type === 'xp-reward-increase') return { label: 'Monster XP Bonus', before: `+${percent(current.xpRewardIncrease)}`, after: `+${percent(future.xpRewardIncrease)}` };
  if (effect.type === 'loot-sale-increase') return { label: 'Loot Sale Value', before: `+${percent(current.lootSaleIncrease)}`, after: `+${percent(future.lootSaleIncrease)}` };
  if (effect.type === 'loot-chance-increase') return { label: 'Bonus Loot Chance (percentage points)', before: `+${percent(current.lootChanceIncrease)}`, after: `+${percent(future.lootChanceIncrease)}` };
  if (effect.type === 'gold-reward-increase') return { label: 'Monster Gold Bonus', before: `+${percent(current.goldRewardIncrease)}`, after: `+${percent(future.goldRewardIncrease)}` };
  if (effect.type === 'combat-speed-unlock') return { label: 'Combat Speeds', before: speedList(current.combatSpeeds), after: speedList(future.combatSpeeds) };
  if (effect.type === 'treasure-item') {
    const count = (items: typeof current.treasureItems) => items.filter((item) => item.itemId === effect.itemId).reduce((sum, item) => sum + item.quantity, 0);
    const name = LOOT_ITEMS.find((item) => item.id === effect.itemId)?.name ?? effect.itemId;
    return { label: `${name} in Treasure Rooms`, before: `+${whole(count(current.treasureItems))}`, after: `+${whole(count(future.treasureItems))}` };
  }
  const unlockedNow = unlocked.includes(talent.id);
  return { label: talentEffectSummary(talent).replace(/^Unlocks /, ''), before: unlockedNow ? 'Unlocked' : 'Locked', after: unlockedNow ? 'Unlocked' : 'Unlocked' };
}

export function TalentDetailsPanel({ talent, unlocked, availablePoints, calculateStats, continuationTalents = [], onPurchase, onSelectPrerequisite, onSelectContinuation }: {
  talent: TalentDefinition | undefined;
  unlocked: readonly string[];
  availablePoints: number;
  calculateStats: (talentIds: readonly string[]) => CombatStats;
  continuationTalents?: readonly TalentDefinition[];
  onPurchase: (id: string) => boolean;
  onSelectPrerequisite: (talent: TalentDefinition) => void;
  onSelectContinuation?: (talent: TalentDefinition) => void;
}) {
  if (!talent) return <aside className="talent-details-panel"><div className="talent-details-empty"><Sparkles size={26} /><strong>Select a talent</strong><span>Choose a node to inspect its effect and prerequisites.</span></div></aside>;
  const status = talentStatus(talent, unlocked, availablePoints);
  const branch = TALENT_BRANCHES.find((entry) => entry.id === talent.branch) ?? TALENT_BRANCHES[0];
  const BranchIcon = branch.icon;
  const Icon = getTalentIcon(talent);
  const comparison = formatEffectComparison(talent, unlocked, calculateStats);
  const missingCount = Math.max(0, talent.cost - availablePoints);
  const prerequisiteStates = talent.prerequisites.map((id) => ({ id, definition: TALENTS.find((entry) => entry.id === id), satisfied: unlocked.includes(id) }));
  return <aside className="talent-details-panel" aria-labelledby="talent-detail-title" style={{ '--branch-accent': branch.accent, '--branch-tint': branch.tint } as React.CSSProperties}>
    <div className="talent-detail-scroll-content">
      <header className="talent-detail-heading"><span className="talent-detail-icon">{createElement(Icon, { size: 30 })}</span><div><small>{createElement(BranchIcon, { size: 14 })}{branch.name}</small><h2 id="talent-detail-title">{talent.name}</h2></div></header>
      <div className="talent-detail-state-row"><span className={`talent-state-badge state-${status}`}>{status === 'purchased' ? <Check size={14} /> : status === 'locked' ? <Lock size={14} /> : <Sparkles size={14} />}{status === 'not-enough-points' ? 'Not Enough Points' : status === 'purchased' ? 'Purchased · Effect Active' : status === 'locked' ? 'Locked' : 'Available'}</span><b>{talent.cost} TP</b></div>
      <section className="talent-detail-section"><h3>Description</h3><p>{talent.description}</p></section>
      {comparison && (status === 'purchased' ? <section className="talent-detail-effect talent-effect-active"><h3>Active Effect</h3><div><Check size={16} /><strong>Effect Active</strong><span>{talentEffectSummary(talent)}</span></div></section> : <section className="talent-detail-effect"><h3>Effect Preview</h3><div className="talent-effect-delta"><small>{comparison.label}</small><strong><span><small>Current</small>{comparison.before}</span><ArrowRight size={17} /><span><small>After Purchase</small>{comparison.after}</span></strong>{comparison.change && <b>{comparison.change}</b>}</div>{talent.effect.type.startsWith('automation-') && <p className="talent-automation-note">Unlocking this talent does not turn on the related user setting automatically.</p>}</section>)}
      <section className="talent-detail-section"><h3>Prerequisites</h3>{prerequisiteStates.length === 0 ? <p className="talent-no-prerequisites">No prerequisites.</p> : <ul className="talent-prerequisite-list">{prerequisiteStates.map(({ id, definition, satisfied }) => <li key={id}>{definition ? <button type="button" className={satisfied ? 'satisfied' : ''} onClick={() => onSelectPrerequisite(definition)}><span>{satisfied ? <Check size={14} /> : <Lock size={14} />}</span>{definition.name}<small>{satisfied ? 'Met' : 'Required'}</small></button> : <span className="talent-unknown-prerequisite"><Lock size={14} />Unknown prerequisite</span>}</li>)}</ul>}</section>
      {continuationTalents.length > 1 && <section className="talent-next-choices"><h3>Choose Your Next Talent</h3><p>Several talents follow this purchase. Choose a path to inspect next.</p>{continuationTalents.map((candidate) => { const CandidateIcon = getTalentIcon(candidate); const candidateStatus = talentStatus(candidate, unlocked, availablePoints); return <button type="button" key={candidate.id} onClick={() => onSelectContinuation?.(candidate)}>{createElement(CandidateIcon, { size: 19 })}<span><strong>{candidate.name}</strong><small>{talentEffectSummary(candidate)}</small></span><b>{candidate.cost} TP</b><em>{candidateStatus === 'not-enough-points' ? `Need ${candidate.cost - availablePoints}` : candidateStatus === 'available' ? 'Available' : candidateStatus === 'purchased' ? 'Purchased' : 'Locked'}</em></button>; })}</section>}
    </div>
    <footer className="talent-detail-purchase"><div className="talent-detail-points"><span>Available Talent Points</span><strong>{availablePoints} TP</strong></div>
      {status === 'purchased' ? <div className="talent-detail-purchased"><Check size={17} />Effect Active</div> : status === 'locked' ? <div className="talent-detail-explanation"><Lock size={16} />Purchase the listed prerequisites first.</div> : status === 'not-enough-points' ? <><div className="talent-detail-explanation">{talent.cost} TP required · {availablePoints} TP available ({missingCount} more needed)</div><Button variant="primary" disabled>Not Enough Talent Points</Button></> : <Button variant="primary" size="large" onClick={() => { onPurchase(talent.id); }}>Purchase Talent · {talent.cost} TP</Button>}
    </footer>
  </aside>;
}
