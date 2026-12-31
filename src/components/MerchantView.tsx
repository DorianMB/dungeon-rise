import { useMemo, useState } from 'react';
import { ArrowLeft, Coins, FlaskConical, Lock, Package, Shield, ShoppingCart, Store, Sword, Swords } from 'lucide-react';
import { CONSUMABLES, EQUIPMENT } from '../data/equipment';
import { DUNGEONS } from '../data/dungeons';
import { TALENTS } from '../data/talents';
import type { OwnedEquipment } from '../game/models/player';
import type { Inventory } from '../game/models/item';
import { LOOT_ITEMS } from '../data/loot';
import { getTalentBonuses } from '../game/systems/progression/progression';
import { adjustedLootSale, adjustedPotionPrice } from '../game/formulas/stats';
import { inventoryValue } from '../game/systems/inventory/inventory';
import { getDungeonVisual } from './dungeonVisuals';
import { LootItemCard } from './LootItemCardView';
import { EquipmentCard } from './EquipmentCard';
import { formatEquipmentName, getEffectiveEquipmentStat, getEquipmentUpgradeRank } from '../game/systems/blacksmith/blacksmith';
import { ConfirmationModal } from './ConfirmationModal';

type MerchantTab = 'Weapons' | 'Armor' | 'Potions' | 'Sell Loot';
type CatalogFilter = 'All' | 'Available' | 'Owned';
function tierId(item: (typeof EQUIPMENT)[number]): string | undefined { return item.tierDungeonId ?? item.unlockDungeonId; }
function tierName(id: string | undefined): string { return id ? DUNGEONS.find((dungeon) => dungeon.id === id)?.name ?? id : 'Town Essentials'; }
function formatGold(value: number): string { return new Intl.NumberFormat('en-US').format(value); }

export function MerchantView({ gold, owned, weaponId, armorId, inventory, consumables, unlockedTalents, completedDungeonIds, equipmentUpgradeRanks = {}, buy, buyConsumable, sell, sellAll, onBack }: {
  gold: number; owned: OwnedEquipment[]; weaponId: string; armorId: string; inventory: Inventory; consumables: Inventory; unlockedTalents: readonly string[]; completedDungeonIds: readonly string[];
  equipmentUpgradeRanks?: Readonly<Record<string, number>>;
  buy: (id: string) => boolean; buyConsumable: (id: string) => boolean; sell: (id: string, n: number) => boolean; sellAll: () => boolean; onBack: () => void;
}) {
  const [tab, setTab] = useState<MerchantTab>('Weapons');
  const [filter, setFilter] = useState<CatalogFilter>('All');
  const [pendingTrophySale, setPendingTrophySale] = useState<{ itemId?: string; quantity?: number; all?: boolean; title: string; message: string; label: string } | null>(null);
  const talents = getTalentBonuses(unlockedTalents, TALENTS);
  const slot = tab === 'Weapons' ? 'weapon' : 'armor';
  const equippedId = slot === 'weapon' ? weaponId : armorId;
  const equippedItem = EQUIPMENT.find((item) => item.id === equippedId);
  const catalog = useMemo(() => EQUIPMENT.filter((item) => item.slot === slot), [slot]);
  const filtered = catalog.filter((item) => {
    const has = owned.some((entry) => entry.itemId === item.id);
    const unlocked = !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId);
    return filter === 'All' || (filter === 'Owned' ? has : unlocked && !has);
  });
  const groups = [...new Set(filtered.map(tierId))].map((id) => ({ id, items: filtered.filter((item) => tierId(item) === id) })).filter((group) => group.items.length > 0);
  const potionGroups = [
    { title: 'Health Potions', items: CONSUMABLES.filter((item) => item.effect === 'heal') },
    { title: 'Attack Potions', items: CONSUMABLES.filter((item) => item.effect === 'attack-boost') },
    { title: 'Defense Potions', items: CONSUMABLES.filter((item) => item.effect === 'defense-boost') },
  ];
  const EquippedIcon = slot === 'weapon' ? Sword : Shield;
  const equippedValue = equippedItem ? getEffectiveEquipmentStat(equippedItem.statBonus, getEquipmentUpgradeRank(equipmentUpgradeRanks, equippedItem.id)) : 0;
  return <main className="merchant-view merchant-v152">
    <header className="merchant-page-header"><h2><Store size={28} />Merchant</h2><div className="merchant-header-actions"><div className="merchant-gold"><Coins size={19} /><strong>{formatGold(gold)}</strong><span>Gold</span></div><button className="merchant-back" onClick={onBack}><ArrowLeft size={17} />Back to Town</button></div></header>
    <nav className="merchant-tabs" aria-label="Merchant categories">{(['Weapons', 'Armor', 'Potions', 'Sell Loot'] as const).map((name) => { const Icon = name === 'Weapons' ? Swords : name === 'Armor' ? Shield : name === 'Potions' ? FlaskConical : Package; return <button className={tab === name ? 'active' : ''} onClick={() => setTab(name)} key={name}><Icon size={17} />{name}</button>; })}</nav>
    {tab === 'Sell Loot' ? <>
      <button className="combat-button" disabled={!inventory.length} onClick={() => inventory.some((entry) => LOOT_ITEMS.find((item) => item.id === entry.itemId)?.lootType === 'boss-trophy') ? setPendingTrophySale({ all: true, title: 'Sell boss trophies?', message: 'This will sell all loot, including protected boss trophies needed for Blacksmith upgrades.', label: 'Sell all loot' }) : sellAll()}>Sell All Loot - {formatGold(adjustedLootSale(inventoryValue(inventory, LOOT_ITEMS), talents.lootSaleIncrease))} Gold</button>
      {inventory.length === 0 ? <p className="inventory-empty">There is no loot to sell.</p> : <div className="merchant-grid">{inventory.map((entry) => { const item = LOOT_ITEMS.find((loot) => loot.id === entry.itemId); return item ? <article className="merchant-card loot-sale-card" key={item.id}><LootItemCard item={item} quantity={entry.quantity} variant="compact" /><div className="loot-sale-actions"><button className="sell-action" onClick={() => item.lootType === 'boss-trophy' ? setPendingTrophySale({ itemId: item.id, quantity: 1, title: `Sell ${item.name}?`, message: 'This boss trophy can be used for Blacksmith upgrades. Selling it removes it from your secured inventory.', label: 'Sell One' }) : sell(item.id, 1)}><Coins />Sell One - {adjustedLootSale(item.sellPrice, talents.lootSaleIncrease)}</button><button className="sell-action" onClick={() => item.lootType === 'boss-trophy' ? setPendingTrophySale({ itemId: item.id, quantity: entry.quantity, title: `Sell ${item.name}?`, message: `This will sell ${entry.quantity} boss trophies that can be used for Blacksmith upgrades.`, label: `Sell All · ${entry.quantity}` }) : sell(item.id, entry.quantity)}><Coins />Sell All - {adjustedLootSale(item.sellPrice * entry.quantity, talents.lootSaleIncrease)}</button></div></article> : null; })}</div>}{inventory.length > 0 && <p>Loot sale values are shown per transaction.</p>}
    </> : tab === 'Potions' ? <div className="merchant-tier-list">{potionGroups.map((group) => <section className="merchant-tier-group potion-tier-group" key={group.title}><header><span className="merchant-tier-icon potion"><FlaskConical size={20} /></span><div><h3>{group.title}</h3><small>{group.items.length} available types</small></div></header><div className="merchant-grid">{group.items.map((item) => { const quantity = consumables.find((entry) => entry.itemId === item.id)?.quantity ?? 0; const price = adjustedPotionPrice(item.purchasePrice, talents.potionPriceReduction); const unlocked = !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId); const requirement = DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId; return <article className={"merchant-card gear-card consumable-card " + (item.effect === 'heal' ? 'health' : item.effect === 'attack-boost' ? 'attack' : 'defense')} key={item.id}><div className="consumable-art"><FlaskConical /></div><div className="gear-card-body"><h3>{item.name}</h3><p className="consumable-primary-effect">{item.effect === 'heal' ? `+${item.healing} HP` : item.effect === 'attack-boost' ? `+${item.amount} ATK` : `+${item.amount} DEF`}</p>{item.effect === 'heal' && talents.potionHealing > 0 && <small className="consumable-mastery-effect">Potion Mastery · restores up to {item.healing + talents.potionHealing} HP</small>}{item.effect !== 'heal' && <small className="consumable-duration">Until expedition ends</small>}<p className="consumable-quantity">Owned: <strong>{quantity}</strong></p><div className="gear-card-divider" /><p className="gear-price"><Coins />{talents.potionPriceReduction > 0 && <del>{formatGold(item.purchasePrice)} </del>}{formatGold(price)} Gold</p>{!unlocked && <p className="merchant-lock-note"><Lock size={15} />Complete {requirement} to unlock</p>}<div className="gear-card-action"><button className="buy-action" disabled={!unlocked || gold < price} onClick={() => buyConsumable(item.id)}>{!unlocked ? <Lock /> : <ShoppingCart />}{!unlocked ? 'Locked' : gold < price ? 'Not Enough Gold' : `Buy - ${formatGold(price)} Gold`}</button></div></div></article>; })}</div></section>)}</div> : <>
      <div className="merchant-equipped-current"><span className={`merchant-current-icon ${slot}`}><EquippedIcon size={24} /></span><div><small>Currently Equipped</small><strong>{equippedItem ? formatEquipmentName(equippedItem, equipmentUpgradeRanks) : 'Unknown Equipment'}</strong></div><b className={slot}>{formatGold(equippedValue)} {slot === 'weapon' ? 'ATK' : 'DEF'}</b></div>
      <nav className="merchant-filters" aria-label="Filter equipment">{(['All', 'Available', 'Owned'] as const).map((value) => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value}</button>)}</nav>
      {groups.length === 0 ? <div className="merchant-empty"><Package size={28} /><strong>No equipment found</strong><span>There are no items matching this filter.</span></div> : <div className="merchant-tier-list">{groups.map((group) => {
        const visual = group.id ? getDungeonVisual(group.id) : undefined;
        const TierIcon = visual?.icon ?? Store;
        const unlocked = group.items.every((item) => !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId));
        return <section className="merchant-tier-group" key={group.id ?? 'town'}>
          <header><span className="merchant-tier-icon" style={{ color: visual?.accent ?? '#D4B46A', background: visual?.background ?? '#30291B' }}><TierIcon size={22} /></span><div><h3>{tierName(group.id)}</h3><small>{group.items.length} {slot === 'weapon' ? 'weapons' : 'armor pieces'}</small></div><b className={`merchant-tier-state ${unlocked ? 'unlocked' : 'locked'}`}>{unlocked ? 'Unlocked' : 'Locked'}</b></header>
          <div className="merchant-grid">{group.items.map((item) => {
            const has = owned.some((entry) => entry.itemId === item.id);
            const equipped = item.id === equippedId;
            const itemUnlocked = !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId);
            const status = equipped ? 'equipped' : has ? 'owned' : itemUnlocked ? 'available' : 'locked';
            const prerequisite = DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId;
            const effectiveStat = getEffectiveEquipmentStat(item.statBonus, has ? getEquipmentUpgradeRank(equipmentUpgradeRanks, item.id) : 0);
            return <EquipmentCard key={item.id} item={item} visual={visual} status={status} price={item.purchasePrice} displayName={has ? formatEquipmentName(item, equipmentUpgradeRanks) : item.name} displayedStat={effectiveStat} canAfford={item.purchasePrice !== null && gold >= item.purchasePrice} comparison={effectiveStat - equippedValue} lockRequirement={prerequisite} onBuy={() => buy(item.id)} />;
          })}</div>
        </section>;
      })}</div>}
    </>}
    {pendingTrophySale && <ConfirmationModal title={pendingTrophySale.title} message={pendingTrophySale.message} confirmLabel={pendingTrophySale.label} onCancel={() => setPendingTrophySale(null)} onConfirm={() => { if (pendingTrophySale.all) sellAll(); else if (pendingTrophySale.itemId && pendingTrophySale.quantity) sell(pendingTrophySale.itemId, pendingTrophySale.quantity); setPendingTrophySale(null); }} />}
  </main>;
}






