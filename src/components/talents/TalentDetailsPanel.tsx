import { ArrowRight, Check, Lock, Sparkles } from 'lucide-react';
import { LOOT_ITEMS } from '../../data/loot';
import { TALENTS } from '../../data/talents';
import type { TalentDefinition } from '../../game/models/player';
import { getTalentBonuses } from '../../game/systems/progression/progression';
import { Button } from '../ui';
import { getTalentIcon, TALENT_BRANCHES, talentStatus } from './talentTreeModel';

const whole = (value: number) => new Intl.NumberFormat('en-US').format(value);
const percent = (value: number) => `${Math.round(value * 100)}%`;
function speedList(speeds: readonly number[]) { return speeds.map((speed) => `×${speed}`).join(' · '); }
function formatEffectComparison(talent: TalentDefinition, unlocked: readonly string[]): { label: string; before: string; after: string } | null {
  const current = getTalentBonuses(unlocked, TALENTS);
  const future = getTalentBonuses([...unlocked, talent.id], TALENTS);
  const effect = talent.effect;
  if (effect.type === 'stat') {
    const label = effect.stat === 'maxHp' ? 'Maximum HP' : effect.stat === 'attack' ? 'Attack' : 'Defense';
    const value = (amount: number) => `+${whole(amount)}`;
    return { label, before: value(current[effect.stat]), after: value(future[effect.stat]) };
  }
  if (effect.type === 'attack-interval-reduction') return { label: 'Base attack interval reduction', before: `−${percent(current.attackIntervalReduction)}`, after: `−${percent(future.attackIntervalReduction)}` };
  if (effect.type === 'boss-attack') return { label: 'Final boss Attack', before: `+${whole(current.bossAttack)}`, after: `+${whole(future.bossAttack)}` };
  if (effect.type === 'opening-strike') return { label: 'Opening strike damage', before: `+${whole(current.openingStrikeDamage)}`, after: `+${whole(future.openingStrikeDamage)}` };
  if (effect.type === 'first-hit-reduction') return { label: 'First incoming hit reduction', before: `−${whole(current.firstHitReduction)}`, after: `−${whole(future.firstHitReduction)}` };
  if (effect.type === 'boss-damage-reduction') return { label: 'Final boss damage reduction', before: `−${whole(current.bossDamageReduction)}`, after: `−${whole(future.bossDamageReduction)}` };
  if (effect.type === 'enemy-interval-increase') return { label: 'Enemy attack interval increase', before: `+${percent(current.enemyAttackIntervalIncrease)}`, after: `+${percent(future.enemyAttackIntervalIncrease)}` };
  if (effect.type === 'regular-damage-reduction') return { label: 'Ordinary monster / miniboss damage reduction', before: `−${whole(current.regularDamageReduction)}`, after: `−${whole(future.regularDamageReduction)}` };
  if (effect.type === 'potion-healing') return { label: 'Health Potion healing', before: `+${whole(current.potionHealing)} HP`, after: `+${whole(future.potionHealing)} HP` };
  if (effect.type === 'victory-healing') return { label: 'Victory healing', before: `+${whole(current.victoryHealing)} HP`, after: `+${whole(future.victoryHealing)} HP` };
  if (effect.type === 'treasure-healing') return { label: 'Treasure room healing', before: `+${whole(current.treasureHealing)} HP`, after: `+${whole(future.treasureHealing)} HP` };
  if (effect.type === 'potion-price-reduction') return { label: 'Health Potion price reduction', before: `−${percent(current.potionPriceReduction)}`, after: `−${percent(future.potionPriceReduction)}` };
  if (effect.type === 'xp-reward-increase') return { label: 'Monster XP bonus', before: `+${percent(current.xpRewardIncrease)}`, after: `+${percent(future.xpRewardIncrease)}` };
  if (effect.type === 'loot-sale-increase') return { label: 'Loot sale value', before: `+${percent(current.lootSaleIncrease)}`, after: `+${percent(future.lootSaleIncrease)}` };
  if (effect.type === 'loot-chance-increase') return { label: 'Bonus loot chance', before: `+${percent(current.lootChanceIncrease)}`, after: `+${percent(future.lootChanceIncrease)}` };
  if (effect.type === 'gold-reward-increase') return { label: 'Monster Gold bonus', before: `+${percent(current.goldRewardIncrease)}`, after: `+${percent(future.goldRewardIncrease)}` };
  if (effect.type === 'combat-speed-unlock') return { label: 'Combat speeds unlocked', before: speedList(current.combatSpeeds), after: speedList(future.combatSpeeds) };
  if (effect.type === 'treasure-item') {
    const count = (items: typeof current.treasureItems) => items.filter((item) => item.itemId === effect.itemId).reduce((sum, item) => sum + item.quantity, 0);
    const name = LOOT_ITEMS.find((item) => item.id === effect.itemId)?.name ?? effect.itemId;
    return { label: `${name} in treasure rooms`, before: `+${whole(count(current.treasureItems))}`, after: `+${whole(count(future.treasureItems))}` };
  }
  return null;
}

export function TalentDetailsPanel({ talent, unlocked, availablePoints, onPurchase, onSelectPrerequisite }: {
  talent: TalentDefinition | undefined;
  unlocked: readonly string[];
  availablePoints: number;
  onPurchase: (id: string) => boolean;
  onSelectPrerequisite: (talent: TalentDefinition) => void;
}) {
  if (!talent) return <aside className="talent-details-panel"><div className="talent-details-empty"><Sparkles size={26} /><strong>Select a talent</strong><span>Choose a node to inspect its effect and prerequisites.</span></div></aside>;
  const status = talentStatus(talent, unlocked, availablePoints);
  const branch = TALENT_BRANCHES.find((entry) => entry.id === talent.branch) ?? TALENT_BRANCHES[0];
  const BranchIcon = branch.icon;
  const Icon = getTalentIcon(talent);
  const delta = formatEffectComparison(talent, unlocked);
  const missingCount = Math.max(0, talent.cost - availablePoints);
  return <aside className="talent-details-panel" aria-labelledby="talent-detail-title">
    <header className="talent-detail-heading"><span className="talent-detail-icon" style={{ color: branch.accent, background: branch.tint }}><Icon size={28} /></span><div><small><BranchIcon size={14} />{branch.name}</small><h2 id="talent-detail-title">{talent.name}</h2></div></header>
    <div className="talent-detail-state-row"><span className={`talent-state-badge state-${status}`}>{status === 'purchased' ? <Check size={14} /> : status === 'locked' ? <Lock size={14} /> : <Sparkles size={14} />}{status === 'not-enough-points' ? 'Not Enough Points' : status === 'purchased' ? 'Purchased · Effect Active' : status === 'locked' ? 'Locked' : 'Available'}</span><b>{talent.cost} TP</b></div>
    <section className="talent-detail-section"><h3>Description</h3><p>{talent.description}</p></section>
    <section className="talent-detail-effect"><h3>Effect</h3><p>{talent.description}</p>{delta && <div className="talent-effect-delta"><small>{delta.label}</small><strong>{delta.before}<ArrowRight size={15} />{delta.after}</strong></div>}{talent.effect.type.startsWith('automation-') && <p className="talent-automation-note">Unlocks an existing automation system. Its settings and actions remain governed by their current rules.</p>}</section>
    <section className="talent-detail-section"><h3>Prerequisites</h3>{talent.prerequisites.length === 0 ? <p className="talent-no-prerequisites">No prerequisites.</p> : <ul className="talent-prerequisite-list">{talent.prerequisites.map((id) => { const prerequisite = TALENTS.find((entry) => entry.id === id); if (!prerequisite) return <li key={id}><Lock size={14} />Unknown prerequisite</li>; const satisfied = unlocked.includes(id); return <li key={id}><button type="button" className={satisfied ? 'satisfied' : ''} onClick={() => onSelectPrerequisite(prerequisite)}><span>{satisfied ? <Check size={14} /> : <Lock size={14} />}</span>{prerequisite.name}<small>{satisfied ? 'Met' : 'Required'}</small></button></li>; })}</ul>}</section>
    <div className="talent-detail-points"><span>Available Talent Points</span><strong>{availablePoints} TP</strong></div>
    {status === 'purchased' ? <div className="talent-detail-purchased"><Check size={17} />Effect Active</div> : status === 'locked' ? <div className="talent-detail-explanation"><Lock size={16} />Purchase the listed prerequisites first.</div> : status === 'not-enough-points' ? <><div className="talent-detail-explanation">{talent.cost} TP required · {availablePoints} TP available ({missingCount} more needed)</div><Button variant="primary" disabled>Not Enough Talent Points</Button></> : <Button variant="primary" size="large" onClick={() => { onPurchase(talent.id); }}>Purchase Talent · {talent.cost} TP</Button>}
  </aside>;
}
