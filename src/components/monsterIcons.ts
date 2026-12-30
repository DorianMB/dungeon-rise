import { Bug, Crown, Ghost, Mountain, Rat, Shield, Skull, Swords } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const MONSTER_ICONS: Record<string, LucideIcon> = {
  'giant-rat': Rat,
  goblin: Swords,
  skeleton: Skull,
  hobgoblin: Shield,
  'goblin-chief': Crown,
  'rat-matriarch': Rat,
  'cave-spider': Bug,
  'miner-revenant': Skull,
  'stone-guardian': Shield,
  'deepstone-golem': Mountain,
  'bone-knight': Shield,
  wraith: Ghost,
  'crypt-sentinel': Swords,
  'crypt-warden': Crown,
};

export const MONSTER_COLORS: Record<string, string> = {
  'giant-rat': '#9CA3AF', goblin: '#81D3A6', skeleton: '#C4C8CE', hobgoblin: '#C4A47A',
  'goblin-chief': '#D4AF65', 'rat-matriarch': '#9CA3AF', 'cave-spider': '#B38ACB',
  'miner-revenant': '#9CA3AF', 'stone-guardian': '#C4A47A', 'deepstone-golem': '#D4AF65',
  'bone-knight': '#C4C8CE', wraith: '#8DB8DC', 'crypt-sentinel': '#AAB8C6', 'crypt-warden': '#DC5B5B',
};

export function getMonsterVisual(monsterId: string): { icon: LucideIcon; color: string } {
  const icon = MONSTER_ICONS[monsterId];
  const color = MONSTER_COLORS[monsterId];
  if (!icon || !color) throw new Error(`No visual is registered for monster "${monsterId}".`);
  return { icon, color };
}

export function getMonsterIcon(monsterId: string): LucideIcon {
  const icon = MONSTER_ICONS[monsterId];
  if (!icon) throw new Error(`No icon is registered for monster "${monsterId}".`);
  return icon;
}
