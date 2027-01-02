import { useId, type ChangeEvent, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { ArtAssetCategory } from '../../data/artAssets';
import { ArtImage } from '../ui/ArtImage';
import type { ArtImageVariant } from '../ui/ArtImage';

export function ItemVisual({ icon, color, background, size = 40, className = '', artCategory, assetId, alt = '', variant = 'thumbnail' }: { icon: LucideIcon; color: string; background: string; size?: number; className?: string; artCategory?: ArtAssetCategory; assetId?: string; alt?: string; variant?: ArtImageVariant }) {
  return <span className={`item-visual ${className}`} style={{ color, background }} aria-hidden="true"><ArtImage category={artCategory ?? 'loot'} assetId={assetId ?? ''} icon={icon} alt={alt} iconSize={size} variant={variant} /></span>;
}

export function ItemQuantityBadge({ quantity, className = '' }: { quantity: number; className?: string }) {
  return <b className={`item-quantity-badge${className ? ` ${className}` : ''}`}>×{quantity}</b>;
}

export function ItemCard({ title, icon, color, background, quantity, selected = false, onSelect, children, className = '', artCategory, assetId }: { title: string; icon: LucideIcon; color: string; background: string; quantity?: number; selected?: boolean; onSelect: () => void; children: ReactNode; className?: string; artCategory?: ArtAssetCategory; assetId?: string }) {
  return <button type="button" className={`item-card${selected ? ' is-selected' : ''}${className ? ` ${className}` : ''}`} aria-pressed={selected} onClick={onSelect}>
    <span className="item-card-art"><ItemVisual icon={icon} color={color} background={background} size={42} artCategory={artCategory} assetId={assetId} variant="item-card" />{quantity !== undefined && <ItemQuantityBadge quantity={quantity} />}</span>
    <span className="item-card-body"><strong>{title}</strong>{children}</span>
  </button>;
}

export function ItemDetailsPanel({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return <aside className={`item-details-panel${className ? ` ${className}` : ''}`} aria-label={`${title} details`}><h2>{title}</h2>{children}</aside>;
}

export function EquipmentComparison({ current, proposed, label = 'vs equipped' }: { current: number; proposed: number; label?: string }) {
  const difference = proposed - current;
  return <p className={`equipment-comparison ${difference > 0 ? 'is-positive' : difference < 0 ? 'is-negative' : 'is-neutral'}`}>
    {difference > 0 ? '↑ ' : difference < 0 ? '↓ ' : ''}{difference > 0 ? '+' : ''}{difference} {label}
  </p>;
}

export function ItemPrice({ label = 'Value', value, tone = 'gold' }: { label?: string; value: number; tone?: 'gold' | 'muted' | 'success' }) {
  return <span className={`item-price tone-${tone}`}><span>{label}</span><strong>{new Intl.NumberFormat('en-US').format(value)} Gold</strong></span>;
}

export function ItemFilters<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (value: T) => void }) {
  return <nav className="item-filters" aria-label={label}>{options.map((option) => <button type="button" key={option} className={value === option ? 'active' : ''} aria-pressed={value === option} onClick={() => onChange(option)}>{option}</button>)}</nav>;
}

export function QuantitySelector({ value, onChange, disabled = false, presets = [1, 5, 10], max, label = 'Quantity' }: { value: string; onChange: (value: string) => void; disabled?: boolean; presets?: readonly number[]; max?: number; label?: string }) {
  const inputId = useId();
  const parsed = Number(value);
  const valid = Number.isSafeInteger(parsed) && parsed > 0 && (max === undefined || parsed <= max);
  const change = (next: number) => { if (!Number.isSafeInteger(next) || next < 1) return; onChange(String(max === undefined ? next : Math.min(max, next))); };
  const handleInput = (event: ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.value);
  return <div className="quantity-selector">
    <label htmlFor={inputId}>{label}</label>
    <div className="quantity-stepper"><button type="button" aria-label="Decrease quantity" disabled={disabled || !valid || parsed <= 1} onClick={() => change(parsed - 1)}>−</button><input id={inputId} type="number" min="1" step="1" inputMode="numeric" value={value} disabled={disabled} aria-invalid={!valid} onChange={handleInput} /><button type="button" aria-label="Increase quantity" disabled={disabled || (max !== undefined && valid && parsed >= max)} onClick={() => change(valid ? parsed + 1 : 1)}>+</button></div>
    <div className="quantity-presets">{presets.map((preset) => <button type="button" key={preset} disabled={disabled || (max !== undefined && preset > max)} onClick={() => change(preset)}>{preset}</button>)}</div>
    {max !== undefined && <small>Maximum affordable: {new Intl.NumberFormat('en-US').format(max)}</small>}
  </div>;
}
