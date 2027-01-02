import { ArrowDown, ArrowUp, Check, CheckCircle, Coins, Lock, Shield, ShoppingCart, Sparkles, Sword } from 'lucide-react';
import type { EquipmentDefinition } from '../game/models/item';
import type { DungeonVisual } from './dungeonVisuals';
import { ArtImage } from './ui/ArtImage';

export type EquipmentCardStatus = 'available' | 'locked' | 'owned' | 'equipped';
export function EquipmentCard({ item, visual, status, price, showPrice = true, canAfford = false, comparison, lockRequirement, sellPrice, displayName, displayedStat, upgradeAvailable = false, className = '', onBuy, onEquip, onSell }: {
  item: EquipmentDefinition; visual?: DungeonVisual; status: EquipmentCardStatus; price?: number | null; showPrice?: boolean; canAfford?: boolean; comparison?: number;
  displayName?: string; displayedStat?: number; upgradeAvailable?: boolean; className?: string;
  lockRequirement?: string; sellPrice?: number | null; onBuy?: () => void; onEquip?: () => void; onSell?: () => void;
}) {
  const Icon = item.slot === 'weapon' ? Sword : Shield;
  const statName = item.slot === 'weapon' ? 'ATK' : 'DEF';
  const itemPrice = price === undefined ? item.purchasePrice : price;
  return <article className={`merchant-card gear-card equipment-card-v152 status-${status} ${status === 'equipped' ? 'gear-equipped' : ''} ${className}`}>
    <div className={`merchant-art ${item.slot}`} style={{ color: visual?.accent, background: visual?.background }}><ArtImage category="equipment" assetId={item.id} icon={Icon} alt={`${item.name} equipment artwork`} iconSize={96} variant="item-card" objectFit="contain" /></div>
    <div className="gear-card-body">
      <h3>{displayName ?? item.name}</h3>
      <strong className={`gear-primary-stat ${item.slot}`}><Icon size={20} />{new Intl.NumberFormat('en-US').format(displayedStat ?? item.statBonus)} {statName}</strong>
      {comparison !== undefined && <p className={`gear-comparison ${comparison > 0 ? 'stat-up' : comparison < 0 ? 'stat-down' : 'stat-same'}`}>{comparison > 0 ? <ArrowUp size={16} /> : comparison < 0 ? <ArrowDown size={16} /> : null}{comparison > 0 ? '+' : ''}{comparison} {statName} vs equipped</p>}
      {upgradeAvailable && <span className="merchant-upgrade-available"><Sparkles size={14} />Upgrade Available</span>}
      <div className="gear-card-divider" />
      {showPrice && itemPrice !== undefined && <p className="gear-price"><Coins />{itemPrice === null ? 'Starting gear' : `${new Intl.NumberFormat('en-US').format(itemPrice)} Gold`}</p>}
      {status === 'locked' && lockRequirement && <p className="merchant-lock-note"><Lock size={15} />Complete {lockRequirement} to unlock</p>}
      <div className="gear-card-action">
        {status === 'equipped' ? <b className="gear-badge equipped"><Check />Equipped</b> : status === 'owned' && !onEquip && !onSell ? <b className="gear-badge owned"><CheckCircle />Owned</b> : status === 'locked' ? <button className="buy-action" disabled><Lock />Locked</button> : status === 'available' ? <button className="buy-action" disabled={!canAfford || itemPrice === null} onClick={onBuy}><ShoppingCart />{!canAfford ? 'Not Enough Gold' : `Buy - ${new Intl.NumberFormat('en-US').format(itemPrice ?? 0)} Gold`}</button> : <div className="equipment-card-actions">{onEquip && <button className="equip-action" onClick={onEquip}>{item.slot === 'weapon' ? <Sword /> : <Shield />}Equip</button>}{onSell && sellPrice !== null && sellPrice !== undefined && <button className="sell-action" onClick={onSell}><Coins />Sell · {new Intl.NumberFormat('en-US').format(sellPrice)} Gold</button>}</div>}
      </div>
    </div>
  </article>;
}
