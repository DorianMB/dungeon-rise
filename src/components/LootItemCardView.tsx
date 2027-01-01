import { Coins } from 'lucide-react';
import type { ItemDefinition } from '../game/models/item';
import { lootVisual } from './lootItemCard';
import { BLACKSMITH_TROPHY_IDS } from '../data/blacksmith';
export function LootItemCard({ item, quantity, variant = 'default' }: { item: ItemDefinition; quantity: number; variant?: 'compact' | 'default' }) {
  const visual = lootVisual(item.id); const Icon = visual.icon; const total = item.sellPrice * quantity;
  const trophy = item.lootType === 'boss-trophy';
  const forgeNote = BLACKSMITH_TROPHY_IDS.has(item.id);
  if (variant === 'compact') return <article className={`loot-item-card compact ${trophy ? 'boss-trophy-card' : ''}`}><div className="loot-item-icon" style={{ background: visual.background, color: visual.color }}><Icon size={24} /></div><div className="loot-item-copy"><strong>{item.name}</strong>{trophy && <small className="boss-trophy-badge">Boss Trophy</small>}{forgeNote && <small className="blacksmith-loot-note">Used at the Blacksmith.</small>}{item.rarity && <small className="loot-rarity">{item.rarity}</small>}<span>{item.sellPrice} Gold each</span></div><b className="quantity-badge">x{quantity}</b><div className="loot-item-total"><Coins size={15} />{total} Gold total</div></article>;
  return <article className={`loot-item-card default ${trophy ? 'boss-trophy-card' : ''}`}><div className="loot-item-portrait" style={{ background: visual.background, color: visual.color }}><Icon size={36} /><b className="quantity-badge">x{quantity}</b></div><div className="loot-item-info"><strong>{item.name}</strong>{trophy && <small className="boss-trophy-badge">Boss Trophy</small>}{forgeNote && <small className="blacksmith-loot-note">Used at the Blacksmith.</small>}{item.rarity && <small className="loot-rarity">{item.rarity}</small>}<span>{item.sellPrice} Gold each</span><b><Coins size={16} />{total} Gold total</b></div></article>;
}
