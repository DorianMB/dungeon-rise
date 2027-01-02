import { Backpack, ChevronDown, Coins } from 'lucide-react';
import type { Inventory } from '../../game/models/item';
import { LOOT_ITEMS } from '../../data/loot';
import { LootItemCard } from '../LootItemCardView';
import { CompactValue } from '../ui';

export function ExpeditionLootPanel({ items, value, baseValue }: { items: Inventory; value: number; baseValue: number }) {
  const quantity = items.reduce((total, entry) => total + entry.quantity, 0);
  return <details className="expedition-loot-panel">
    <summary><span className="expedition-loot-summary-icon"><Backpack size={19} /></span><span className="expedition-loot-summary-copy"><strong>Expedition Loot</strong><small>{quantity} {quantity === 1 ? 'item' : 'items'}</small></span><strong className="expedition-loot-summary-value"><Coins size={15} /><CompactValue value={value} unit="Gold" label="Estimated loot sale value" />{baseValue !== value && <small>Talent-adjusted</small>}</strong><ChevronDown className="expedition-loot-chevron" size={18} /></summary>
    {items.length === 0 ? <p className="expedition-loot-empty">Your expedition bag is empty.</p> : <div className="expedition-loot-items">{items.map((entry) => { const definition = LOOT_ITEMS.find((item) => item.id === entry.itemId); return definition ? <LootItemCard key={entry.itemId} item={definition} quantity={entry.quantity} /> : null; })}</div>}
  </details>;
}
