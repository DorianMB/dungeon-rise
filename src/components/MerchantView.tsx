import { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Check, CheckCircle, Coins, FlaskRound, Lock, Shield, ShoppingCart, Sword, Store } from 'lucide-react';
import { CONSUMABLES, EQUIPMENT } from '../data/equipment';
import { DUNGEONS } from '../data/dungeons';
import { TALENTS } from '../data/talents';
import type { OwnedEquipment } from '../game/models/player';
import type { Inventory } from '../game/models/item';
import { LOOT_ITEMS } from '../data/loot';
import { getTalentBonuses } from '../game/systems/progression/progression';
import { adjustedLootSale, adjustedPotionPrice } from '../game/formulas/stats';
import { inventoryValue } from '../game/systems/inventory/inventory';
import { LootItemCard } from './LootItemCardView';

type MerchantTab = 'Weapons' | 'Armor' | 'Consumables' | 'Sell Loot';
function itemEffect(item: (typeof CONSUMABLES)[number], healingBonus: number): string {
  if (item.effect === 'heal') return `Restores up to ${item.healing + healingBonus} HP`;
  return item.effect === 'attack-boost' ? `+${item.amount} Attack for this expedition` : `+${item.amount} Defense for this expedition`;
}

export function MerchantView({ gold, owned, weaponId, armorId, inventory, consumables, unlockedTalents, completedDungeonIds, buy, buyConsumable, sell, sellAll, onBack }: {
  gold: number; owned: OwnedEquipment[]; weaponId: string; armorId: string; inventory: Inventory; consumables: Inventory; unlockedTalents: readonly string[]; completedDungeonIds: readonly string[];
  buy: (id: string) => boolean; buyConsumable: (id: string) => boolean; sell: (id: string, n: number) => boolean; sellAll: () => boolean; onBack: () => void;
}) {
  const [tab, setTab] = useState<MerchantTab>('Weapons');
  const talents = getTalentBonuses(unlockedTalents, TALENTS);
  const slot = tab === 'Weapons' ? 'weapon' : 'armor'; const equippedId = slot === 'weapon' ? weaponId : armorId;
  const equippedItem = EQUIPMENT.find((item) => item.id === equippedId);
  const catalog = EQUIPMENT.filter((item) => item.slot === slot && item.purchasePrice !== null);
  return <main className="merchant-view">
    <header><h2><Store size={24} />Merchant</h2><div className="merchant-header-actions"><div className="merchant-gold"><Coins size={19} /><strong>{gold}</strong><span>Gold</span></div><button className="merchant-back" onClick={onBack}><ArrowLeft size={17} />Back to Town</button></div></header>
    <nav aria-label="Merchant categories">{(['Weapons', 'Armor', 'Consumables', 'Sell Loot'] as const).map((name) => <button className={tab === name ? 'active' : ''} onClick={() => setTab(name)} key={name}>{name}</button>)}</nav>
    {tab === 'Sell Loot' ? <>
      <button className="combat-button" disabled={!inventory.length} onClick={sellAll}>Sell All Loot - {adjustedLootSale(inventoryValue(inventory, LOOT_ITEMS), talents.lootSaleIncrease)} Gold</button>
      {inventory.length === 0 ? <p className="inventory-empty">There is no loot to sell.</p> : <div className="merchant-grid">{inventory.map((entry) => {
        const item = LOOT_ITEMS.find((loot) => loot.id === entry.itemId);
        return item ? <article className="merchant-card loot-sale-card" key={item.id}><LootItemCard item={item} quantity={entry.quantity} variant="compact" /><div className="loot-sale-actions"><button className="sell-action" onClick={() => sell(item.id, 1)}><Coins />Sell One - {adjustedLootSale(item.sellPrice, talents.lootSaleIncrease)}</button><button className="sell-action" onClick={() => sell(item.id, entry.quantity)}><Coins />Sell All - {adjustedLootSale(item.sellPrice * entry.quantity, talents.lootSaleIncrease)}</button></div></article> : null;
      })}</div>}{inventory.length > 0 && <p>Loot sale values are shown per transaction.</p>}
    </> : tab === 'Consumables' ? <div className="merchant-grid">{CONSUMABLES.map((item) => {
      const quantity = consumables.find((entry) => entry.itemId === item.id)?.quantity ?? 0;
      const price = adjustedPotionPrice(item.purchasePrice, talents.potionPriceReduction);
      const unlocked = !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId);
      const prerequisite = DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId;
      return <article className="merchant-card gear-card consumable-card" key={item.id}><div className="consumable-art"><FlaskRound /></div><div className="gear-card-body"><h3>{item.name}</h3><p className="consumable-effect">{itemEffect(item, talents.potionHealing)}</p><p className="consumable-quantity">Owned: <strong>{quantity}</strong></p><div className="gear-card-divider" /><p className="gear-price"><Coins />{price} Gold</p>{!unlocked && <p className="merchant-lock-note"><Lock size={15} />Complete {prerequisite} to unlock</p>}<div className="gear-card-action"><button className="buy-action" disabled={!unlocked || gold < price} onClick={() => buyConsumable(item.id)}>{!unlocked ? <Lock /> : <ShoppingCart />}{!unlocked ? 'Locked' : gold < price ? 'Not Enough Gold' : `Buy - ${price} Gold`}</button></div></div></article>;
    })}</div> : <>
      <p className="merchant-equipped-summary">Currently equipped: <strong>{equippedItem?.name}</strong> - {equippedItem?.statBonus} {slot === 'weapon' ? 'Attack' : 'Defense'}</p>
      <div className="merchant-grid">{catalog.map((item) => {
        const price = item.purchasePrice ?? 0; const has = owned.some((entry) => entry.itemId === item.id); const equipped = item.id === equippedId;
        const unlocked = !item.unlockDungeonId || completedDungeonIds.includes(item.unlockDungeonId);
        const prerequisite = DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId;
        const delta = item.statBonus - (equippedItem?.statBonus ?? 0); const statName = item.slot === 'weapon' ? 'Attack' : 'Defense'; const Icon = item.slot === 'weapon' ? Sword : Shield;
        return <article className={`merchant-card gear-card ${equipped ? 'gear-equipped' : ''}`} key={item.id}><div className={`merchant-art ${item.slot}`}><Icon /></div><div className="gear-card-body"><h3>{item.name}</h3><strong className="gear-primary-stat"><Icon size={20} />{item.statBonus} {statName}</strong><p className={`gear-comparison ${delta > 0 ? 'stat-up' : delta < 0 ? 'stat-down' : 'stat-same'}`}>{delta > 0 ? <ArrowUp size={16} /> : delta < 0 ? <ArrowDown size={16} /> : null}{delta > 0 ? '+' : ''}{delta} {statName}</p><div className="gear-card-divider" /><p className="gear-price"><Coins />{price} Gold</p>{!unlocked && <p className="merchant-lock-note"><Lock size={15} />Complete {prerequisite} to unlock</p>}<div className="gear-card-action">{equipped ? <b className="gear-badge equipped"><Check />Equipped</b> : has ? <b className="gear-badge owned"><CheckCircle />Owned</b> : <button className="buy-action" disabled={!unlocked || gold < price} onClick={() => buy(item.id)}>{!unlocked ? <Lock /> : <ShoppingCart />}{!unlocked ? 'Locked' : gold < price ? 'Not Enough Gold' : `Buy - ${price} Gold`}</button>}</div></div></article>;
      })}</div>
    </>}
  </main>;
}
