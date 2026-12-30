import { Bone, Coins, Cog, Crown, Ear, Gem, Shield } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ItemDefinition } from '../game/models/item';

export const LOOT_VISUALS: Record<string, { icon: LucideIcon; background: string; color: string }> = {
 'rat-tooth': { icon: Bone, background: '#383126', color: '#C9B89B' }, 'goblin-ear': { icon: Ear, background: '#24382B', color: '#8EBE82' }, 'skeleton-bone': { icon: Bone, background: '#343434', color: '#D1CEC5' }, 'hobgoblin-badge': { icon: Shield, background: '#3D2927', color: '#C99178' }, 'chief-brooch': { icon: Crown, background: '#453820', color: '#D4AF65' }, 'ancient-coin': { icon: Coins, background: '#3A3020', color: '#D4AF65' }, 'crystal-shard': { icon: Gem, background: '#332748', color: '#A78BFA' }, 'metal-scrap': { icon: Cog, background: '#29323D', color: '#9CA3AF' }, 'matriarch-fang': { icon: Bone, background: '#383126', color: '#D4AF65' },
 'spider-silk': { icon: Gem, background: '#332748', color: '#B38ACB' }, 'rusted-pickaxe-head': { icon: Cog, background: '#29323D', color: '#9CA3AF' }, 'guardian-core': { icon: Gem, background: '#3A3020', color: '#D4AF65' }, 'deepstone-heart': { icon: Gem, background: '#3A3020', color: '#E5A33B' }, 'tarnished-emblem': { icon: Shield, background: '#343434', color: '#C4C8CE' }, 'ectoplasm': { icon: Gem, background: '#332748', color: '#8DB8DC' }, 'engraved-rune': { icon: Gem, background: '#332748', color: '#A78BFA' }, 'wardens-crown': { icon: Crown, background: '#453820', color: '#DC5B5B' },
};
export function lootVisual(itemId: string) { const visual = LOOT_VISUALS[itemId]; if (!visual) throw new Error(`Missing loot visual for ${itemId}`); return visual; }
export type LootCardItem = ItemDefinition & { quantity: number };
