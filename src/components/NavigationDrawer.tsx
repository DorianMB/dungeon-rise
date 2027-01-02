import { useEffect, useRef } from 'react';
import { Anvil, Backpack, ChartColumn, Compass, House, Settings, Sparkles, Store, Swords, Users, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import project from '../../package.json';
import { displayGameVersion } from '../utils/displayVersion';
import type { TownDestination } from './TownView';
import { IconButton } from './ui';

export type AppRoute = TownDestination | 'settings' | 'income-statistics';

interface NavigationDrawerProps {
  open: boolean;
  active: AppRoute;
  lockedReason: string | null;
  expeditionActive: boolean;
  blacksmithUnlocked: boolean;
  blacksmithRequirement: string;
  guildUnlocked: boolean;
  guildRequirement: string;
  talentPoints: number;
  pendingGuildRewards: number;
  onClose: () => void;
  onNavigate: (destination: AppRoute) => void;
}

interface Destination { id: AppRoute; label: string; icon: LucideIcon; disabled?: boolean; reason?: string; badge?: number; }

export function NavigationDrawer({ open, active, lockedReason, expeditionActive, blacksmithUnlocked, blacksmithRequirement, guildUnlocked, guildRequirement, talentPoints, pendingGuildRewards, onClose, onNavigate }: NavigationDrawerProps) {
  const drawerRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawerRef.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onCloseRef.current(); return; }
      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = [...drawerRef.current.querySelectorAll<HTMLElement>('button:not(:disabled)')];
      if (!focusable.length) { event.preventDefault(); drawerRef.current.focus(); return; }
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => { document.removeEventListener('keydown', handleKeyDown); document.body.style.overflow = previousOverflow; previousFocus?.focus(); };
  }, [open]);

  const mainDestinations: Destination[] = [
    { id: 'town', label: 'Town', icon: House },
    { id: 'exploration', label: 'Exploration', icon: Compass },
    { id: 'inventory', label: 'Inventory', icon: Backpack },
    { id: 'merchant', label: 'Merchant', icon: Store },
    { id: 'blacksmith', label: 'Blacksmith', icon: Anvil, disabled: !blacksmithUnlocked, reason: blacksmithUnlocked ? undefined : `Requires completing ${blacksmithRequirement}.` },
    { id: 'talents', label: 'Talents', icon: Sparkles, badge: talentPoints > 0 ? talentPoints : undefined },
    { id: 'guild', label: "Explorer's Guild", icon: Users, disabled: !guildUnlocked, reason: guildUnlocked ? undefined : `Requires completing ${guildRequirement}.`, badge: pendingGuildRewards > 0 ? pendingGuildRewards : undefined },
  ];
  const secondaryDestinations: Destination[] = [
    { id: 'income-statistics', label: 'Income Statistics', icon: ChartColumn },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];
  const blockedReason = lockedReason ?? (expeditionActive ? 'Return to Town before opening another area.' : null);
  const renderDestination = (destination: Destination) => {
    const disabled = Boolean(blockedReason || destination.disabled);
    const reason = blockedReason ?? destination.reason;
    const Icon = destination.icon;
    return <button key={destination.id} className={`navigation-destination${active === destination.id ? ' is-active' : ''}${disabled ? ' is-disabled' : ''}`} type="button" disabled={disabled} title={reason} aria-current={active === destination.id ? 'page' : undefined} onClick={() => onNavigate(destination.id)}>
      <Icon size={20} aria-hidden="true" /><span>{destination.label}</span>{destination.badge !== undefined && <b className="navigation-badge">{destination.badge}</b>}
      {disabled && reason && <small>{reason}</small>}
    </button>;
  };

  return <>
    <button className={`navigation-overlay${open ? ' is-open' : ''}`} type="button" aria-label="Close navigation" tabIndex={open ? 0 : -1} onClick={onClose} />
    <aside ref={drawerRef} id="navigation-drawer" className={`navigation-drawer${open ? ' is-open' : ''}`} role={open ? 'dialog' : undefined} aria-modal={open || undefined} aria-hidden={!open} aria-label="Main navigation" tabIndex={-1} inert={!open}>
      <header className="navigation-drawer-header"><span className="navigation-drawer-brand"><Swords size={23} /><strong>Dungeonrise</strong></span><IconButton label="Close navigation" onClick={onClose}><X size={20} /></IconButton></header>
      {blockedReason && <p className="navigation-lock-notice">{blockedReason}</p>}
      <nav className="navigation-drawer-links" aria-label="Game navigation">{mainDestinations.map(renderDestination)}</nav>
      <div className="navigation-divider" />
      <nav className="navigation-drawer-links" aria-label="Tools and settings">{secondaryDestinations.map(renderDestination)}</nav>
      <footer className="navigation-drawer-footer">{displayGameVersion(project.version)}</footer>
    </aside>
  </>;
}
