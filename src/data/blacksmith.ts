export interface BlacksmithTrophyRequirement {
  trophyId: string;
  sourceDungeonId: string;
}

export const BLACKSMITH_UNLOCK_DUNGEON_ID = 'forgotten-caverns';
export const BLACKSMITH_MAX_RANK = 5;
export const BLACKSMITH_RANK_BONUS_PERCENT: readonly number[] = [0, 5, 10, 15, 20, 40];
export const BLACKSMITH_UPGRADE_COST_PERCENT: readonly number[] = [0, 25, 50, 100, 150, 400];
export const BLACKSMITH_TROPHY_COST: readonly number[] = [0, 1, 1, 2, 3, 5];

const matriarch = { trophyId: 'matriarch-fang', sourceDungeonId: 'rat-nest' } as const;
const goblinChief = { trophyId: 'chief-brooch', sourceDungeonId: 'forgotten-caverns' } as const;
const deepstone = { trophyId: 'deepstone-heart', sourceDungeonId: 'abandoned-mines' } as const;
const warden = { trophyId: 'wardens-crown', sourceDungeonId: 'sunken-crypt' } as const;
const ashenCommander = { trophyId: 'ashen-commander-seal', sourceDungeonId: 'emberfall-keep' } as const;
const venomrootQueen = { trophyId: 'venomroot-queen-stinger', sourceDungeonId: 'venomroot-burrows' } as const;
const stormglassArchon = { trophyId: 'archon-prism', sourceDungeonId: 'stormglass-sanctum' } as const;
const hollowKing = { trophyId: 'hollow-king-crown', sourceDungeonId: 'the-hollow-citadel' } as const;
const frostboundColossus = { trophyId: 'colossus-heart', sourceDungeonId: 'frostveil-bastion' } as const;

export const BLACKSMITH_TROPHY_BY_EQUIPMENT_ID: Readonly<Record<string, BlacksmithTrophyRequirement>> = {
  'iron-sword': matriarch,
  'steel-sword': matriarch,
  'reinforced-sword': matriarch,
  'leather-armor': matriarch,
  chainmail: matriarch,
  'reinforced-armor': matriarch,
  'tempered-sword': goblinChief,
  'runed-sword': goblinChief,
  'tempered-plate': goblinChief,
  'runed-plate': goblinChief,
  'knights-blade': deepstone,
  'obsidian-sword': deepstone,
  'knights-plate': deepstone,
  'obsidian-plate': deepstone,
  cinderblade: warden,
  'embersteel-sword': warden,
  'cinder-mail': warden,
  'embersteel-plate': warden,
  thornblade: ashenCommander,
  'venomsteel-saber': ashenCommander,
  'thornweave-armor': ashenCommander,
  'venomsteel-plate': ashenCommander,
  'stormglass-blade': venomrootQueen,
  'thunderforged-sword': venomrootQueen,
  'stormglass-mail': venomrootQueen,
  'thunderforged-plate': venomrootQueen,
  'hollow-blade': stormglassArchon,
  'voidforged-greatsword': stormglassArchon,
  'hollow-mail': stormglassArchon,
  'voidforged-plate': stormglassArchon,
  rimeblade: hollowKing,
  'glacierforged-sword': hollowKing,
  'rimeguard-armor': hollowKing,
  'glacierforged-plate': hollowKing,
  duskblade: frostboundColossus,
  'sovereign-greatsword': frostboundColossus,
  'duskguard-armor': frostboundColossus,
  'sovereign-plate': frostboundColossus,
};

export const BLACKSMITH_TROPHY_IDS: ReadonlySet<string> = new Set(
  Object.values(BLACKSMITH_TROPHY_BY_EQUIPMENT_ID).map((requirement) => requirement.trophyId),
);
