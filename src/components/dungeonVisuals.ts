import { Bug, Castle, Flame, Mountain, Rat, Skull, Snowflake, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface DungeonVisual { icon: LucideIcon; accent: string; background: string; }

export const DUNGEON_VISUALS: Readonly<Record<string, DungeonVisual>> = {
  'rat-nest': { icon: Rat, accent: '#9CA8B8', background: '#252B36' },
  'forgotten-caverns': { icon: Mountain, accent: '#B399ED', background: '#2B2439' },
  'abandoned-mines': { icon: Mountain, accent: '#D4B46A', background: '#30291B' },
  'sunken-crypt': { icon: Skull, accent: '#83ADDB', background: '#1C2E41' },
  'emberfall-keep': { icon: Flame, accent: '#E99457', background: '#34251F' },
  'venomroot-burrows': { icon: Bug, accent: '#70C690', background: '#1B3026' },
  'stormglass-sanctum': { icon: Zap, accent: '#7CBFE7', background: '#1C2E41' },
  'the-hollow-citadel': { icon: Castle, accent: '#B299D9', background: '#2B2439' },
  'frostveil-bastion': { icon: Snowflake, accent: '#91DDE9', background: '#1C3039' },
  'duskspire-vault': { icon: Skull, accent: '#C886AB', background: '#342335' },
};

export function getDungeonVisual(dungeonId: string): DungeonVisual {
  const visual = DUNGEON_VISUALS[dungeonId];
  if (!visual) throw new Error(`No visual is registered for dungeon "${dungeonId}".`);
  return visual;
}
