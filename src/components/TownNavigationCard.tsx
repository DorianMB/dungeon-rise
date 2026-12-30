import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';

export function TownNavigationCard({ icon: Icon, title, description, tone, metric, status, onClick, featured = false }: {
  icon: LucideIcon;
  title: string;
  description: string;
  tone: 'gold' | 'blue' | 'purple' | 'green';
  metric?: string;
  status?: string;
  onClick: () => void;
  featured?: boolean;
}) {
  return <button type="button" className={`town-navigation-card tone-${tone}${featured ? ' featured' : ''}`} onClick={onClick}>
    <span className="town-navigation-icon"><Icon size={featured ? 48 : 40} strokeWidth={1.7} /></span>
    <span className="town-navigation-copy"><strong>{title}</strong><span>{description}</span>{(metric || status) && <small>{metric}{metric && status ? ' · ' : ''}{status}</small>}</span>
    <ChevronRight className="town-navigation-chevron" size={22} />
  </button>;
}
