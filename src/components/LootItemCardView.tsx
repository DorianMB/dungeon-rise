import { Coins, Info } from 'lucide-react';
import type { ItemDefinition } from '../game/models/item';
import { lootVisual } from './lootItemCard';
import { BLACKSMITH_TROPHY_IDS } from '../data/blacksmith';
import { formatExactNumber } from '../utils/formatNumber';
import { ItemQuantityBadge, ItemVisual } from './items/ItemComponents';
import { Tooltip } from './ui';
import { adjustedLootSale } from '../game/formulas/stats';
import { getTalentBonuses } from '../game/systems/progression/progression';
import { TALENTS } from '../data/talents';
import { useExpeditionStore } from '../stores/expeditionStore';
import { CompactValue } from './ui';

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
  const unlockedTalents = useExpeditionStore((state) => state.unlockedTalents);
  const saleBonus = getTalentBonuses(unlockedTalents, TALENTS).lootSaleIncrease;
  const estimatedSale = adjustedTotal ?? adjustedLootSale(total, saleBonus);
  const bonusValue = estimatedSale - total;
  const trophy = item.lootType === 'boss-trophy';
  const protectedItem = item.autoSellPolicy === 'protected';
  const forgeNote = BLACKSMITH_TROPHY_IDS.has(item.id);
  const cardClass = `loot-item-card ${variant}${trophy ? ' boss-trophy-card' : ''}${protectedItem ? ' is-protected' : ''}${selected ? ' is-selected' : ''}${className ? ` ${className}` : ''}`;
  const details = <div className="ui-tooltip-item-content"><header><ItemVisual icon={Icon} color={visual.color} background={visual.background} size={48} className="ui-tooltip-art" artCategory="loot" assetId={item.id} variant="tooltip" /><div><strong>{item.name}</strong><span>{trophy ? 'Boss Trophy' : 'Loot'}{item.rarity ? ` · ${item.rarity}` : ''}</span></div></header><dl><div><dt>Quantity</dt><dd>{formatExactNumber(quantity)}</dd></div><div><dt>Base unit value</dt><dd>{formatExactNumber(item.sellPrice)} Gold</dd></div><div><dt>Base total value</dt><dd>{formatExactNumber(total)} Gold</dd></div>{saleBonus > 0 && <><div><dt>Sale value bonus</dt><dd>+{formatExactNumber(saleBonus * 100)}%</dd></div><div><dt>Bonus value</dt><dd>{formatExactNumber(bonusValue)} Gold</dd></div></>}<div><dt>Estimated sale value</dt><dd>{formatExactNumber(estimatedSale)} Gold</dd></div></dl>{forgeNote && <small>Used at the Blacksmith.</small>}{protectedItem && <small>Protected from automatic sale.</small>}</div>;
  const content = <><div className="loot-item-portrait" style={{ background: visual.background, color: visual.color }}><ItemVisual icon={Icon} color={visual.color} background={visual.background} size={36} className="loot-item-art" artCategory="loot" assetId={item.id} variant="loot" /><ItemQuantityBadge className="loot-item-quantity" quantity={quantity} /></div><div className="loot-item-info"><strong>{item.name}</strong><small className={`boss-trophy-badge${trophy ? ' is-visible' : ''}`} aria-hidden={!trophy}>{trophy ? 'Boss Trophy' : ' '}</small><span><CompactValue value={item.sellPrice} unit="Gold each" /></span><b><Coins size={16} /><CompactValue value={estimatedSale} unit="Gold total" /></b></div></>;
  const compactContent = <><ItemVisual icon={Icon} color={visual.color} background={visual.background} size={24} className="loot-item-icon" artCategory="loot" assetId={item.id} variant="loot" /><div className="loot-item-copy"><strong>{item.name}</strong><small className={`boss-trophy-badge${trophy ? ' is-visible' : ''}`} aria-hidden={!trophy}>{trophy ? 'Boss Trophy' : ' '}</small><span><CompactValue value={item.sellPrice} unit="Gold each" /></span></div><ItemQuantityBadge className="quantity-badge" quantity={quantity} /><div className="loot-item-total"><Coins size={15} /><CompactValue value={estimatedSale} unit="Gold total" /></div></>;

  if (onSelect) return <div className={`loot-item-card-select-shell${variant === 'compact' ? ' is-compact' : ''}`}><button type="button" className={cardClass} aria-pressed={selected} onClick={onSelect}>{variant === 'compact' ? compactContent : content}</button><Tooltip content={details} variant="item" label={`More information about ${item.name}`} className="loot-item-info-tooltip"><Info size={15} aria-hidden="true" /></Tooltip></div>;

  if (variant === 'compact') return <Tooltip content={details} variant="item" label={`More information about ${item.name}`} className="loot-item-card-tooltip is-compact"><article className={cardClass}><ItemVisual icon={Icon} color={visual.color} background={visual.background} size={24} className="loot-item-icon" artCategory="loot" assetId={item.id} variant="loot" /><div className="loot-item-copy"><strong>{item.name}</strong><small className={`boss-trophy-badge${trophy ? ' is-visible' : ''}`} aria-hidden={!trophy}>{trophy ? 'Boss Trophy' : ' '}</small><span><CompactValue value={item.sellPrice} unit="Gold each" /></span></div><ItemQuantityBadge className="quantity-badge" quantity={quantity} /><div className="loot-item-total"><Coins size={15} /><CompactValue value={estimatedSale} unit="Gold total" /></div></article></Tooltip>;

  return <Tooltip content={details} variant="item" label={`More information about ${item.name}`} className="loot-item-card-tooltip"><article className={cardClass}>{content}</article></Tooltip>;
}
