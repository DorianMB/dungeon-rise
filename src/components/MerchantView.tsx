import { useMemo, useState } from 'react';
import { ChevronDown, Coins, FlaskConical, Lock, Package, Search, Shield, ShoppingCart, Store, Sword, Swords, Trophy, TrendingUp, Wallet } from 'lucide-react';
import { CONSUMABLES, EQUIPMENT } from '../data/equipment';
import { PLAYER } from '../data/player';
import { DUNGEONS } from '../data/dungeons';
import { TALENTS } from '../data/talents';
import type { OwnedEquipment } from '../game/models/player';
import type { Inventory } from '../game/models/item';
import type { TalismanBonuses } from '../game/models/legendaryTalisman';
import { LOOT_ITEMS } from '../data/loot';
import { getTalentBonuses } from '../game/systems/progression/progression';
import { adjustedLootSale, adjustedPotionPrice, calculatePlayerStats, calculatePotionHealing } from '../game/formulas/stats';
import { inventoryValue } from '../game/systems/inventory/inventory';
import { getDungeonVisual } from './dungeonVisuals';
import { LootItemCard } from './LootItemCardView';
import { EquipmentCard } from './EquipmentCard';
import { formatEquipmentName, getEffectiveEquipmentStat, getEquipmentUpgradeRank } from '../game/systems/blacksmith/blacksmith';
import { ConfirmationModal } from './ConfirmationModal';
import { CompactValue, PageHeader, Tabs } from './ui';
import { ItemFilters, ItemPrice, ItemVisual, QuantitySelector } from './items/ItemComponents';

type MerchantTab = 'Weapons' | 'Armor' | 'Potions' | 'Sell Loot';
type CatalogFilter = 'All' | 'Unlocked' | 'Affordable' | 'Owned';
function tierId(item: (typeof EQUIPMENT)[number]): string | undefined { return item.tierDungeonId ?? item.unlockDungeonId; }
function tierName(id: string | undefined): string { return id ? DUNGEONS.find((dungeon) => dungeon.id === id)?.name ?? id : 'Town Essentials'; }
function number(value: number): string { return new Intl.NumberFormat('en-US').format(value); }
function isOrdinaryLoot(item: (typeof LOOT_ITEMS)[number]): boolean { return item.lootType !== 'boss-trophy' && item.autoSellPolicy !== 'protected'; }

export function MerchantView({ gold, owned, weaponId, armorId, inventory, consumables, unlockedTalents, talismanBonuses, completedDungeonIds, equipmentUpgradeRanks = {}, preferences, onPreferences, buy, buyConsumable, sell, sellAllOrdinary, onBack }: {
  gold: number; owned: OwnedEquipment[]; weaponId: string; armorId: string; inventory: Inventory; consumables: Inventory; unlockedTalents: readonly string[]; talismanBonuses: TalismanBonuses; completedDungeonIds: readonly string[];
  equipmentUpgradeRanks?: Readonly<Record<string, number>>; buy: (id: string) => boolean; buyConsumable: (id: string, quantity: number) => Promise<boolean>; sell: (id: string, quantity: number) => boolean; sellAllOrdinary: () => boolean; onBack: () => void;
  preferences: { tab: MerchantTab; upgradesOnly: boolean; affordableOnly: boolean; tierOpen: Record<string, boolean> };
  onPreferences: (update: (current: typeof preferences) => typeof preferences) => void;
}) {
  const [tab, setTab] = useState<MerchantTab>(preferences.tab);
  const [filter, setFilter] = useState<CatalogFilter>('All');
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [purchasePending, setPurchasePending] = useState<string | null>(null);
  const tierOpen = preferences.tierOpen;
  const updatePreference = (patch: Partial<typeof preferences>) => onPreferences((current) => ({ ...current, ...patch }));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pendingTrophySale, setPendingTrophySale] = useState<{ itemId: string; quantity: number; title: string; message: string; label: string } | null>(null);
  const talents = getTalentBonuses(unlockedTalents, TALENTS);
  const playerStats = calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: weaponId, equippedArmorId: armorId }, EQUIPMENT, talents, {}, equipmentUpgradeRanks, talismanBonuses);
  const slot = tab === 'Weapons' ? 'weapon' : 'armor';
  const equippedId = slot === 'weapon' ? weaponId : armorId;
  const equippedItem = EQUIPMENT.find((item) => item.id === equippedId);
  const equippedValue = equippedItem ? getEffectiveEquipmentStat(equippedItem.statBonus, getEquipmentUpgradeRank(equipmentUpgradeRanks, equippedItem.id)) : 0;
  const equippedIcon = slot === 'weapon' ? Sword : Shield;
  const searchTerm = search.trim().toLocaleLowerCase('en-US');
  const catalog = useMemo(() => EQUIPMENT.filter((item) => item.slot === slot && item.purchasePrice !== null), [slot]);
  const matchesFilter = (item: (typeof EQUIPMENT)[number]) => {
    const has = owned.some((entry) => entry.itemId === item.id);
    const unlocked = !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId);
    if (filter === 'Owned') return has;
    if (filter === 'Unlocked') return unlocked;
    if (filter === 'Affordable') return unlocked && !has && item.purchasePrice !== null && gold >= item.purchasePrice;
    return true;
  };
  const filtered = catalog.filter((item) => { const has = owned.some((entry) => entry.itemId === item.id); const unlocked = !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId); const ownRank = has ? getEquipmentUpgradeRank(equipmentUpgradeRanks, item.id) : 0; const better = getEffectiveEquipmentStat(item.statBonus, ownRank) > equippedValue; return matchesFilter(item) && (!preferences.upgradesOnly || better) && (!preferences.affordableOnly || (unlocked && !has && item.purchasePrice !== null && item.purchasePrice <= gold)) && (!searchTerm || item.name.toLocaleLowerCase('en-US').includes(searchTerm)); });
  const groups = [...new Set(catalog.map(tierId))].map((id) => ({ id, items: filtered.filter((item) => tierId(item) === id) })).filter((group) => group.items.length > 0);
  const potionGroups = [
    { title: 'Health Potions', effect: 'heal', color: '#72bd96', background: '#1b352c', items: CONSUMABLES.filter((item) => item.effect === 'heal') },
    { title: 'Attack Potions', effect: 'attack-boost', color: '#dc7474', background: '#342123', items: CONSUMABLES.filter((item) => item.effect === 'attack-boost') },
    { title: 'Defense Potions', effect: 'defense-boost', color: '#83addb', background: '#203246', items: CONSUMABLES.filter((item) => item.effect === 'defense-boost') },
  ] as const;
  const ordinaryLoot = inventory.flatMap((entry) => { const item = LOOT_ITEMS.find((definition) => definition.id === entry.itemId); return item && isOrdinaryLoot(item) ? [{ item, quantity: entry.quantity }] : []; });
  const trophyLoot = inventory.flatMap((entry) => { const item = LOOT_ITEMS.find((definition) => definition.id === entry.itemId); return item && !isOrdinaryLoot(item) ? [{ item, quantity: entry.quantity }] : []; });
  const ordinaryValue = adjustedLootSale(inventoryValue(ordinaryLoot.map(({ item, quantity }) => ({ itemId: item.id, quantity })), LOOT_ITEMS), talents.lootSaleIncrease);
  const trophyValue = adjustedLootSale(inventoryValue(trophyLoot.map(({ item, quantity }) => ({ itemId: item.id, quantity })), LOOT_ITEMS), talents.lootSaleIncrease);
  const doSell = (id: string, quantity: number) => { if (!sell(id, quantity)) setFeedback('The sale could not be completed. Check your inventory and try again.'); else setFeedback('Loot sold successfully.'); };
  const tabs = [
    { id: 'Weapons', label: 'Weapons', icon: Swords }, { id: 'Armor', label: 'Armor', icon: Shield },
    { id: 'Potions', label: 'Potions', icon: FlaskConical }, { id: 'Sell Loot', label: 'Sell Loot', icon: Package },
  ];

  return <main className="merchant-v163">
    <PageHeader icon={Store} title="Merchant" actions={<span className="merchant-gold"><Coins size={19} /><strong><CompactValue value={gold} unit="Gold" /></strong></span>} onBack={onBack} />
    <Tabs label="Merchant categories" items={tabs} value={tab} onChange={(value) => { const next = value as MerchantTab; setTab(next); updatePreference({ tab: next }); setSearch(''); setFeedback(null); }} />
    {tab === 'Weapons' || tab === 'Armor' ? <>
      {equippedItem && <section className="merchant-current-equipment"><ItemVisual icon={equippedIcon} color={slot === 'weapon' ? '#9db4c9' : '#c4a47a'} background={slot === 'weapon' ? '#29323d' : '#393027'} size={25} artCategory="equipment" assetId={equippedItem.id} /><div><small>Currently Equipped</small><strong>{formatEquipmentName(equippedItem, equipmentUpgradeRanks)}</strong></div><b>{number(equippedValue)} {slot === 'weapon' ? 'ATK' : 'DEF'}</b></section>}
      <div className="merchant-catalog-toolbar"><ItemFilters label="Equipment catalog filters" value={filter} options={['All', 'Unlocked', 'Affordable', 'Owned']} onChange={setFilter} /><button type="button" className={`merchant-smart-filter${preferences.upgradesOnly ? ' active' : ''}`} aria-pressed={preferences.upgradesOnly} onClick={() => updatePreference({ upgradesOnly: !preferences.upgradesOnly })}><TrendingUp size={15} />Upgrades Only</button><button type="button" className={`merchant-smart-filter${preferences.affordableOnly ? ' active' : ''}`} aria-pressed={preferences.affordableOnly} onClick={() => updatePreference({ affordableOnly: !preferences.affordableOnly })}><Wallet size={15} />Affordable Only</button><label className="item-search"><Search size={17} /><input type="search" value={search} onChange={(event) => setSearch(event.currentTarget.value)} placeholder={`Search ${tab.toLowerCase()}...`} aria-label={`Search ${tab.toLowerCase()}`} /></label></div>
      {feedback && <p className="merchant-feedback" role="status">{feedback}</p>}
      <div className="merchant-tier-list">{groups.map((group) => {
        const visual = group.id ? getDungeonVisual(group.id) : undefined;
        const TierIcon = visual?.icon ?? Store;
        const unlockedCount = group.items.filter((item) => !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId)).length;
        const groupState = unlockedCount === 0 ? 'Locked' : unlockedCount === group.items.length ? 'Unlocked' : 'Partially Unlocked';
        const tierKey = group.id ?? 'town';
        const tierInitiallyUnlocked = group.items.some((item) => !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId));
        return <details className="merchant-tier-group" key={tierKey} open={tierOpen[tierKey] ?? tierInitiallyUnlocked} onToggle={(event) => { const isOpen = event.currentTarget.open; if (tierOpen[tierKey] !== isOpen) updatePreference({ tierOpen: { ...tierOpen, [tierKey]: isOpen } }); }}>
          <summary><span className="merchant-tier-icon" style={{ color: visual?.accent ?? '#d4b46a', background: visual?.background ?? '#30291b' }}><TierIcon size={22} /></span><span className="merchant-tier-heading"><strong>{tierName(group.id)}</strong><small>{group.items.length} {slot === 'weapon' ? 'weapons' : 'armor pieces'} · {groupState}</small></span><ChevronDown className="merchant-tier-chevron" size={19} /></summary>
          <div className="merchant-grid merchant-equipment-catalog-grid">{group.items.map((item) => {
            const has = owned.some((entry) => entry.itemId === item.id); const equipped = item.id === equippedId; const itemUnlocked = !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId);
            const status = equipped ? 'equipped' : has ? 'owned' : itemUnlocked ? 'available' : 'locked';
            const prerequisite = DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId;
            const statRank = has ? getEquipmentUpgradeRank(equipmentUpgradeRanks, item.id) : 0;
            const effectiveStat = getEffectiveEquipmentStat(item.statBonus, statRank);
            const simulatedStats = calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: item.slot === 'weapon' ? item.id : weaponId, equippedArmorId: item.slot === 'armor' ? item.id : armorId }, EQUIPMENT, talents, {}, equipmentUpgradeRanks, talismanBonuses);
            const comparison = item.slot === 'weapon' ? simulatedStats.attack - playerStats.attack : simulatedStats.defense - playerStats.defense;
            const upgradeAvailable = itemUnlocked && comparison > 0;
            return <EquipmentCard key={item.id} item={item} visual={visual} status={status} className="merchant-equipment-catalog-card" price={item.purchasePrice} displayName={has ? formatEquipmentName(item, equipmentUpgradeRanks) : item.name} displayedStat={effectiveStat} canAfford={item.purchasePrice !== null && gold >= item.purchasePrice} comparison={comparison} lockRequirement={prerequisite} upgradeAvailable={upgradeAvailable} onBuy={() => { if (!buy(item.id)) setFeedback('Equipment purchase failed.'); else setFeedback(`${item.name} purchased.`); }} />;
          })}</div>
        </details>;
      })}</div>
      {groups.length === 0 && <div className="merchant-empty">{preferences.upgradesOnly && preferences.affordableOnly ? 'No affordable upgrades match your filters.' : preferences.upgradesOnly ? 'No equipment upgrades available.' : 'No equipment matches this filter.'}{(preferences.upgradesOnly || preferences.affordableOnly) && <button type="button" onClick={() => updatePreference({ upgradesOnly: false, affordableOnly: false })}>Clear filters</button>}</div>}
    </> : tab === 'Potions' ? <>
      <label className="item-search merchant-potion-search"><Search size={17} /><input type="search" value={search} onChange={(event) => setSearch(event.currentTarget.value)} placeholder="Search potions..." aria-label="Search potions" /></label>
      {feedback && <p className="merchant-feedback" role="status">{feedback}</p>}
      <div className="merchant-tier-list">{potionGroups.map((group) => <section className="merchant-tier-group potion-tier-group" key={group.title}><header><span className="merchant-tier-icon" style={{ color: group.color, background: group.background }}><FlaskConical size={20} /></span><div><h2>{group.title}</h2><small>{group.items.length} available types</small></div></header>
        <div className="merchant-potion-grid">{group.items.filter((item) => !searchTerm || item.name.toLocaleLowerCase('en-US').includes(searchTerm)).map((item) => {
          const quantityOwned = consumables.find((entry) => entry.itemId === item.id)?.quantity ?? 0; const unitPrice = adjustedPotionPrice(item.purchasePrice, talents.potionPriceReduction); const quantityText = quantities[item.id] ?? '1'; const amount = Number(quantityText); const total = unitPrice * amount; const maxAffordable = unitPrice > 0 ? Math.floor(gold / unitPrice) : 0; const unlocked = !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId); const valid = Number.isSafeInteger(amount) && amount > 0 && Number.isSafeInteger(total) && total > 0; const busy = purchasePending !== null; const affordable = valid && amount <= maxAffordable && total <= gold;
          const effectiveHealing = item.effect === 'heal' ? calculatePotionHealing(item.healing, talents.potionHealing, talismanBonuses.potionHealing) : 0;
          const effect = item.effect === 'heal' ? `Restore up to ${effectiveHealing} HP${talents.potionHealing > 0 || talismanBonuses.potionHealing > 0 ? ` · ${talents.potionHealing > 0 ? `+${talents.potionHealing} Potion Mastery` : ''}${talents.potionHealing > 0 && talismanBonuses.potionHealing > 0 ? ', ' : ''}${talismanBonuses.potionHealing > 0 ? `+${Math.round(talismanBonuses.potionHealing * 100)}% Soulstone` : ''}` : ''}` : item.effect === 'attack-boost' ? `+${item.amount} ATK · Until expedition ends` : `+${item.amount} DEF · Until expedition ends`;
          return <article className="merchant-potion-card" key={item.id}><ItemVisual icon={FlaskConical} color={group.color} background={group.background} size={96} className="merchant-potion-art" variant="item-card" artCategory="consumables" assetId={item.id} /><div className="merchant-potion-main"><header><h3>{item.name}</h3><span>Owned: {number(quantityOwned)}</span></header><p>{effect}</p>{!unlocked && <small className="merchant-lock-note"><Lock size={14} />Complete {DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId} to unlock</small>}<div className="merchant-potion-prices"><ItemPrice label="Unit price" value={unitPrice} />{valid && amount > 1 && !affordable && <ItemPrice label="Selected total" value={total} />}</div><div className="merchant-potion-buy-row"><QuantitySelector value={quantityText} onChange={(value) => setQuantities((current) => ({ ...current, [item.id]: value }))} disabled={!unlocked || busy} max={maxAffordable} /><button type="button" className="merchant-potion-buy" disabled={!unlocked || !valid || !affordable || busy} onClick={() => { if (purchasePending !== null) return; setPurchasePending(item.id); void buyConsumable(item.id, amount).then((success) => setFeedback(success ? `${amount} ${item.name}${amount === 1 ? '' : 's'} purchased for ${number(total)} Gold.` : 'Purchase failed or could not be saved. Check Gold, unlocks, quantity, and save status.')).catch(() => setFeedback('Purchase could not be saved. Check the save status before trying again.')).finally(() => setPurchasePending(null)); }}><ShoppingCart size={17} />{!unlocked ? 'Locked' : !valid ? 'Enter a valid quantity' : !affordable ? 'Not Enough Gold' : `Buy · ${number(total)} Gold`}</button></div></div></article>;
        })}</div>
      </section>)}</div>
      {feedback && <p className="merchant-feedback" role="status">{feedback}</p>}
    </> : <>
      <div className="merchant-sale-overview"><span><strong>Ordinary Loot</strong><small>{ordinaryLoot.length} types · {number(ordinaryLoot.reduce((sum, entry) => sum + entry.quantity, 0))} items</small><b>{number(ordinaryValue)} Gold</b></span><span><strong>Boss Trophies / Blacksmith Materials</strong><small>{trophyLoot.length} types · {number(trophyLoot.reduce((sum, entry) => sum + entry.quantity, 0))} items</small><b>{number(trophyValue)} Gold</b></span></div>
      {ordinaryLoot.length > 0 && <section className="merchant-sale-section"><header><div><h2>Ordinary Loot</h2><p>{ordinaryLoot.length} item types available</p></div><button type="button" className="merchant-sell-all" onClick={() => setFeedback(sellAllOrdinary() ? 'All ordinary loot sold.' : 'The sale could not be completed.')}><Coins size={17} />Sell All Ordinary Loot · {number(ordinaryValue)} Gold</button></header><div className="merchant-sale-grid">{ordinaryLoot.map(({ item, quantity }) => <LootSaleRow key={item.id} item={item} quantity={quantity} saleBonus={talents.lootSaleIncrease} onSell={(amount) => doSell(item.id, amount)} />)}</div></section>}
      {trophyLoot.length > 0 && <section className="merchant-sale-section trophy-sale-section"><header><div><h2>Boss Trophies / Blacksmith Materials</h2><p>Protected from bulk ordinary sales. Individual sales require confirmation.</p></div></header><div className="merchant-sale-grid">{trophyLoot.map(({ item, quantity }) => <LootSaleRow key={item.id} item={item} quantity={quantity} saleBonus={talents.lootSaleIncrease} protectedItem onSell={(amount) => setPendingTrophySale({ itemId: item.id, quantity: amount, title: `Sell ${item.name}?`, message: 'This item is used for Blacksmith upgrades. Selling it removes it from your secured inventory.', label: amount === quantity ? `Sell All · ${number(adjustedLootSale(item.sellPrice * amount, talents.lootSaleIncrease))} Gold` : `Sell One · ${number(item.sellPrice)} Gold` })} />)}</div></section>}
      {inventory.length === 0 && <p className="merchant-empty">There is no loot to sell.</p>}
      {feedback && <p className="merchant-feedback" role="status">{feedback}</p>}
    </>}
    {pendingTrophySale && <ConfirmationModal title={pendingTrophySale.title} message={pendingTrophySale.message} confirmLabel={pendingTrophySale.label} onCancel={() => setPendingTrophySale(null)} onConfirm={() => { doSell(pendingTrophySale.itemId, pendingTrophySale.quantity); setPendingTrophySale(null); }} />}
  </main>;
}

function LootSaleRow({ item, quantity, saleBonus, protectedItem = false, onSell }: { item: (typeof LOOT_ITEMS)[number]; quantity: number; saleBonus: number; protectedItem?: boolean; onSell: (quantity: number) => void }) {
  const oneValue = adjustedLootSale(item.sellPrice, saleBonus);
  const allValue = adjustedLootSale(item.sellPrice * quantity, saleBonus);
  return <article className={`merchant-sale-row${protectedItem ? ' protected' : ''}`}><LootItemCard item={item} quantity={quantity} variant="compact" /><div className="merchant-sale-actions"><span>Sell One: {number(oneValue)} Gold</span><button type="button" onClick={() => onSell(1)}><Coins size={15} />Sell One</button><span>Sell All: {number(allValue)} Gold</span><button type="button" onClick={() => onSell(quantity)}><Coins size={15} />Sell All</button></div>{protectedItem && <small><Trophy size={13} />Blacksmith Material · confirm before sale</small>}</article>;
}
