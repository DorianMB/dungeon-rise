import { Bug, Crown, Flame, Ghost, Hammer, Mountain, PawPrint, Rat, Shield, Skull, Snowflake, Swords, WandSparkles, Zap } from 'lucide-react';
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
  'ash-hound': PawPrint, 'cinder-guard': Shield, 'ember-mage': WandSparkles, 'molten-sentinel': Mountain, 'flame-herald': Swords, 'ashen-commander': Crown,
  rootstalker: Bug, 'venomfang-spider': Bug, 'blight-shaman': WandSparkles, thornback: Shield, 'brood-guardian': Swords, 'venomroot-queen': Crown,
  'storm-wisp': Zap, 'glass-sentinel': Shield, 'thunder-acolyte': WandSparkles, 'charged-construct': Hammer, 'tempest-knight': Swords, 'stormglass-archon': Crown,
  'hollow-guard': Shield, 'pale-revenant': Ghost, 'void-acolyte': WandSparkles, 'cursed-knight': Swords, 'hollow-champion': Skull, 'the-hollow-king': Crown,
  'frost-hound': PawPrint, 'icebound-guard': Shield, 'rime-sorcerer': WandSparkles, 'glacial-golem': Mountain, 'winter-herald': Swords, 'frostbound-colossus': Snowflake,
  'dusk-stalker': Skull, 'shadow-sentinel': Shield, 'dread-cultist': Flame, 'abyssal-knight': Swords, 'duskspire-champion': Hammer, 'dread-sovereign': Crown,
};

export const MONSTER_COLORS: Record<string, string> = {
  'giant-rat': '#9CA3AF', goblin: '#81D3A6', skeleton: '#C4C8CE', hobgoblin: '#C4A47A',
  'goblin-chief': '#D4AF65', 'rat-matriarch': '#9CA3AF', 'cave-spider': '#B38ACB',
  'miner-revenant': '#9CA3AF', 'stone-guardian': '#C4A47A', 'deepstone-golem': '#D4AF65',
  'bone-knight': '#C4C8CE', wraith: '#8DB8DC', 'crypt-sentinel': '#AAB8C6', 'crypt-warden': '#DC5B5B',
  'ash-hound': '#E99457', 'cinder-guard': '#E99457', 'ember-mage': '#E99457', 'molten-sentinel': '#E99457', 'flame-herald': '#E99457', 'ashen-commander': '#E99457',
  rootstalker: '#70C690', 'venomfang-spider': '#70C690', 'blight-shaman': '#70C690', thornback: '#70C690', 'brood-guardian': '#70C690', 'venomroot-queen': '#70C690',
  'storm-wisp': '#7CBFE7', 'glass-sentinel': '#7CBFE7', 'thunder-acolyte': '#7CBFE7', 'charged-construct': '#7CBFE7', 'tempest-knight': '#7CBFE7', 'stormglass-archon': '#7CBFE7',
  'hollow-guard': '#B299D9', 'pale-revenant': '#B299D9', 'void-acolyte': '#B299D9', 'cursed-knight': '#B299D9', 'hollow-champion': '#B299D9', 'the-hollow-king': '#B299D9',
  'frost-hound': '#91DDE9', 'icebound-guard': '#91DDE9', 'rime-sorcerer': '#91DDE9', 'glacial-golem': '#91DDE9', 'winter-herald': '#91DDE9', 'frostbound-colossus': '#91DDE9',
  'dusk-stalker': '#C886AB', 'shadow-sentinel': '#C886AB', 'dread-cultist': '#C886AB', 'abyssal-knight': '#C886AB', 'duskspire-champion': '#C886AB', 'dread-sovereign': '#C886AB',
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
