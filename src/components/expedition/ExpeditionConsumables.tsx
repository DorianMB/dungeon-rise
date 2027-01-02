import { CheckCircle, ChevronDown, FlaskRound, HeartPlus, Shield, Swords } from 'lucide-react';
import type { Inventory } from '../../game/models/item';
import { CONSUMABLES } from '../../data/equipment';
import { ArtImage } from '../ui/ArtImage';
import { Tooltip } from '../ui/Tooltip';
import { calculatePotionHealing } from '../../game/formulas/stats';

export function ExpeditionConsumables({ owned, currentHp, maxHp, attackBonus, defenseBonus, potionHealing, potionHealingRatio, disabled, message, onUse, secondsUntilAction }: {
  owned: Inventory; currentHp: number; maxHp: number; attackBonus: number; defenseBonus: number; potionHealing: number; potionHealingRatio: number; disabled: boolean; message: string | null; onUse: (itemId: string) => void; secondsUntilAction?: number | null;
}) {
  const groups = [
    { key: 'heal', title: 'Health', tone: 'health', active: 0 },
    { key: 'attack-boost', title: 'Attack', tone: 'attack', active: attackBonus },
    { key: 'defense-boost', title: 'Defense', tone: 'defense', active: defenseBonus },
  ] as const;
  return <section className="expedition-consumables"><header><h2>Consumables</h2><FlaskRound size={18} aria-hidden="true" /></header><div className="expedition-consumable-groups">{groups.map((group) => {
    const entries = owned.flatMap((entry) => { const item = CONSUMABLES.find((definition) => definition.id === entry.itemId); return item && item.effect === group.key && entry.quantity > 0 ? [{ item, quantity: entry.quantity }] : []; });
    const content = entries.map(({ item, quantity }) => {
      const active = group.key === 'attack-boost' ? attackBonus > 0 : group.key === 'defense-boost' ? defenseBonus > 0 : false;
      const fullHealth = item.effect === 'heal' && currentHp >= maxHp;
      const healing = item.effect === 'heal' ? calculatePotionHealing(item.healing, potionHealing, potionHealingRatio) : 0;
      const description = item.effect === 'heal' ? `Restore up to ${healing} HP` : item.effect === 'attack-boost' ? `+${item.amount} ATK` : `+${item.amount} DEF`;
      const Icon = item.effect === 'heal' ? HeartPlus : item.effect === 'attack-boost' ? Swords : Shield;
      const restriction = item.effect === 'heal' ? 'Cannot be used at full health.' : `Only one ${item.effect === 'attack-boost' ? 'attack' : 'defense'} boost can be active at a time; it remains active for the expedition.`;
      const details = <div className="consumable-tooltip"><ArtImage category="consumables" assetId={item.id} icon={Icon} alt="" iconSize={38} /><strong>{item.name} Â· Ã—{quantity}</strong><span>{item.effect === 'heal' ? `Restores up to ${healing} HP (${item.healing} base${potionHealing > 0 ? ` + ${potionHealing} Potion Mastery` : ''}${potionHealingRatio > 0 ? `, then +${Math.round(potionHealingRatio * 100)}% Soulstone` : ''}), limited by missing HP.` : `Adds +${item.amount} ${item.effect === 'attack-boost' ? 'Attack' : 'Defense'} until the expedition ends.`}</span><small>{restriction}</small></div>;
      return <article className={`expedition-consumable-row type-${group.tone}`} key={item.id}><Tooltip variant="item" content={details} label={`${item.name}, quantity ${quantity}. ${description}. ${restriction}`} className="expedition-consumable-tooltip"><span className="expedition-consumable-icon"><ArtImage category="consumables" assetId={item.id} icon={Icon} alt="" iconSize={24} /></span></Tooltip><span className="expedition-consumable-copy"><strong>{item.name} <small>Ã—{quantity}</small></strong><span>{description}</span>{(active || fullHealth) && <small className="expedition-consumable-state">{active ? 'Buff active' : 'Full Health'}</small>}</span><button type="button" disabled={disabled || active || fullHealth} onClick={() => onUse(item.id)}>{active ? 'Active' : <><CheckCircle size={15} />Use</>}</button></article>;
    });
    return <section className={`expedition-consumable-category category-${group.tone}`} key={group.key}><header><h3>{group.title}</h3>{group.active > 0 && <span className="active-buff-badge"><CheckCircle size={13} />Active Â· +{group.active}</span>}</header>{content.length > 3 ? <details className="consumable-group-details"><summary>{content.length} items <ChevronDown size={15} /></summary><div>{content}</div></details> : <div>{content}</div>}</section>;
  })}</div>{message && <p className="consumable-use-feedback" role="status">{message}</p>}{secondsUntilAction !== undefined && secondsUntilAction !== null && <p className="expedition-consumable-countdown">Next automated action in {secondsUntilAction.toFixed(1)}s</p>}</section>;
}
