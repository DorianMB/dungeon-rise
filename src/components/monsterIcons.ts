import { Crown, Rat, Shield, Skull, Swords } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
export const MONSTER_ICONS: Record<string, LucideIcon> = { 'giant-rat': Rat, goblin: Swords, skeleton: Skull, hobgoblin: Shield, 'goblin-chief': Crown, 'rat-matriarch': Rat };
export function getMonsterIcon(monsterId: string): LucideIcon { const icon = MONSTER_ICONS[monsterId]; if (!icon) throw new Error(`No icon is registered for monster "${monsterId}".`); return icon; }
