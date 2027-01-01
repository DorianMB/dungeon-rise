import discoveredArtAssets from 'virtual:dungeonrise-art-assets';
import { ART_ASSET_CATEGORIES, type ArtAssetCategory } from './artAssetConfig';

type AssetEntries = Readonly<Record<string, string>>;
type ArtAssetManifest = Partial<Record<ArtAssetCategory, AssetEntries>>;
type LookupCategory = ArtAssetCategory | 'dungeon' | 'monster' | 'consumable' | 'portrait';

let availableArtAssets: ArtAssetManifest = discoveredArtAssets;
const listeners = new Set<() => void>();

if (import.meta.hot) {
  import.meta.hot.accept('virtual:dungeonrise-art-assets', (updatedModule) => {
    availableArtAssets = updatedModule?.default ?? {};
    for (const listener of listeners) listener();
  });
}

function normalizeCategory(category: LookupCategory): ArtAssetCategory {
  if (category === 'dungeon') return 'dungeons';
  if (category === 'monster') return 'monsters';
  if (category === 'consumable') return 'consumables';
  if (category === 'portrait') return 'portraits';
  return category;
}

export function subscribeArtAssetChanges(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getArtAssetPath(category: LookupCategory, id: string): string | undefined {
  const normalizedCategory = normalizeCategory(category);
  const relativePath = availableArtAssets[normalizedCategory]?.[id];
  if (!relativePath) return undefined;
  const baseUrl = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  return `${baseUrl}${relativePath.replace(/^\/+/, '')}`;
}

export const getArtAsset = getArtAssetPath;
export const getTownArtAsset = (id: string) => getArtAssetPath('town', id);
export const getDungeonArtAsset = (id: string) => getArtAssetPath('dungeons', id);
export const getMonsterArtAsset = (id: string) => getArtAssetPath('monsters', id);
export const getEquipmentArtAsset = (id: string) => getArtAssetPath('equipment', id);
export const getConsumableArtAsset = (id: string) => getArtAssetPath('consumables', id);
export const getLootArtAsset = (id: string) => getArtAssetPath('loot', id);
export const getPortraitArtAsset = (id: string) => getArtAssetPath('portraits', id);

export function getGuildPortraitId(seed: string): string {
  let hash = 0;
  for (const character of seed) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  const variant = (hash % 3) + 1;
  return `explorer-${String(variant).padStart(2, '0')}`;
}

export { ART_ASSET_CATEGORIES };
export type { ArtAssetCategory };
