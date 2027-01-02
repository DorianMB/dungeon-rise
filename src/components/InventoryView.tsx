import { useMemo, useState } from 'react';
import { Anvil, Backpack, Check, Coins, FlaskRound, Search, Shield, Sword } from 'lucide-react';
import type { CombatStats } from '../game/models/combat';
import type { Inventory } from '../game/models/item';
import type { OwnedEquipment } from '../game/models/player';
import { EQUIPMENT, CONSUMABLES } from '../data/equipment';
import { LOOT_ITEMS } from '../data/loot';
import { adjustedLootSale } from '../game/formulas/stats';
import { getTalentBonuses } from '../game/systems/progression/progression';
import { TALENTS } from '../data/talents';
import { inventoryValue } from '../game/systems/inventory/inventory';
import { formatEquipmentName, getEffectiveEquipmentStat, getEquipmentUpgradeRank } from '../game/systems/blacksmith/blacksmith';
import { ConfirmationModal } from './ConfirmationModal';
import { PageHeader, Select } from './ui';
import { ItemCard, ItemDetailsPanel, ItemFilters, ItemPrice, ItemVisual, EquipmentComparison } from './items/ItemComponents';
import { lootVisual } from './lootItemCard';
import { LootItemCard } from './LootItemCardView';

type InventoryTab = 'Loot' | 'Equipment' | 'Consumables';
type LootFilter = 'All' | 'Ordinary Loot' | 'Boss Trophies';
type EquipmentFilter = 'All' | 'Weapons' | 'Armor' | 'Equipped';
type ConsumableFilter = 'All' | 'Health' | 'Attack' | 'Defense';
type LootSort = 'Name' | 'Quantity' | 'Unit Value' | 'Total Value';
const number = (value: number) => new Intl.NumberFormat('en-US').format(value);

export function InventoryView({ inventory, consumables, stats, unlockedTalents, owned, ranks, weaponId, armorId, equip, sell, onBack }: {
  inventory: Inventory; consumables: Inventory; stats: CombatStats; unlockedTalents: readonly string[]; owned: OwnedEquipment[]; ranks: Readonly<Record<string, number>>;
  weaponId: string; armorId: string; equip: (id: string) => boolean; sell: (id: string) => boolean; onBack: () => void;
}) {
  const [tab, setTab] = useState<InventoryTab>('Loot');
  const [query, setQuery] = useState('');
  const [lootFilter, setLootFilter] = useState<LootFilter>('All');
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentFilter>('All');
  const [consumableFilter, setConsumableFilter] = useState<ConsumableFilter>('All');
  const [sort, setSort] = useState<LootSort>('Name');
  const [descending, setDescending] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingSale, setPendingSale] = useState<{ id: string; name: string; rank: number; refund: number } | null>(null);
  const bonuses = getTalentBonuses(unlockedTalents, TALENTS);
  const lootValue = adjustedLootSale(inventoryValue(inventory, LOOT_ITEMS), bonuses.lootSaleIncrease);
  const gear = owned.flatMap((entry) => { const item = EQUIPMENT.find((definition) => definition.id === entry.itemId); return item ? [{ entry, item }] : []; });
  const potions = consumables.flatMap((entry) => { const item = CONSUMABLES.find((definition) => definition.id === entry.itemId); return item && entry.quantity > 0 ? [{ item, quantity: entry.quantity }] : []; });
  const searched = query.trim().toLocaleLowerCase('en-US');
  const filteredLoot = useMemo(() => {
    const entries = inventory.flatMap((entry) => { const item = LOOT_ITEMS.find((definition) => definition.id === entry.itemId); if (!item) return []; const trophy = item.lootType === 'boss-trophy' || item.autoSellPolicy === 'protected'; if ((lootFilter === 'Ordinary Loot' && trophy) || (lootFilter === 'Boss Trophies' && !trophy) || (searched && !item.name.toLocaleLowerCase('en-US').includes(searched))) return []; return [{ item, quantity: entry.quantity }]; });
    const direction = descending ? -1 : 1;
    return entries.sort((a, b) => direction * (sort === 'Name' ? a.item.name.localeCompare(b.item.name) : sort === 'Quantity' ? a.quantity - b.quantity : sort === 'Unit Value' ? a.item.sellPrice - b.item.sellPrice : a.item.sellPrice * a.quantity - b.item.sellPrice * b.quantity));
  }, [inventory, lootFilter, searched, sort, descending]);
  const filteredGear = gear.filter(({ item }) => (equipmentFilter === 'All' || (equipmentFilter === 'Weapons' && item.slot === 'weapon') || (equipmentFilter === 'Armor' && item.slot === 'armor') || (equipmentFilter === 'Equipped' && (item.id === weaponId || item.id === armorId))) && (!searched || item.name.toLocaleLowerCase('en-US').includes(searched)));
  const filteredPotions = potions.filter(({ item }) => (consumableFilter === 'All' || (consumableFilter === 'Health' && item.effect === 'heal') || (consumableFilter === 'Attack' && item.effect === 'attack-boost') || (consumableFilter === 'Defense' && item.effect === 'defense-boost')) && (!searched || item.name.toLocaleLowerCase('en-US').includes(searched)));
  const selectedLoot = filteredLoot.find((entry) => entry.item.id === selectedId) ?? filteredLoot[0];
  const selectedGear = filteredGear.find((entry) => entry.item.id === selectedId) ?? filteredGear[0];
  const selectedPotion = filteredPotions.find((entry) => entry.item.id === selectedId) ?? filteredPotions[0];
  const equippedWeapon = EQUIPMENT.find((item) => item.id === weaponId);
  const equippedArmor = EQUIPMENT.find((item) => item.id === armorId);
  const equippedStat = (item: typeof EQUIPMENT[number] | undefined) => item ? getEffectiveEquipmentStat(item.statBonus, getEquipmentUpgradeRank(ranks, item.id)) : 0;
  const currentSelectedGearStat = selectedGear ? equippedStat(selectedGear.item.slot === 'weapon' ? equippedWeapon : equippedArmor) : 0;
  const currentRank = selectedGear ? getEquipmentUpgradeRank(ranks, selectedGear.item.id) : 0;
  const tabCounts: Record<InventoryTab, number> = { Loot: inventory.length, Equipment: owned.length, Consumables: potions.length };
  const activeCount = tab === 'Loot' ? filteredLoot.length : tab === 'Equipment' ? filteredGear.length : filteredPotions.length;

  const renderLootCard = ({ item, quantity }: { item: (typeof LOOT_ITEMS)[number]; quantity: number }) => {
    const protectedItem = item.lootType === 'boss-trophy' || item.autoSellPolicy === 'protected';
    const baseTotal = item.sellPrice * quantity;
    const adjustedTotal = adjustedLootSale(baseTotal, bonuses.lootSaleIncrease);
    return <LootItemCard key={item.id} item={item} quantity={quantity} selected={selectedId === item.id} onSelect={() => setSelectedId(item.id)} totalValue={baseTotal} adjustedTotal={adjustedTotal} className={protectedItem ? 'is-trophy' : ''} />;
  };

  return <main className="inventory-v163">
    <PageHeader icon={Backpack} title="Inventory" onBack={onBack} />
    <nav className="inventory-tabs" aria-label="Inventory categories">{(['Loot', 'Equipment', 'Consumables'] as const).map((name) => <button key={name} type="button" className={tab === name ? 'active' : ''} aria-selected={tab === name} onClick={() => { setTab(name); setSelectedId(null); setQuery(''); }}>{name}<small>{tabCounts[name]}</small></button>)}</nav>
    <section className="inventory-overview" aria-live="polite">{tab === 'Loot' ? <><div><strong>{number(lootValue)} Gold</strong><span>Total Loot Value · potential sale, not wallet Gold</span></div><div><strong>{number(inventory.reduce((sum, entry) => sum + entry.quantity, 0))}</strong><span>Loot items</span></div><div><strong>{number(inventory.filter((entry) => LOOT_ITEMS.find((item) => item.id === entry.itemId)?.lootType === 'boss-trophy').reduce((sum, entry) => sum + entry.quantity, 0))}</strong><span>Boss trophies</span></div></> : tab === 'Equipment' ? <><div><strong>{owned.length}</strong><span>Equipment owned</span></div><div><strong>{number(stats.attack)} ATK</strong><span>Effective attack</span></div><div><strong>{number(stats.defense)} DEF</strong><span>Effective defense</span></div></> : <><div><strong>{potions.length}</strong><span>Consumable types</span></div><div><strong>{number(potions.reduce((sum, entry) => sum + entry.quantity, 0))}</strong><span>Total potions</span></div></>}</section>
    <section className="inventory-workspace">
      <div className="inventory-browser">
        <div className="item-toolbar"><label className="item-search"><Search size={17} /><input type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder={`Search ${tab.toLowerCase()}...`} aria-label={`Search ${tab.toLowerCase()}`} /></label>
          {tab === 'Loot' && <><ItemFilters label="Loot filters" value={lootFilter} options={['All', 'Ordinary Loot', 'Boss Trophies']} onChange={(value) => { setLootFilter(value); setSelectedId(null); }} /><label className="item-sort-label">Sort<Select compact className="inventory-sort-select" value={sort} onChange={(event) => setSort(event.currentTarget.value as LootSort)}><option>Name</option><option>Quantity</option><option>Unit Value</option><option>Total Value</option></Select></label><button type="button" className="sort-direction" onClick={() => setDescending((value) => !value)} aria-label={descending ? 'Sort ascending' : 'Sort descending'}>{descending ? 'Descending ↓' : 'Ascending ↑'}</button></>}
          {tab === 'Equipment' && <ItemFilters label="Equipment filters" value={equipmentFilter} options={['All', 'Weapons', 'Armor', 'Equipped']} onChange={(value) => { setEquipmentFilter(value); setSelectedId(null); }} />}
          {tab === 'Consumables' && <ItemFilters label="Consumable filters" value={consumableFilter} options={['All', 'Health', 'Attack', 'Defense']} onChange={(value) => { setConsumableFilter(value); setSelectedId(null); }} />}
        </div>
        <p className="inventory-results-count">{activeCount} item types shown</p>
        {tab === 'Loot' && <div className="item-grid inventory-loot-grid">{filteredLoot.map(renderLootCard)}</div>}
        {tab === 'Equipment' && <>
          <section className="inventory-equipped-summary"><h2>Equipped Gear</h2><div>{([{ item: equippedWeapon, slot: 'weapon' as const }, { item: equippedArmor, slot: 'armor' as const }]).map(({ item, slot }) => { const Icon = slot === 'weapon' ? Sword : Shield; const rank = item ? getEquipmentUpgradeRank(ranks, item.id) : 0; const stat = equippedStat(item); return <article key={slot} className="equipped-summary-card"><ItemVisual icon={Icon} color={slot === 'weapon' ? '#9db4c9' : '#c4a47a'} background={slot === 'weapon' ? '#29323d' : '#393027'} size={29} artCategory="equipment" assetId={item?.id ?? ''} /><div><small>{slot === 'weapon' ? 'Equipped Weapon' : 'Equipped Armor'}</small><strong>{item ? formatEquipmentName(item, ranks) : 'Unknown Equipment'}</strong></div><span className="forge-rank">+{rank}</span><b>{number(stat)} {slot === 'weapon' ? 'ATK' : 'DEF'}</b><Check size={16} aria-label="Equipped" /></article>; })}</div></section>
          <div className="item-grid inventory-equipment-grid">{filteredGear.map(({ item, entry }) => { const Icon = item.slot === 'weapon' ? Sword : Shield; const stat = getEffectiveEquipmentStat(item.statBonus, getEquipmentUpgradeRank(ranks, item.id)); const equipped = item.id === weaponId || item.id === armorId; const refund = entry.purchasePrice === null ? null : Math.floor(entry.purchasePrice / 2); return <ItemCard key={item.id} title={formatEquipmentName(item, ranks)} icon={Icon} color={item.slot === 'weapon' ? '#9db4c9' : '#c4a47a'} background={item.slot === 'weapon' ? '#29323d' : '#393027'} artCategory="equipment" assetId={item.id} selected={selectedId === item.id} onSelect={() => setSelectedId(item.id)} className={equipped ? 'is-equipped' : ''}><strong>{number(stat)} {item.slot === 'weapon' ? 'ATK' : 'DEF'}</strong>{getEquipmentUpgradeRank(ranks, item.id) > 0 && <span className="forge-rank">Blacksmith +{getEquipmentUpgradeRank(ranks, item.id)}</span>}{equipped && <small><Check size={13} />Equipped</small>}{refund !== null && <span>Sell value {number(refund)} Gold</span>}</ItemCard>; })}</div>
        </>}
        {tab === 'Consumables' && <div className="item-grid inventory-consumable-grid">{filteredPotions.map(({ item, quantity }) => { const color = item.effect === 'heal' ? '#72bd96' : item.effect === 'attack-boost' ? '#dc7474' : '#83addb'; const background = item.effect === 'heal' ? '#1b352c' : item.effect === 'attack-boost' ? '#342123' : '#203246'; const effect = item.effect === 'heal' ? `Restore ${item.healing + bonuses.potionHealing} HP` : item.effect === 'attack-boost' ? `+${item.amount} ATK` : `+${item.amount} DEF`; return <ItemCard key={item.id} title={item.name} icon={FlaskRound} color={color} background={background} artCategory="consumables" assetId={item.id} quantity={quantity} selected={selectedId === item.id} onSelect={() => setSelectedId(item.id)}><strong>{effect}</strong><span>{item.effect === 'heal' && bonuses.potionHealing > 0 ? 'Includes +' + bonuses.potionHealing + ' Potion Mastery' : item.effect === 'heal' ? 'Health' : item.effect === 'attack-boost' ? 'Attack' : 'Defense'}</span></ItemCard>; })}</div>}
        {activeCount === 0 && <div className="inventory-empty-state"><Backpack size={30} /><strong>No matching items</strong><span>Try another filter or search term.</span></div>}
      </div>
      {tab === 'Loot' && selectedLoot && (() => { const visual = lootVisual(selectedLoot.item.id); const trophy = selectedLoot.item.lootType === 'boss-trophy' || selectedLoot.item.autoSellPolicy === 'protected'; const total = adjustedLootSale(selectedLoot.item.sellPrice * selectedLoot.quantity, bonuses.lootSaleIncrease); const base = selectedLoot.item.sellPrice * selectedLoot.quantity; return <ItemDetailsPanel title="Item Details" className="inventory-details"><ItemVisual icon={visual.icon} color={visual.color} background={visual.background} size={52} className="details-art" artCategory="loot" assetId={selectedLoot.item.id} /><h3>{selectedLoot.item.name}</h3><span className="detail-category">{trophy ? 'Boss Trophy · Blacksmith Material' : 'Ordinary Loot'}</span>{selectedLoot.item.rarity && <span className="item-rarity">{selectedLoot.item.rarity}</span>}<dl><div><dt>Quantity</dt><dd>{number(selectedLoot.quantity)}</dd></div><div><dt>Unit Value</dt><dd>{number(selectedLoot.item.sellPrice)} Gold</dd></div><div><dt>Total Value</dt><dd>{number(base)} Gold</dd></div>{base !== total && <div><dt>Talent-adjusted sale</dt><dd>{number(total)} Gold</dd></div>}</dl>{trophy && <div className="blacksmith-material-note"><Anvil size={17} /><span><strong>Blacksmith Material</strong>This item can be used to upgrade equipment.</span></div>}</ItemDetailsPanel>; })()}
      {tab === 'Equipment' && selectedGear && (() => { const item = selectedGear.item; const Icon = item.slot === 'weapon' ? Sword : Shield; const effective = getEffectiveEquipmentStat(item.statBonus, currentRank); const equipped = item.id === weaponId || item.id === armorId; const refund = selectedGear.entry.purchasePrice === null ? null : Math.floor(selectedGear.entry.purchasePrice / 2); const equippedName = item.slot === 'weapon' ? equippedWeapon?.name ?? 'Unknown Weapon' : equippedArmor?.name ?? 'Unknown Armor'; return <ItemDetailsPanel title="Equipment Details" className="inventory-details"><ItemVisual icon={Icon} color={item.slot === 'weapon' ? '#9db4c9' : '#c4a47a'} background={item.slot === 'weapon' ? '#29323d' : '#393027'} size={56} className="details-art" artCategory="equipment" assetId={item.id} /><h3>{formatEquipmentName(item, ranks)}</h3><span className="detail-category">{item.slot === 'weapon' ? 'Weapon' : 'Armor'} · Blacksmith Rank +{currentRank}</span><dl><div><dt>Base {item.slot === 'weapon' ? 'Attack' : 'Defense'}</dt><dd>{number(item.statBonus)}</dd></div><div><dt>Effective {item.slot === 'weapon' ? 'Attack' : 'Defense'}</dt><dd>{number(effective)}</dd></div><div><dt>Currently equipped</dt><dd>{equippedName} · {number(currentSelectedGearStat)}</dd></div></dl><EquipmentComparison current={currentSelectedGearStat} proposed={effective} label={item.slot === 'weapon' ? 'ATK vs equipped' : 'DEF vs equipped'} /><div className="item-detail-actions">{!equipped && <button type="button" className="item-action-equip" onClick={() => equip(item.id)}><Check size={16} />Equip</button>}{!equipped && refund !== null && <button type="button" className="item-action-sell" onClick={() => setPendingSale({ id: item.id, name: formatEquipmentName(item, ranks), rank: currentRank, refund })}><Coins size={16} />Sell · {number(refund)} Gold</button>}</div>{refund !== null && <ItemPrice label="Resale (base purchase price)" value={refund} tone="muted" />}</ItemDetailsPanel>; })()}
      {tab === 'Consumables' && selectedPotion && (() => { const item = selectedPotion.item; const effect = item.effect === 'heal' ? `Restores up to ${item.healing + bonuses.potionHealing} HP` : item.effect === 'attack-boost' ? `+${item.amount} Attack` : `+${item.amount} Defense`; const color = item.effect === 'heal' ? '#72bd96' : item.effect === 'attack-boost' ? '#dc7474' : '#83addb'; const background = item.effect === 'heal' ? '#1b352c' : item.effect === 'attack-boost' ? '#342123' : '#203246'; return <ItemDetailsPanel title="Consumable Details" className="inventory-details"><ItemVisual icon={FlaskRound} color={color} background={background} size={56} className="details-art" artCategory="consumables" assetId={item.id} /><h3>{item.name}</h3><span className="detail-category">{item.effect === 'heal' ? 'Health' : item.effect === 'attack-boost' ? 'Attack' : 'Defense'} Potion</span><p className="detail-description">{effect}</p><dl><div><dt>Quantity</dt><dd>{number(selectedPotion.quantity)}</dd></div>{item.effect !== 'heal' && <div><dt>Duration</dt><dd>Until the expedition ends</dd></div>}{item.effect === 'heal' && bonuses.potionHealing > 0 && <div><dt>Potion Mastery</dt><dd>+{bonuses.potionHealing} HP</dd></div>}</dl><p className="detail-restriction">Consumables can only be used during an expedition.</p></ItemDetailsPanel>; })()}
      {activeCount === 0 && <ItemDetailsPanel title="Item Details" className="inventory-details inventory-details-empty"><p>Select an item to see its details.</p></ItemDetailsPanel>}
    </section>
    {pendingSale && <ConfirmationModal title={`Sell ${pendingSale.name}?`} message={pendingSale.rank > 0 ? `You will receive ${number(pendingSale.refund)} Gold. Selling this upgraded item permanently removes its +${pendingSale.rank} Blacksmith rank. Upgrade costs are not refunded.` : `You will receive ${number(pendingSale.refund)} Gold. This equipment will be removed from your inventory.`} confirmLabel={`Sell for ${number(pendingSale.refund)} Gold`} onCancel={() => setPendingSale(null)} onConfirm={() => { sell(pendingSale.id); setPendingSale(null); }} />}
  </main>;
}
