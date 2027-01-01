import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight, Lock } from 'lucide-react';
import { IllustrationFrame } from './ui';

export type TownCardTone = 'gold' | 'blue' | 'purple' | 'green' | 'orange';

export function TownNavigationCard({ icon: Icon, title, tone, artAssetId, children, onClick, wide = false, disabled = false, locked = false, lockMessage }: {
  icon: LucideIcon;
  title: string;
  tone: TownCardTone;
  artAssetId: string;
  children: ReactNode;
  onClick: () => void;
  wide?: boolean;
  disabled?: boolean;
  locked?: boolean;
  lockMessage?: string;
}) {
  return <button type="button" className={`town-card town-card-${tone}${wide ? ' is-wide' : ''}${locked ? ' is-locked' : ''}`} disabled={disabled} onClick={onClick}>
    <IllustrationFrame className="town-card-art" category="town" assetId={artAssetId} icon={Icon} alt="" tone={tone === 'blue' ? 'defense' : tone === 'orange' ? 'forge' : tone === 'gold' ? 'gold' : tone === 'green' ? 'success' : 'experience'} />
    <span className="town-card-content">
      <span className="town-card-heading"><strong>{title}</strong><ChevronRight className="town-card-chevron" size={21} aria-hidden="true" /></span>
      {locked && lockMessage && <span className="town-card-lock"><Lock size={14} aria-hidden="true" />Locked · {lockMessage}</span>}
      <span className="town-card-details">{children}</span>
    </span>
  </button>;
}
