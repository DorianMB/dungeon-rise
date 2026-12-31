import type { LucideIcon } from 'lucide-react';
import { ChevronRight, Lock } from 'lucide-react';

export function TownNavigationCard({ icon: Icon, title, description, tone, metric, status, statusLocked = false, onClick, featured = false, disabled = false }: {
  icon: LucideIcon;
  title: string;
  description: string;
  tone: 'gold' | 'blue' | 'purple' | 'green' | 'orange';
  metric?: string;
  status?: string;
  statusLocked?: boolean;
  onClick: () => void;
  featured?: boolean;
  disabled?: boolean;
}) {
  return <button type="button" disabled={disabled} className={`town-navigation-card tone-${tone}${featured ? ' featured' : ''}${disabled ? ' locked' : ''}`} onClick={onClick}>
    <span className="town-navigation-icon"><Icon size={featured ? 48 : 40} strokeWidth={1.7} /></span>
    <span className="town-navigation-copy"><strong>{title}</strong><span>{description}</span>{(metric || status) && <small>{metric}{metric && status ? ' · ' : ''}{statusLocked && <Lock size={13} />}{status}</small>}</span>
    <ChevronRight className="town-navigation-chevron" size={22} />
  </button>;
}
