import { useState, useSyncExternalStore } from 'react';
import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import { getArtAssetPath, subscribeArtAssetChanges, type ArtAssetCategory } from '../../data/artAssets';

export interface ArtImageProps {
  category: ArtAssetCategory;
  assetId: string;
  icon: LucideIcon;
  alt: string;
  className?: string;
  src?: string;
  iconSize?: number;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  style?: CSSProperties;
}

export function ArtImage({ category, assetId, icon: Icon, alt, className = '', src, iconSize = 48, objectFit, objectPosition = 'center', loading = 'lazy', fetchPriority = 'auto', style }: ArtImageProps) {
  const discoveredSource = useSyncExternalStore(subscribeArtAssetChanges, () => getArtAssetPath(category, assetId), () => undefined);
  const registeredSource = src ?? discoveredSource;
  const [failedAssetKey, setFailedAssetKey] = useState<string | null>(null);
  const assetKey = `${category}/${assetId}/${registeredSource ?? ''}`;
  const source = registeredSource && assetKey !== failedAssetKey ? registeredSource : undefined;
  const fit = objectFit ?? (category === 'town' || category === 'dungeons' || category === 'monsters' || category === 'portraits' ? 'cover' : 'contain');

  return <span className={`art-image${className ? ` ${className}` : ''}`} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={!alt || undefined} style={style}>
    {source ? <img src={source} alt="" loading={loading} decoding="async" fetchPriority={fetchPriority} onError={() => setFailedAssetKey(assetKey)} style={{ objectFit: fit, objectPosition }} /> : <Icon size={iconSize} aria-hidden="true" />}
  </span>;
}
