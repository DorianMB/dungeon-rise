import type { LucideIcon } from 'lucide-react';
import { Bot, BookOpen, Coins, Compass, FlaskConical, Heart, HeartPulse, HeartPlus, Hourglass, PackageSearch, Shield, ShieldAlert, ShieldCheck, ShieldPlus, Sparkles, Sword, Swords, Timer } from 'lucide-react';
import { TALENTS } from '../../data/talents';
import type { TalentBranch, TalentDefinition } from '../../game/models/player';

export interface TalentBranchPresentation {
  id: TalentBranch;
  name: string;
  icon: LucideIcon;
  accent: string;
  tint: string;
}

export const TALENT_BRANCHES: readonly TalentBranchPresentation[] = [
  { id: 'offense', name: 'Offense', icon: Swords, accent: '#DC7474', tint: '#342123' },
  { id: 'protection', name: 'Protection', icon: Shield, accent: '#83ADDB', tint: '#203246' },
  { id: 'vitality', name: 'Vitality', icon: Heart, accent: '#72BD96', tint: '#1B352C' },
  { id: 'exploration', name: 'Exploration', icon: Compass, accent: '#D4B46A', tint: '#352D1B' },
];

export interface TalentBranchGraph {
  talents: readonly TalentDefinition[];
  root: TalentDefinition | undefined;
  stats: readonly TalentDefinition[];
  specialLead: readonly TalentDefinition[];
  fork: TalentDefinition | undefined;
  rewards: readonly TalentDefinition[];
  automation: readonly TalentDefinition[];
}

export function talentBranchForId(id: string): TalentBranch | undefined {
  return TALENTS.find((talent) => talent.id === id)?.branch;
}

function followChain(first: TalentDefinition | undefined, talents: readonly TalentDefinition[], path: TalentDefinition['path']): TalentDefinition[] {
  const chain: TalentDefinition[] = [];
  const visited = new Set<string>();
  let current = first;
  while (current && !visited.has(current.id)) {
    chain.push(current);
    visited.add(current.id);
    const currentId = current.id;
    const children = talents.filter((talent) => talent.path === path && !visited.has(talent.id) && talent.prerequisites.includes(currentId));
    if (children.length !== 1) break;
    current = children[0];
  }
  return chain;
}

export function buildTalentBranchGraph(branchId: TalentBranch): TalentBranchGraph {
  const talents = TALENTS.filter((talent) => talent.branch === branchId);
  const root = talents.find((talent) => talent.prerequisites.length === 0);
  if (!root) return { talents, root, stats: [], specialLead: [], fork: undefined, rewards: [], automation: [] };

  const statsFirst = talents.find((talent) => talent.path === 'stats' && talent.prerequisites.includes(root.id));
  const stats = followChain(statsFirst, talents, 'stats');
  const nonStat = talents.filter((talent) => talent.path !== 'stats');
  const specialFirst = nonStat.find((talent) => talent.prerequisites.includes(root.id));
  const specialLead: TalentDefinition[] = [];
  let current = specialFirst;
  let fork: TalentDefinition | undefined;
  while (current && !specialLead.some((talent) => talent.id === current?.id)) {
    specialLead.push(current);
    const children = nonStat.filter((talent) => talent.prerequisites.includes(current!.id) && !specialLead.some((entry) => entry.id === talent.id));
    if (children.length > 1) { fork = current; break; }
    current = children[0];
  }

  const rewardsFirst = fork ? nonStat.find((talent) => talent.path === 'special' && talent.prerequisites.includes(fork.id)) : undefined;
  const automationFirst = fork ? nonStat.find((talent) => talent.path === 'automation' && talent.prerequisites.includes(fork.id)) : undefined;
  return {
    talents,
    root,
    stats,
    specialLead,
    fork,
    rewards: followChain(rewardsFirst, nonStat, 'special'),
    automation: followChain(automationFirst, nonStat, 'automation'),
  };
}

export function getTalentIcon(talent: TalentDefinition): LucideIcon {
  if (talent.effect.type === 'stat') return talent.effect.stat === 'attack' ? Swords : talent.effect.stat === 'defense' ? Shield : Heart;
  if (talent.branch === 'exploration' && talent.path === 'stats') return talent.id.startsWith('prosperity-') ? Coins : BookOpen;
  const specialIcons: Readonly<Record<string, LucideIcon>> = {
    'quick-strikes': Timer, 'boss-hunter': Sword, 'opening-strike': Sword, 'quick-strikes-ii': Timer, 'keen-edge': Sword, 'boss-hunter-2': Sword, 'quick-strikes-3': Timer,
    brace: ShieldCheck, 'boss-ward': ShieldAlert, intimidation: Hourglass, 'veteran-guard': ShieldPlus, 'iron-guard': ShieldPlus, 'boss-ward-2': ShieldAlert, 'intimidation-2': Hourglass,
    'potion-mastery': FlaskConical, 'second-wind': HeartPulse, 'resting-place': Heart, herbalist: FlaskConical, 'greater-potion-mastery': FlaskConical, 'second-wind-2': HeartPulse, endurance: HeartPlus,
    'swift-expeditions-i': Timer, appraiser: Coins, 'treasure-hunter': Compass, 'swift-expeditions-ii': Timer, scavenger: PackageSearch, 'gold-hunter': Coins, 'gold-hunter-2': Coins, 'wisdom-mastery': BookOpen, 'scavenger-2': PackageSearch,
    'auto-advance': Timer, 'safe-passage': ShieldAlert, 'field-medic': FlaskConical, 'battle-preparation': Swords, 'endless-expeditions': Bot, 'loot-trader': Coins, stockkeeper: FlaskConical, 'guild-steward': Bot,
  };
  return specialIcons[talent.id] ?? Sparkles;
}

export function talentEffectSummary(talent: TalentDefinition): string {
  const effect = talent.effect;
  const whole = (value: number) => new Intl.NumberFormat('en-US').format(value);
  const percent = (value: number) => `${Math.round(value * 100)}%`;
  if (effect.type === 'stat') return `+${whole(effect.amount)} ${effect.stat === 'attack' ? 'ATK' : effect.stat === 'defense' ? 'DEF' : 'HP'}`;
  if (effect.type === 'attack-interval-reduction') return `−${percent(effect.amount)} Attack Interval`;
  if (effect.type === 'boss-attack') return `+${whole(effect.amount)} Boss ATK`;
  if (effect.type === 'opening-strike') return `+${whole(effect.amount)} Opening Damage`;
  if (effect.type === 'first-hit-reduction') return `−${whole(effect.amount)} First Hit Damage`;
  if (effect.type === 'boss-damage-reduction') return `−${whole(effect.amount)} Boss Damage`;
  if (effect.type === 'enemy-interval-increase') return `+${percent(effect.amount)} Enemy Interval`;
  if (effect.type === 'regular-damage-reduction') return `−${whole(effect.amount)} Monster Damage`;
  if (effect.type === 'potion-healing') return `+${whole(effect.amount)} Potion Healing`;
  if (effect.type === 'victory-healing') return `+${whole(effect.amount)} Victory Healing`;
  if (effect.type === 'treasure-healing') return `+${whole(effect.amount)} Treasure Healing`;
  if (effect.type === 'potion-price-reduction') return `−${percent(effect.amount)} Potion Price`;
  if (effect.type === 'xp-reward-increase') return `+${percent(effect.amount)} XP`;
  if (effect.type === 'loot-sale-increase') return `+${percent(effect.amount)} Loot Value`;
  if (effect.type === 'treasure-item') return `+${whole(effect.quantity)} Treasure Item`;
  if (effect.type === 'loot-chance-increase') return `+${percent(effect.amount)} Loot Chance`;
  if (effect.type === 'gold-reward-increase') return `+${percent(effect.amount)} Gold`;
  if (effect.type === 'combat-speed-unlock') return `Unlocks ×${effect.speed} Speed`;
  if (effect.type === 'automation-auto-advance') return 'Unlocks Auto Advance';
  if (effect.type === 'automation-safe-passage') return 'Unlocks Safe Passage';
  if (effect.type === 'automation-field-medic') return 'Unlocks Field Medic';
  if (effect.type === 'automation-battle-preparation') return 'Unlocks Battle Preparation';
  if (effect.type === 'automation-endless-expeditions') return 'Unlocks Endless Expeditions';
  if (effect.type === 'automation-loot-trader') return 'Unlocks Loot Trader';
  if (effect.type === 'automation-stockkeeper') return 'Unlocks Stockkeeper';
  return 'Unlocks Guild Steward';
}

export function isTalentPurchased(talent: TalentDefinition, unlocked: readonly string[]): boolean {
  return unlocked.includes(talent.id);
}

export function talentStatus(talent: TalentDefinition, unlocked: readonly string[], availablePoints: number): 'purchased' | 'locked' | 'not-enough-points' | 'available' {
  if (isTalentPurchased(talent, unlocked)) return 'purchased';
  if (!talent.prerequisites.every((id) => unlocked.includes(id))) return 'locked';
  if (availablePoints < talent.cost) return 'not-enough-points';
  return 'available';
}

export function findNextAvailableTalent(branch: TalentBranch, unlocked: readonly string[], availablePoints: number): TalentDefinition | undefined {
  return TALENTS.find((talent) => talent.branch === branch && !unlocked.includes(talent.id) && talent.cost <= availablePoints && talent.prerequisites.every((id) => unlocked.includes(id)));
}
