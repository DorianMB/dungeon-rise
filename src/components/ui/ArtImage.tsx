import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import { getArtAssetPath, subscribeArtAssetChanges, type ArtAssetCategory } from '../../data/artAssets';

export interface ArtImageProps {
  category: ArtAssetCategory;
  assetId: string;
  icon: LucideIcon;
  alt: string;
  className?: string;
  variant?: ArtImageVariant;
  src?: string;
  iconSize?: number;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  style?: CSSProperties;
}

export type ArtImageVariant = 'hero' | 'landscape' | 'combat' | 'encounter' | 'item-card' | 'item-detail' | 'thumbnail' | 'loot' | 'tooltip';

const successfullyLoadedSources = new Set<string>();
const failedSources = new Set<string>();

export function ArtImage({ category, assetId, icon: Icon, alt, className = '', variant, src, iconSize = 48, objectFit, objectPosition = 'center', loading = 'lazy', fetchPriority = 'auto', style }: ArtImageProps) {
  const discoveredSource = useSyncExternalStore(subscribeArtAssetChanges, () => getArtAssetPath(category, assetId), () => undefined);
  const registeredSource = src ?? discoveredSource;
  const assetKey = `${category}/${assetId}/${registeredSource ?? ''}`;
  const imageRef = useRef<HTMLImageElement>(null);
  const [loadState, setLoadState] = useState<{ key: string; state: 'loaded' | 'error' } | null>(null);
  const source = registeredSource && !failedSources.has(assetKey) ? registeredSource : undefined;
  const loaded = Boolean(source && (successfullyLoadedSources.has(assetKey) || (loadState?.key === assetKey && loadState.state === 'loaded')));
  const fit = objectFit ?? (category === 'town' || category === 'dungeons' ? 'cover' : 'contain');

  useLayoutEffect(() => {
    const image = imageRef.current;
    if (!source || !image?.complete) return;
    if (image.naturalWidth > 0) {
      successfullyLoadedSources.add(assetKey);
      setLoadState({ key: assetKey, state: 'loaded' });
    } else {
      failedSources.add(assetKey);
      setLoadState({ key: assetKey, state: 'error' });
    }
  }, [assetKey, source]);

  const handleLoad = () => {
    successfullyLoadedSources.add(assetKey);
    setLoadState({ key: assetKey, state: 'loaded' });
  };
  const handleError = () => {
    failedSources.add(assetKey);
    setLoadState({ key: assetKey, state: 'error' });
  };

  return <span className={`art-image${variant ? ` art-image--${variant}` : ''}${className ? ` ${className}` : ''}`} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={!alt || undefined} style={style}>
    <span className={`art-image-fallback${loaded ? ' is-hidden' : ''}`} aria-hidden="true"><Icon size={iconSize} /></span>
    {source && <img ref={imageRef} className={`art-image-source${loaded ? ' is-loaded' : ''}`} src={source} alt="" loading={loading} decoding="async" fetchPriority={fetchPriority} onLoad={handleLoad} onError={handleError} style={{ objectFit: fit, objectPosition }} />}
  </span>;
}
