export const ART_ASSET_CATEGORIES = {
  town: { directory: 'town', prefix: 'town' },
  dungeons: { directory: 'dungeons', prefix: 'dungeon' },
  monsters: { directory: 'monsters', prefix: 'monster' },
  equipment: { directory: 'equipment', prefix: 'equipment' },
  consumables: { directory: 'consumables', prefix: 'consumable' },
  loot: { directory: 'loot', prefix: 'loot' },
  portraits: { directory: 'portraits', prefix: 'portrait' },
} as const;

export type ArtAssetCategory = keyof typeof ART_ASSET_CATEGORIES;

export const ART_ASSET_VIRTUAL_MODULE_ID = 'virtual:dungeonrise-art-assets';
