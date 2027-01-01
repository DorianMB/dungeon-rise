import { readdirSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import type { Plugin } from 'vite';
import { ART_ASSET_CATEGORIES, ART_ASSET_VIRTUAL_MODULE_ID, type ArtAssetCategory } from '../src/data/artAssetConfig.js';

const resolvedVirtualModuleId = `\0${ART_ASSET_VIRTUAL_MODULE_ID}`;

type DiscoveredArtAssets = Partial<Record<ArtAssetCategory, Record<string, string>>>;

function discoverArtAssets(artRoot: string): DiscoveredArtAssets {
  const discovered: DiscoveredArtAssets = {};
  for (const [category, config] of Object.entries(ART_ASSET_CATEGORIES) as [ArtAssetCategory, (typeof ART_ASSET_CATEGORIES)[ArtAssetCategory]][]) {
    const categoryDirectory = resolve(artRoot, config.directory);
    let files: string[];
    try {
      files = readdirSync(categoryDirectory, { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => entry.name);
    } catch {
      continue;
    }
    const entries: Record<string, string> = {};
    const expectedPrefix = `${config.prefix}-`;
    for (const filename of files) {
      if (!filename.endsWith('.webp') || !filename.startsWith(expectedPrefix)) continue;
      const assetId = filename.slice(expectedPrefix.length, -'.webp'.length);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(assetId)) continue;
      const absolutePath = resolve(categoryDirectory, filename);
      const metadata = statSync(absolutePath);
      const revision = `${metadata.mtimeMs}-${metadata.size}`;
      entries[assetId] = `assets/art/${config.directory}/${filename}?v=${revision}`;
    }
    if (Object.keys(entries).length > 0) discovered[category] = entries;
  }
  return discovered;
}

export function artAssetDiscoveryPlugin(): Plugin {
  let artRoot = '';
  return {
    name: 'dungeonrise-art-asset-discovery',
    enforce: 'pre',
    configResolved(config) {
      artRoot = resolve(config.publicDir, 'assets', 'art');
    },
    resolveId(id) {
      if (id === ART_ASSET_VIRTUAL_MODULE_ID) return resolvedVirtualModuleId;
      return undefined;
    },
    load(id) {
      if (id !== resolvedVirtualModuleId) return undefined;
      return `const assets = ${JSON.stringify(discoverArtAssets(artRoot))};\nexport default assets;`;
    },
    configureServer(server) {
      server.watcher.add(artRoot);
    },
    hotUpdate(options) {
      const normalizedFile = resolve(options.file);
      if (this.environment.name !== 'client' || !normalizedFile.startsWith(`${artRoot}${sep}`)) return undefined;
      const virtualModule = options.server.environments.client.moduleGraph.getModuleById(resolvedVirtualModuleId);
      if (!virtualModule) return [];
      options.server.environments.client.moduleGraph.invalidateModule(virtualModule);
      return [virtualModule];
    },
  };
}
