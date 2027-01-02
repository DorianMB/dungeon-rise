import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight, Lock } from 'lucide-react';
import { IllustrationFrame } from './ui';

export type TownCardTone = 'gold' | 'blue' | 'purple' | 'green' | 'orange';

export function TownNavigationCard({ icon: Icon, title, tone, artAssetId, children, onClick, disabled = false, locked = false, lockMessage }: {
  icon: LucideIcon;
  title: string;
  tone: TownCardTone;
  artAssetId: string;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  locked?: boolean;
  lockMessage?: string;
}) {
  return <article className={`town-card town-card-${tone}${locked ? ' is-locked' : ''}${disabled ? ' is-disabled' : ''}`}>
    <IllustrationFrame className="town-card-art" category="town" assetId={artAssetId} icon={Icon} alt="" tone={tone === 'blue' ? 'defense' : tone === 'orange' ? 'forge' : tone === 'gold' ? 'gold' : tone === 'green' ? 'success' : 'experience'} objectFit="cover" />
    <span className="town-card-content">
      <span className="town-card-heading"><span><Icon size={19} aria-hidden="true" /><strong>{title}</strong></span><ChevronRight className="town-card-chevron" size={21} aria-hidden="true" /></span>
      {locked && lockMessage && <span className="town-card-lock"><Lock size={14} aria-hidden="true" />Locked · {lockMessage}</span>}
      <span className="town-card-details">{children}</span>
    </span>
    <button className="town-card-navigation" type="button" aria-label={disabled ? `${title} locked. ${lockMessage ?? ''}` : `Open ${title}`} disabled={disabled} onClick={onClick} />
  </article>;
}
