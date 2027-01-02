import { Coins, Info } from 'lucide-react';
import type { ItemDefinition } from '../game/models/item';
import { lootVisual } from './lootItemCard';
import { BLACKSMITH_TROPHY_IDS } from '../data/blacksmith';
import { formatExactNumber } from '../utils/formatNumber';
import { ItemQuantityBadge, ItemVisual } from './items/ItemComponents';
import { Tooltip } from './ui';

export interface LootItemCardProps {
  item: ItemDefinition;
  quantity: number;
  variant?: 'compact' | 'default';
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
  totalValue?: number;
  adjustedTotal?: number;
}

export function LootItemCard({ item, quantity, variant = 'default', selected = false, onSelect, className = '', totalValue, adjustedTotal }: LootItemCardProps) {
  const visual = lootVisual(item.id);
  const Icon = visual.icon;
  const total = totalValue ?? item.sellPrice * quantity;
  const trophy = item.lootType === 'boss-trophy';
  const protectedItem = item.autoSellPolicy === 'protected';
  const forgeNote = BLACKSMITH_TROPHY_IDS.has(item.id);
  const cardClass = `loot-item-card ${variant}${trophy ? ' boss-trophy-card' : ''}${protectedItem ? ' is-protected' : ''}${selected ? ' is-selected' : ''}${className ? ` ${className}` : ''}`;
  const details = <div className="ui-tooltip-item-content"><header><ItemVisual icon={Icon} color={visual.color} background={visual.background} size={48} className="ui-tooltip-art" artCategory="loot" assetId={item.id} variant="tooltip" /><div><strong>{item.name}</strong><span>{trophy ? 'Boss Trophy' : 'Loot'}{item.rarity ? ` · ${item.rarity}` : ''}</span></div></header><dl><div><dt>Quantity</dt><dd>{formatExactNumber(quantity)}</dd></div><div><dt>Unit Value</dt><dd>{formatExactNumber(item.sellPrice)} Gold</dd></div><div><dt>Total Value</dt><dd>{formatExactNumber(total)} Gold</dd></div>{adjustedTotal !== undefined && adjustedTotal !== total && <div><dt>Talent-adjusted sale</dt><dd>{formatExactNumber(adjustedTotal)} Gold</dd></div>}</dl>{forgeNote && <small>Used at the Blacksmith.</small>}{protectedItem && <small>Protected from automatic sale.</small>}</div>;
  const content = <><div className="loot-item-portrait" style={{ background: visual.background, color: visual.color }}><ItemVisual icon={Icon} color={visual.color} background={visual.background} size={36} className="loot-item-art" artCategory="loot" assetId={item.id} variant="loot" /><ItemQuantityBadge className="loot-item-quantity" quantity={quantity} /></div><div className="loot-item-info"><strong>{item.name}</strong>{trophy && <small className="boss-trophy-badge">Boss Trophy</small>}{forgeNote && <small className="blacksmith-loot-note">Used at the Blacksmith.</small>}{item.rarity && <small className="loot-rarity">{item.rarity}</small>}<span>{formatExactNumber(item.sellPrice)} Gold each</span><b><Coins size={16} />{formatExactNumber(total)} Gold total</b>{adjustedTotal !== undefined && adjustedTotal !== total && <small className="loot-item-adjusted-value">Talent-adjusted sale: {formatExactNumber(adjustedTotal)} Gold</small>}</div></>;

  if (onSelect) return <div className="loot-item-card-select-shell"><button type="button" className={cardClass} aria-pressed={selected} onClick={onSelect}>{content}</button><Tooltip content={details} variant="item" label={`More information about ${item.name}`} className="loot-item-info-tooltip"><Info size={15} aria-hidden="true" /></Tooltip></div>;

  if (variant === 'compact') return <Tooltip content={details} variant="item" label={`More information about ${item.name}`} className="loot-item-card-tooltip is-compact"><article className={cardClass}><ItemVisual icon={Icon} color={visual.color} background={visual.background} size={24} className="loot-item-icon" artCategory="loot" assetId={item.id} variant="loot" /><div className="loot-item-copy"><strong>{item.name}</strong>{trophy && <small className="boss-trophy-badge">Boss Trophy</small>}{forgeNote && <small className="blacksmith-loot-note">Used at the Blacksmith.</small>}{item.rarity && <small className="loot-rarity">{item.rarity}</small>}<span>{formatExactNumber(item.sellPrice)} Gold each</span></div><ItemQuantityBadge className="quantity-badge" quantity={quantity} /><div className="loot-item-total"><Coins size={15} />{formatExactNumber(total)} Gold total</div></article></Tooltip>;

  return <Tooltip content={details} variant="item" label={`More information about ${item.name}`} className="loot-item-card-tooltip"><article className={cardClass}>{content}</article></Tooltip>;
}
