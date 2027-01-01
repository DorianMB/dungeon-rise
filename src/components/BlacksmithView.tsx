import { useMemo, useState } from 'react';
import { Anvil, ArrowLeft, ArrowRight, CheckCircle2, Coins, Hammer, Lock, Shield, Sparkles, Sword } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { EQUIPMENT } from '../data/equipment';
import { LOOT_ITEMS } from '../data/loot';
import { BLACKSMITH_MAX_RANK } from '../data/blacksmith';
import type { Inventory } from '../game/models/item';
import type { OwnedEquipment } from '../game/models/player';
import { formatEquipmentName, getEffectiveEquipmentStat, getEquipmentTrophyRequirement, getEquipmentUpgradeCost, getEquipmentUpgradeRank, getEquipmentUpgradeStatDetails, isUpgradeableEquipment } from '../game/systems/blacksmith/blacksmith';

const number = (value: number) => new Intl.NumberFormat('en-US').format(value);
export function BlacksmithView({ gold, owned, ranks, inventory, weaponId, armorId, canUse, onUpgrade, onBack }: {
  gold: number; owned: OwnedEquipment[]; ranks: Readonly<Record<string, number>>; inventory: Inventory; weaponId: string; armorId: string;
  canUse: boolean; onUpgrade: (itemId: string, targetRank: number) => boolean; onBack: () => void;
}) {
  const [tab, setTab] = useState<'weapon' | 'armor'>('weapon');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const items = useMemo(() => owned.map((entry) => EQUIPMENT.find((item) => item.id === entry.itemId)).filter((item): item is (typeof EQUIPMENT)[number] => Boolean(item && item.slot === tab && isUpgradeableEquipment(item))).sort((a, b) => Number(b.id === weaponId || b.id === armorId) - Number(a.id === weaponId || a.id === armorId)), [owned, tab, weaponId, armorId]);
  const selected = items.find((item) => item?.id === selectedId) ?? items[0];
  const rank = selected ? getEquipmentUpgradeRank(ranks, selected.id) : 0;
  const nextRank = rank + 1;
  const cost = selected && nextRank <= BLACKSMITH_MAX_RANK ? getEquipmentUpgradeCost(selected, nextRank) : null;
  const requirement = selected ? getEquipmentTrophyRequirement(selected.id) : null;
  const trophy = requirement ? LOOT_ITEMS.find((item) => item.id === requirement.trophyId) : undefined;
  const trophyOwned = requirement ? inventory.find((entry) => entry.itemId === requirement.trophyId)?.quantity ?? 0 : 0;
  const dungeonName = requirement ? DUNGEONS.find((item) => item.id === requirement.sourceDungeonId)?.name ?? requirement.sourceDungeonId : '';
  const currentStat = selected ? getEffectiveEquipmentStat(selected.statBonus, rank) : 0;
  const nextDetails = selected && rank < BLACKSMITH_MAX_RANK ? getEquipmentUpgradeStatDetails(selected.statBonus, nextRank) : null;
  const nextStat = nextDetails?.effectiveStat ?? currentStat;
  const equippedId = selected?.slot === 'weapon' ? weaponId : armorId;
  const canUpgrade = Boolean(selected && cost && canUse && gold >= cost.gold && trophyOwned >= cost.trophyCount);
  const missingResources = cost ? [
    ...(gold < cost.gold ? [`Missing ${number(cost.gold - gold)} Gold`] : []),
    ...(trophyOwned < cost.trophyCount ? [`Missing ${number(cost.trophyCount - trophyOwned)} ${trophy?.name ?? 'trophy'}`] : []),
  ] : [];
  const statName = selected?.slot === 'weapon' ? 'Attack' : 'Defense';
  const nextBonus = nextDetails?.nominalBonusPercent ?? 0;

  return <main className="blacksmith-page">
    <header className="blacksmith-header"><div><span className="blacksmith-eyebrow"><Anvil size={16}/>TOWN WORKSHOP</span><h1>Blacksmith</h1><p>Temper your equipment with trophies from conquered dungeons.</p></div><button className="blacksmith-back" onClick={onBack}><ArrowLeft size={17}/>Back to Town</button></header>
    <div className="blacksmith-layout">
      <section className="blacksmith-equipment-list"><div className="blacksmith-tabs"><button className={tab === 'weapon' ? 'active' : ''} onClick={() => { setTab('weapon'); setSelectedId(null); }}><Sword size={17}/>Weapons</button><button className={tab === 'armor' ? 'active' : ''} onClick={() => { setTab('armor'); setSelectedId(null); }}><Shield size={17}/>Armor</button></div>
        {items.length ? <div className="blacksmith-item-list">{items.map((item) => { if (!item) return null; const itemRank = getEquipmentUpgradeRank(ranks, item.id); const active = selected?.id === item.id; return <button key={item.id} className={`blacksmith-item ${active ? 'selected' : ''}`} onClick={() => setSelectedId(item.id)}><span className="blacksmith-item-icon">{item.slot === 'weapon' ? <Sword/> : <Shield/>}</span><span className="blacksmith-item-copy"><strong>{formatEquipmentName(item, ranks)}</strong><small>{getEffectiveEquipmentStat(item.statBonus, itemRank)} {item.slot === 'weapon' ? 'Attack' : 'Defense'}{item.id === equippedId ? ' · Equipped' : ''}</small></span><b>+{itemRank}</b></button>; })}</div> : <div className="blacksmith-empty">No owned {tab === 'weapon' ? 'weapons' : 'armor'} can be upgraded yet.</div>}
      </section>
      <section className={`blacksmith-detail ${rank >= BLACKSMITH_MAX_RANK ? 'max-rank-panel' : ''}`}>{selected ? <><div className="blacksmith-item-hero"><span>{selected.slot === 'weapon' ? <Sword/> : <Shield/>}</span><div><small>{selected.slot === 'weapon' ? 'WEAPON' : 'ARMOR'}{selected.id === equippedId ? ' · EQUIPPED' : ''}</small><h2>{formatEquipmentName(selected, ranks)}</h2></div></div><div className="blacksmith-rank-heading"><span>Upgrade Rank</span><strong>+{rank} {rank < BLACKSMITH_MAX_RANK && <><ArrowRight size={15}/> +{nextRank}</>}</strong>{rank >= BLACKSMITH_MAX_RANK && <b className="blacksmith-max-rank-badge"><CheckCircle2 size={15}/>Max Rank</b>}</div><div className="blacksmith-rank-track" aria-label={`Upgrade rank ${rank} of ${BLACKSMITH_MAX_RANK}`}>{Array.from({ length: BLACKSMITH_MAX_RANK }, (_, index) => { const segmentRank = index + 1; const isFinal = segmentRank === BLACKSMITH_MAX_RANK; const stateClass = rank >= segmentRank ? 'filled' : isFinal && rank === BLACKSMITH_MAX_RANK - 1 ? 'available' : isFinal ? 'locked' : ''; return <span className={`blacksmith-rank-segment ${stateClass} ${isFinal ? 'final-rank-segment' : ''}`} key={segmentRank} title={`Rank +${segmentRank}`}>{isFinal && (rank >= segmentRank ? <CheckCircle2 size={14}/> : rank === segmentRank - 1 ? <Sparkles size={14}/> : <Lock size={12}/>) }<small>+{segmentRank}</small></span>; })}</div>
        {rank < BLACKSMITH_MAX_RANK ? <div className={`blacksmith-stat-preview ${rank === BLACKSMITH_MAX_RANK - 1 ? 'final-upgrade-banner' : ''}`}>{rank === BLACKSMITH_MAX_RANK - 1 && <div className="blacksmith-final-label"><Sparkles size={20}/>Final Upgrade</div>}<div><small>Current {statName}</small><strong>{number(currentStat)}</strong></div><ArrowRight/><div><small>After Upgrade</small><strong>{number(nextStat)}</strong></div><b className="blacksmith-stat-gain">+{number(nextStat - currentStat)} {statName === 'Attack' ? 'ATK' : 'DEF'}</b><span className="blacksmith-nominal-bonus">Nominal Upgrade Bonus: +{nextBonus}%</span>{nextDetails?.minimumApplied && <span className="blacksmith-minimum-note">Minimum stat increase applied.</span>}</div> : <div className="blacksmith-final-stat"><small>Final {statName}</small><strong>{number(currentStat)} {statName}</strong></div>}
        {rank >= BLACKSMITH_MAX_RANK ? <div className="blacksmith-max"><CheckCircle2/>Maximum rank reached</div> : <><div className="blacksmith-costs"><h3>{rank === BLACKSMITH_MAX_RANK - 1 ? 'Final Upgrade Cost' : 'Upgrade Materials'}</h3><div><span><Coins/>Gold</span><strong className={gold < (cost?.gold ?? 0) ? 'missing' : ''}>{number(cost?.gold ?? 0)} <small>/ {number(gold)}</small></strong></div><div><span><Anvil/>{trophy?.name ?? 'Boss Trophy'}</span><strong className={trophyOwned < (cost?.trophyCount ?? 0) ? 'missing' : ''}>{cost?.trophyCount ?? 0} <small>/ {trophyOwned}</small></strong></div><p>Earn this trophy in <b>{dungeonName}</b>.</p></div>{!canUse && <p className="blacksmith-blocked">The Blacksmith is unavailable during an expedition or automated run.</p>}<button className={`blacksmith-upgrade-button ${rank === BLACKSMITH_MAX_RANK - 1 ? 'final-upgrade-button' : ''}`} disabled={!canUpgrade} onClick={() => onUpgrade(selected.id, nextRank)}><Hammer size={18}/>{gold < (cost?.gold ?? 0) ? 'Not Enough Gold' : trophyOwned < (cost?.trophyCount ?? 0) ? `Need ${cost?.trophyCount ?? 0} ${trophy?.name ?? 'trophy'}` : `Upgrade to +${nextRank}`}</button>{missingResources.length > 0 && <p className="blacksmith-missing-reasons">{missingResources.join(' · ')}</p>}</>}</> : <div className="blacksmith-empty detail-empty"><Anvil size={36}/><strong>Select equipment to inspect its upgrade.</strong></div>}</section>
    </div>
  </main>;
}
