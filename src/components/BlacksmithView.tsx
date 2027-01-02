import { Fragment, useEffect, useMemo, useState } from 'react';
import { Anvil, ArrowRight, CheckCircle2, Coins, Hammer, Lock, Shield, Sparkles, Sword, Trophy } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { EQUIPMENT } from '../data/equipment';
import { PLAYER } from '../data/player';
import { TALENTS } from '../data/talents';
import { LOOT_ITEMS } from '../data/loot';
import { BLACKSMITH_MAX_RANK } from '../data/blacksmith';
import type { Inventory } from '../game/models/item';
import type { OwnedEquipment } from '../game/models/player';
import { formatEquipmentName, getEffectiveEquipmentStat, getEquipmentTrophyRequirement, getEquipmentUpgradeCost, getEquipmentUpgradeRank, getEquipmentUpgradeStatDetails, isUpgradeableEquipment } from '../game/systems/blacksmith/blacksmith';
import { PageHeader, Tabs, Tooltip } from './ui';
import { ItemFilters, ItemVisual } from './items/ItemComponents';
import { useExpeditionStore } from '../stores/expeditionStore';
import { calculatePlayerStats } from '../game/formulas/stats';
import { getTalentBonuses } from '../game/systems/progression/progression';
import { getTalismanBonuses } from '../game/systems/talisman/legendaryTalismans';

const number = (value: number) => new Intl.NumberFormat('en-US').format(value);
type BlacksmithFilter = 'All' | 'Upgrade Available';
export function BlacksmithView({ gold, owned, ranks, inventory, weaponId, armorId, canUse, onUpgrade, onBack }: {
  gold: number; owned: OwnedEquipment[]; ranks: Readonly<Record<string, number>>; inventory: Inventory; weaponId: string; armorId: string;
  canUse: boolean; onUpgrade: (itemId: string, targetRank: number) => boolean; onBack: () => void;
}) {
  const preferences = useExpeditionStore((state) => state.uiPreferences.blacksmith);
  const updateUiPreferences = useExpeditionStore((state) => state.updateUiPreferences);
  const unlockedTalents = useExpeditionStore((state) => state.unlockedTalents);
  const discoveredTalismanIds = useExpeditionStore((state) => state.discoveredTalismanIds);
  const talismanBonuses = getTalismanBonuses(discoveredTalismanIds);
  const talentBonuses = getTalentBonuses(unlockedTalents, TALENTS);
  const [tab, setTab] = useState<'weapon' | 'armor'>(preferences.tab);
  const [filter, setFilter] = useState<BlacksmithFilter>(preferences.filter);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const allItems = useMemo(() => owned.flatMap((entry) => { const item = EQUIPMENT.find((definition) => definition.id === entry.itemId); return item && item.slot === tab ? [item] : []; }).sort((a, b) => Number(b.id === weaponId || b.id === armorId) - Number(a.id === weaponId || a.id === armorId)), [owned, tab, weaponId, armorId]);
  const equippedId = tab === 'weapon' ? weaponId : armorId;
  const isActuallyUpgradable = (item: (typeof EQUIPMENT)[number]) => {
    const rank = getEquipmentUpgradeRank(ranks, item.id); const nextCost = getEquipmentUpgradeCost(item, rank + 1); const requirement = getEquipmentTrophyRequirement(item.id);
    const trophyOwned = requirement ? inventory.find((entry) => entry.itemId === requirement.trophyId)?.quantity ?? 0 : 0;
    return canUse && isUpgradeableEquipment(item) && rank < BLACKSMITH_MAX_RANK && nextCost !== null && gold >= nextCost.gold && trophyOwned >= nextCost.trophyCount;
  };
  const items = filter === 'All' ? allItems : allItems.filter(isActuallyUpgradable);
  useEffect(() => {
    setSelectedId((current) => items.some((item) => item.id === current) ? current : items[0]?.id ?? null);
  }, [items]);
  const selected = items.find((item) => item.id === selectedId) ?? items[0];
  const rank = selected ? getEquipmentUpgradeRank(ranks, selected.id) : 0;
  const nextRank = rank + 1;
  const upgradeable = selected ? isUpgradeableEquipment(selected) : false;
  const cost = selected && upgradeable && rank < BLACKSMITH_MAX_RANK ? getEquipmentUpgradeCost(selected, nextRank) : null;
  const requirement = selected ? getEquipmentTrophyRequirement(selected.id) : null;
  const trophy = requirement ? LOOT_ITEMS.find((item) => item.id === requirement.trophyId) : undefined;
  const trophyOwned = requirement ? inventory.find((entry) => entry.itemId === requirement.trophyId)?.quantity ?? 0 : 0;
  const dungeonName = requirement ? DUNGEONS.find((item) => item.id === requirement.sourceDungeonId)?.name ?? requirement.sourceDungeonId : '';
  const currentStat = selected ? getEffectiveEquipmentStat(selected.statBonus, rank) : 0;
  const nextDetails = selected && cost ? getEquipmentUpgradeStatDetails(selected.statBonus, nextRank) : null;
  const nextStat = nextDetails?.effectiveStat ?? currentStat;
  const characterStatsAtCurrentRank = selected ? calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: selected.slot === 'weapon' ? selected.id : weaponId, equippedArmorId: selected.slot === 'armor' ? selected.id : armorId }, EQUIPMENT, talentBonuses, {}, ranks, talismanBonuses) : null;
  const characterStatsAfterUpgrade = selected && nextDetails ? calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: selected.slot === 'weapon' ? selected.id : weaponId, equippedArmorId: selected.slot === 'armor' ? selected.id : armorId }, EQUIPMENT, talentBonuses, {}, { ...ranks, [selected.id]: nextRank }, talismanBonuses) : characterStatsAtCurrentRank;
  const currentCharacterValue = selected && characterStatsAtCurrentRank ? selected.slot === 'weapon' ? characterStatsAtCurrentRank.attack : characterStatsAtCurrentRank.defense : 0;
  const nextCharacterValue = selected && characterStatsAfterUpgrade ? selected.slot === 'weapon' ? characterStatsAfterUpgrade.attack : characterStatsAfterUpgrade.defense : 0;
  const statName = selected?.slot === 'weapon' ? 'Attack' : 'Defense';
  const canUpgrade = Boolean(selected && cost && canUse && gold >= cost.gold && trophyOwned >= cost.trophyCount);
  const missingResources = selected && upgradeable && rank < BLACKSMITH_MAX_RANK ? [
    ...(!canUse ? ['Blacksmith is unavailable during an expedition or automated run'] : []),
    ...(gold < (cost?.gold ?? 0) ? [`Missing ${number((cost?.gold ?? 0) - gold)} Gold`] : []),
    ...(trophyOwned < (cost?.trophyCount ?? 0) ? [`Missing ${number((cost?.trophyCount ?? 0) - trophyOwned)} ${trophy?.name ?? 'trophy'}`] : []),
  ] : [];
  const tabs = [{ id: 'weapon', label: 'Weapons', icon: Sword }, { id: 'armor', label: 'Armor', icon: Shield }];
  return <main className="blacksmith-v163">
    <PageHeader icon={Anvil} title="Blacksmith" description="Temper your equipment with trophies from conquered dungeons." onBack={onBack} />
    <div className="blacksmith-layout-v163">
      <section className="blacksmith-list-panel"><header><h2>Owned Equipment</h2><span>{items.length} {tab === 'weapon' ? 'weapons' : 'armor pieces'}</span></header><Tabs label="Equipment type" items={tabs} value={tab} onChange={(value) => { const next = value as 'weapon' | 'armor'; setTab(next); updateUiPreferences((current) => ({ ...current, blacksmith: { ...current.blacksmith, tab: next } })); setSelectedId(null); }} /><ItemFilters label="Blacksmith equipment filter" value={filter} options={['All', 'Upgrade Available']} onChange={(value) => { setFilter(value); updateUiPreferences((current) => ({ ...current, blacksmith: { ...current.blacksmith, filter: value } })); setSelectedId(null); }} />
        <div className="blacksmith-item-list-v163">{items.map((item) => { const itemRank = getEquipmentUpgradeRank(ranks, item.id); const active = selected?.id === item.id; const isEquipped = item.id === equippedId; const Icon = item.slot === 'weapon' ? Sword : Shield; return <button type="button" key={item.id} className={`blacksmith-item-v163${active ? ' selected' : ''}${isEquipped ? ' equipped' : ''}`} aria-pressed={active} onClick={() => setSelectedId(item.id)}><ItemVisual icon={Icon} color={item.slot === 'weapon' ? '#9db4c9' : '#c4a47a'} background={item.slot === 'weapon' ? '#29323d' : '#393027'} size={23} artCategory="equipment" assetId={item.id} /><span><strong>{formatEquipmentName(item, ranks)}</strong><small>{number(getEffectiveEquipmentStat(item.statBonus, itemRank))} {item.slot === 'weapon' ? 'ATK' : 'DEF'}</small></span><b className="forge-rank">+{itemRank}</b>{isEquipped && <span className="equipped-label"><CheckCircle2 size={13} />Equipped</span>}</button>; })}</div>
        {items.length === 0 && <div className="blacksmith-list-empty"><Anvil size={27} /><strong>{filter === 'Upgrade Available' ? 'No upgrades available' : `No owned ${tab === 'weapon' ? 'weapons' : 'armor'}`}</strong><span>{filter === 'Upgrade Available' ? 'Items must have a valid next rank and all required materials.' : 'Purchase equipment at the Merchant to add it here.'}</span></div>}
      </section>
      <section className={`blacksmith-detail-panel${rank >= BLACKSMITH_MAX_RANK ? ' max-rank-panel' : ''}`}>{selected ? <>
        <div className="blacksmith-item-hero-v163"><ItemVisual icon={selected.slot === 'weapon' ? Sword : Shield} color={selected.slot === 'weapon' ? '#9db4c9' : '#c4a47a'} background={selected.slot === 'weapon' ? '#29323d' : '#393027'} size={56} className="blacksmith-detail-art" artCategory="equipment" assetId={selected.id} /><div><small>{selected.slot === 'weapon' ? 'WEAPON' : 'ARMOR'}{selected.id === equippedId ? ' Â· EQUIPPED' : ''}</small><h2>{formatEquipmentName(selected, ranks)}</h2><span>{isUpgradeableEquipment(selected) ? 'Blacksmith equipment' : 'Starting equipment'}</span></div></div>
        {!upgradeable ? <div className="blacksmith-not-upgradeable"><Lock size={19} /><span><strong>No upgrade path</strong>This equipment is not eligible for Blacksmith upgrades.</span></div> : <>
          <div className="blacksmith-rank-heading-v163"><span>Upgrade Rank</span><strong>+{rank} {rank < BLACKSMITH_MAX_RANK && <><ArrowRight size={15} /> +{nextRank}</>}</strong>{rank >= BLACKSMITH_MAX_RANK && <b className="blacksmith-max-rank-badge"><CheckCircle2 size={15} />Max Rank</b>}</div>
          <div className="blacksmith-rank-track-v163" aria-label={`Upgrade rank ${rank} of ${BLACKSMITH_MAX_RANK}`}>{Array.from({ length: BLACKSMITH_MAX_RANK }, (_, index) => { const value = index + 1; const final = value === BLACKSMITH_MAX_RANK; const state = rank >= value ? 'filled' : value === rank + 1 ? 'available' : ''; const rankStat = getEffectiveEquipmentStat(selected.statBonus, value); const previousStat = getEffectiveEquipmentStat(selected.statBonus, value - 1); const rankCost = getEquipmentUpgradeCost(selected, value); const rankState = rank >= value ? (final ? 'Max Rank' : 'Completed') : value === rank + 1 ? 'Next Rank' : 'Locked'; const rankTip = `${rankState} Â· Rank +${value}\n${statName}: ${number(rankStat)} (+${number(rankStat - previousStat)})${rankCost ? `\nCost: ${number(rankCost.gold)} Gold Â· ${number(rankCost.trophyCount)} ${trophy?.name ?? 'Boss Trophy'}` : ''}`; return <Fragment key={value}><Tooltip content={rankTip} label={`Rank plus ${value}: ${rankState}`}><span className={`forge-rank-node ${state}${final ? ' final' : ''}`}>{rank >= value ? <CheckCircle2 size={18} aria-hidden="true" /> : final ? <Sparkles size={18} aria-hidden="true" /> : null}<small>+{value}</small></span></Tooltip>{value < BLACKSMITH_MAX_RANK && <span className={`forge-rank-connector${rank > value ? ' is-complete' : ''}`} aria-hidden="true" />}</Fragment>; })}</div>
          {rank < BLACKSMITH_MAX_RANK ? <div className="blacksmith-stat-preview-v163"><div><small>Current {statName}</small><strong>{number(currentStat)}</strong></div><ArrowRight size={21} /><div><small>After Upgrade</small><strong>{number(nextStat)}</strong></div>{nextDetails && <b>+{number(nextStat - currentStat)} {selected.slot === 'weapon' ? 'ATK' : 'DEF'}</b>}{nextDetails && <small className="blacksmith-minimum-note">Character {statName}: {number(currentCharacterValue)} → {number(nextCharacterValue)} ({nextCharacterValue >= currentCharacterValue ? '+' : ''}{number(nextCharacterValue - currentCharacterValue)})</small>}{nextDetails?.minimumApplied && <small className="blacksmith-minimum-note">Minimum stat increase applied.</small>}</div> : <div className="blacksmith-final-stat-v163"><Sparkles size={21} /><span><small>Final {statName}</small><strong>{number(currentStat)} {statName}</strong></span></div>}
          {rank < BLACKSMITH_MAX_RANK && <section className="blacksmith-materials-v163"><h3>Required Materials</h3><div className={gold >= (cost?.gold ?? 0) ? 'enough' : 'missing'}><span><Coins size={18} />Gold</span><strong>{number(gold)} / {number(cost?.gold ?? 0)}</strong></div><div className={trophyOwned >= (cost?.trophyCount ?? 0) ? 'enough' : 'missing'}><span><Trophy size={18} /><Tooltip content={dungeonName ? `${trophy?.name ?? 'Boss Trophy'} · Earned in ${dungeonName}` : trophy?.name ?? 'Boss Trophy'} label="Boss trophy source">{trophy?.name ?? 'Boss Trophy'}</Tooltip></span><strong>{number(trophyOwned)} / {number(cost?.trophyCount ?? 0)}</strong></div>{dungeonName && <small>Earn the required trophy in {dungeonName}.</small>}{!canUse && <small className="blacksmith-blocked">Blacksmith transactions are unavailable during an expedition or automated run.</small>}</section>}
          {rank < BLACKSMITH_MAX_RANK && (
            <>
              <button type="button" className={`blacksmith-upgrade-button-v163${rank === BLACKSMITH_MAX_RANK - 1 ? ' final' : ''}`} disabled={!canUpgrade} onClick={() => { if (selected) onUpgrade(selected.id, nextRank); }}>
                <Hammer size={19} />{gold < (cost?.gold ?? 0) ? 'Not Enough Gold' : trophyOwned < (cost?.trophyCount ?? 0) ? `Need ${cost?.trophyCount ?? 0} ${trophy?.name ?? 'trophy'}` : `Upgrade to +${nextRank}`}{cost && <small>{number(cost.gold)} Gold</small>}
              </button>
              {missingResources.length > 0 && <p className="blacksmith-missing-reasons">{missingResources.join(' · ')}</p>}
            </>
          )}
        </>}
      </> : <div className="blacksmith-list-empty detail-empty"><Anvil size={36} /><strong>Select equipment to inspect its upgrade.</strong></div>}</section>
    </div>
  </main>;
}
