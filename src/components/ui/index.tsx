import { useEffect, useId, useRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { AlertCircle, ArrowLeft, Check, CheckCircle2, ChevronDown, Image as ImageIcon, Info, LoaderCircle, Lock, Sparkles, TriangleAlert, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { formatCompactNumber, formatExactNumber } from '../../utils/formatNumber';
import type { ArtAssetCategory } from '../../data/artAssets';
import { ArtImage } from './ArtImage';
import type { ArtImageVariant } from './ArtImage';
import { Tooltip } from './Tooltip';
export { ArtImage } from './ArtImage';
export { Tooltip } from './Tooltip';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'success' | 'danger' | 'ghost';
export function Button({ variant = 'primary', size = 'standard', loading = false, disabled, className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: 'compact' | 'standard' | 'large'; loading?: boolean }) {
  return <button {...props} type={props.type ?? 'button'} className={`ui-button ui-button-${variant} ui-button-${size}${className ? ` ${className}` : ''}`} disabled={disabled || loading} aria-busy={loading || undefined}>
    {loading && <LoaderCircle className="ui-spin" size={17} aria-hidden="true" />}{children}
  </button>;
}

export function IconButton({ label, className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button {...props} type={props.type ?? 'button'} className={`ui-icon-button${className ? ` ${className}` : ''}`} aria-label={label} title={props.title ?? label}>{children}</button>;
}

export function Card({ children, interactive = false, selected = false, locked = false, accent, className = '', onClick }: { children: ReactNode; interactive?: boolean; selected?: boolean; locked?: boolean; accent?: 'gold' | 'success' | 'danger' | 'defense' | 'experience' | 'forge'; className?: string; onClick?: () => void }) {
  const classes = `ui-card${interactive ? ' is-interactive' : ''}${selected ? ' is-selected' : ''}${locked ? ' is-locked' : ''}${accent ? ` ui-card-${accent}` : ''}${className ? ` ${className}` : ''}`;
  return interactive ? <button type="button" className={classes} disabled={locked} onClick={onClick}>{children}</button> : <article className={classes}>{children}</article>;
}

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'locked' | 'equipped' | 'available' | 'completed';
const badgeIcons: Partial<Record<BadgeVariant, LucideIcon>> = { success: CheckCircle2, warning: TriangleAlert, danger: AlertCircle, info: Info, locked: Lock, equipped: Check, available: Sparkles, completed: CheckCircle2 };
export function Badge({ children, variant = 'default', icon, className = '' }: { children: ReactNode; variant?: BadgeVariant; icon?: LucideIcon; className?: string }) {
  const Icon = icon ?? badgeIcons[variant];
  return <span className={`ui-badge ui-badge-${variant}${className ? ` ${className}` : ''}`}>{Icon && <Icon size={14} aria-hidden="true" />}{children}</span>;
}

export function Tabs({ items, value, onChange, label }: { items: Array<{ id: string; label: string; icon?: LucideIcon; disabled?: boolean }>; value: string; onChange: (id: string) => void; label: string }) {
  return <div className="ui-tabs" role="tablist" aria-label={label}>{items.map(({ id, label: itemLabel, icon: Icon, disabled = false }) => <button key={id} type="button" role="tab" aria-selected={value === id} disabled={disabled} className={value === id ? 'active' : ''} onClick={() => onChange(id)}>{Icon && <Icon size={17} aria-hidden="true" />}{itemLabel}</button>)}</div>;
}

export function Select({ children, className = '', compact = false, leadingIcon: LeadingIcon, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { compact?: boolean; leadingIcon?: LucideIcon }) {
  return <span className={`ui-select${compact ? ' is-compact' : ''}${LeadingIcon ? ' has-leading-icon' : ''}${className ? ` ${className}` : ''}`}>
    {LeadingIcon && <LeadingIcon className="ui-select-leading" size={16} aria-hidden="true" />}
    <select {...props} className="ui-select-control">{children}</select>
    <ChevronDown className="ui-select-chevron" size={16} aria-hidden="true" />
  </span>;
}

export type ProgressVariant = 'health' | 'enemy-health' | 'experience' | 'attack' | 'generic';
export function ProgressBar({ value, max = 100, variant = 'generic', label, showValues = false, currentValue, maximumValue }: { value: number; max?: number; variant?: ProgressVariant; label: string; showValues?: boolean; currentValue?: number; maximumValue?: number }) {
  const percent = max > 0 && Number.isFinite(value) ? Math.min(100, Math.max(0, value / max * 100)) : 0;
  return <div className={`ui-progress ui-progress-${variant}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={maximumValue ?? max} aria-valuenow={Math.min(maximumValue ?? max, Math.max(0, currentValue ?? value))}>
    {showValues && <span className="ui-progress-values"><span>{currentValue ?? value}</span><span>{maximumValue ?? max}</span></span>}
    <span className="ui-progress-track"><span className="ui-progress-fill" style={{ width: `${percent}%` }} /></span>
  </div>;
}

export interface ModalProps { open: boolean; title: ReactNode; children: ReactNode; onClose?: () => void; closeOnEscape?: boolean; closeOnOverlay?: boolean; busy?: boolean; labelledBy?: string; className?: string; }
export function Modal({ open, title, children, onClose, closeOnEscape = true, closeOnOverlay = true, busy = false, labelledBy, className = '' }: ModalProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  const busyRef = useRef(busy);
  const closeOnEscapeRef = useRef(closeOnEscape);
  const closeOnOverlayRef = useRef(closeOnOverlay);
  onCloseRef.current = onClose;
  busyRef.current = busy;
  closeOnEscapeRef.current = closeOnEscape;
  closeOnOverlayRef.current = closeOnOverlay;
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closeOnEscapeRef.current && !busyRef.current) { event.preventDefault(); onCloseRef.current?.(); return; }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) { event.preventDefault(); dialogRef.current.focus(); return; }
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.style.overflow = previousOverflow; previousFocus?.focus(); };
  }, [open]);
  if (!open) return null;
  return <div className={`ui-modal-backdrop${className ? ` ${className}-backdrop` : ''}`} onMouseDown={(event) => { if (closeOnOverlayRef.current && !busyRef.current && event.target === event.currentTarget) onCloseRef.current?.(); }}>
    <section ref={dialogRef} className={`ui-modal${className ? ` ${className}` : ''}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy ?? titleId} tabIndex={-1}>
      <header className="ui-modal-header"><h2 id={labelledBy ?? titleId}>{title}</h2>{onClose && <IconButton label="Close dialog" disabled={busy} onClick={onClose}><X size={19} /></IconButton>}</header>
      <div className="ui-modal-content">{children}</div>
    </section>
  </div>;
}

export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel, danger = false, busy = false }: { open: boolean; title: string; message: ReactNode; confirmLabel: string; onConfirm: () => void; onCancel: () => void; danger?: boolean; busy?: boolean }) {
  return <Modal open={open} title={title} onClose={onCancel} busy={busy}>
    <p>{message}</p><div className="ui-dialog-actions"><Button variant="secondary" disabled={busy} onClick={onCancel}>Cancel</Button><Button variant={danger ? 'danger' : 'primary'} loading={busy} onClick={onConfirm}>{confirmLabel}</Button></div>
  </Modal>;
}

export function EmptyState({ icon: Icon, title, description, action }: { icon?: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return <section className="ui-empty-state"><span>{Icon && <Icon size={28} aria-hidden="true" />}</span><h3>{title}</h3>{description && <p>{description}</p>}{action}</section>;
}

export function IllustrationFrame({ alt, src, icon: Icon, tone = 'neutral', className = '', category = 'town', assetId = '', loading = 'lazy', fetchPriority = 'auto', variant, objectFit, objectPosition }: { alt: string; src?: string; icon?: LucideIcon; tone?: 'neutral' | 'weapon' | 'armor' | 'enemy' | 'gold' | 'experience' | 'success' | 'defense' | 'forge'; className?: string; category?: ArtAssetCategory; assetId?: string; loading?: 'eager' | 'lazy'; fetchPriority?: 'high' | 'low' | 'auto'; variant?: ArtImageVariant; objectFit?: 'cover' | 'contain'; objectPosition?: string }) {
  return <ArtImage className={`ui-illustration-frame ui-illustration-frame-${tone}${className ? ` ${className}` : ''}`} category={category} assetId={assetId} src={src} icon={Icon ?? ImageIcon} iconSize={48} alt={alt} loading={loading} fetchPriority={fetchPriority} variant={variant} objectFit={objectFit} objectPosition={objectPosition} />;
}

export function SectionHeader({ icon: Icon, title, description, action, className = '' }: { icon?: LucideIcon; title: string; description?: string; action?: ReactNode; className?: string }) {
  return <header className={`ui-section-header${className ? ` ${className}` : ''}`}><div>{Icon && <Icon size={20} aria-hidden="true" />}<div><h2>{title}</h2>{description && <p>{description}</p>}</div></div>{action}</header>;
}

export function PageHeader({ icon: Icon, title, description, context, onBack, backLabel = 'Back to Town', backDisabled = false, actions }: { icon?: LucideIcon; title: string; description?: string; context?: ReactNode; onBack?: () => void; backLabel?: string; backDisabled?: boolean; actions?: ReactNode }) {
  return <header className="ui-page-header"><div className="ui-page-heading"><span className="ui-page-icon">{Icon && <Icon size={24} aria-hidden="true" />}</span><div><h1>{title}</h1>{description && <p>{description}</p>}{context && <div className="ui-page-context">{context}</div>}</div></div><div className="ui-page-actions">{actions}{onBack && <Button variant="secondary" disabled={backDisabled} onClick={onBack}><ArrowLeft size={17} aria-hidden="true" />{backLabel}</Button>}</div></header>;
}

export function PageContainer({ children, size = 'standard', className = '' }: { children: ReactNode; size?: 'narrow' | 'standard' | 'wide'; className?: string }) {
  return <div className={`ui-page-container ui-page-container-${size}${className ? ` ${className}` : ''}`}>{children}</div>;
}

export type ResourceTone = 'gold' | 'experience' | 'talent' | 'success' | 'danger' | 'defense' | 'forge';
export function CompactValue({ value, unit, className = '', label, tooltipContent }: { value: number; unit?: string; className?: string; label?: string; tooltipContent?: ReactNode }) {
  const compact = formatCompactNumber(value);
  const exact = formatExactNumber(value);
  const exactLabel = `${exact}${unit ? ` ${unit}` : ''}`;
  const content = <span className={className}>{compact}{unit ? ` ${unit}` : ''}</span>;
  return compact === exact ? content : <Tooltip content={tooltipContent ?? exactLabel} label={label ?? exactLabel} className="ui-compact-value-tooltip">{content}</Tooltip>;
}

export function ResourceDisplay({ label, value, icon: Icon, tone = 'gold', exactLabel, compact = false, className = '' }: { label: string; value: number; icon: LucideIcon; tone?: ResourceTone; exactLabel?: string; compact?: boolean; className?: string }) {
  const exact = `${formatExactNumber(value)} ${exactLabel ?? label}`;
  return <Tooltip content={exact} label={exact} className={`ui-resource ui-resource-${tone}${compact ? ' is-compact' : ''}${className ? ` ${className}` : ''}`}>
    <span className="ui-resource-value"><span className="ui-resource-icon"><Icon size={compact ? 17 : 19} aria-hidden="true" /></span><strong className="ui-tabular-numeric">{formatCompactNumber(value)}</strong><span className="ui-resource-label">{label}</span></span>
  </Tooltip>;
}

export type SaveIndicatorStatus = 'idle' | 'saving' | 'success' | 'error';
export function SaveStatusIndicator({ status, message }: { status: SaveIndicatorStatus; message?: string | null }) {
  const content = status === 'saving' ? 'Saving...' : status === 'success' ? 'Game saved' : status === 'error' ? message ? `Save failed: ${message}` : 'Save failed' : 'Save status';
  const Icon = status === 'saving' ? LoaderCircle : status === 'success' ? CheckCircle2 : status === 'error' ? AlertCircle : CheckCircle2;
  return <Tooltip content={content} className={`ui-save-status ui-save-status-${status}`}><span className="ui-save-status-icon" aria-hidden="true">{status !== 'idle' && <Icon size={17} className={status === 'saving' ? 'ui-spin' : ''} />}</span><span>{status === 'saving' ? 'Saving' : status === 'success' ? 'Saved' : status === 'error' ? 'Save failed' : ''}</span></Tooltip>;
}

