import type { DungeonDefinition } from '../game/models/dungeon';
import { TREASURE_LOOT } from './monsters';

export const DUNGEONS: readonly DungeonDefinition[] = [
  {
    id: 'rat-nest', rank: 1, name: 'Rat Nest', description: 'A forgotten nest beneath the town, infested with giant rats.', difficulty: 'Beginner', roomCount: 2, unlockRequirements: [],
    roomEncounters: [
      [{ type: 'combat', monsterId: 'giant-rat', chance: 1 }],
      [{ type: 'boss', monsterId: 'rat-matriarch', chance: 1 }],
    ],
  },
  {
    id: 'forgotten-caverns', rank: 2, name: 'Forgotten Caverns', description: 'Ancient caverns occupied by goblins and restless dead.', difficulty: 'Intermediate', roomCount: 5, unlockRequirements: ['rat-nest'],
    roomEncounters: [
      [{ type: 'combat', monsterId: 'giant-rat', chance: 1 }],
      [{ type: 'combat', monsterId: 'goblin', chance: 0.75 }, { type: 'combat', monsterId: 'skeleton', chance: 0.10 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'skeleton', chance: 0.75 }, { type: 'combat', monsterId: 'hobgoblin', chance: 0.10 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'hobgoblin', chance: 0.70 }, { type: 'combat', monsterId: 'skeleton', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'boss', monsterId: 'goblin-chief', chance: 1 }],
    ],
  },
  {
    id: 'abandoned-mines', rank: 3, name: 'Abandoned Mines', description: 'Once a prosperous mining complex, its depths are now inhabited by twisted creatures and ancient stone guardians.', difficulty: 'Advanced', roomCount: 6, unlockRequirements: ['forgotten-caverns'],
    treasureReward: { guaranteed: [{ itemId: 'ancient-coin', quantity: 2 }], bonus: [{ itemId: 'crystal-shard', quantity: 1, chance: 0.3 }], goldReward: 30 },
    roomEncounters: [
      [{ type: 'combat', monsterId: 'cave-spider', chance: 1 }],
      [{ type: 'combat', monsterId: 'cave-spider', chance: 0.65 }, { type: 'combat', monsterId: 'miner-revenant', chance: 0.2 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'miner-revenant', chance: 0.7 }, { type: 'combat', monsterId: 'stone-guardian', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'stone-guardian', chance: 0.65 }, { type: 'combat', monsterId: 'miner-revenant', chance: 0.2 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'stone-guardian', chance: 0.8 }, { type: 'combat', monsterId: 'miner-revenant', chance: 0.1 }, { type: 'treasure', chance: 0.1 }],
      [{ type: 'boss', monsterId: 'deepstone-golem', chance: 1 }],
    ],
  },
  {
    id: 'sunken-crypt', rank: 4, name: 'Sunken Crypt', description: 'Beneath the ruins of an ancient sanctuary, restless spirits and cursed warriors protect a forgotten burial chamber.', difficulty: 'Expert', roomCount: 7, unlockRequirements: ['abandoned-mines'],
    treasureReward: { guaranteed: [{ itemId: 'engraved-rune', quantity: 1 }], bonus: [{ itemId: 'ectoplasm', quantity: 1, chance: 0.3 }], goldReward: 60 },
    roomEncounters: [
      [{ type: 'combat', monsterId: 'bone-knight', chance: 1 }],
      [{ type: 'combat', monsterId: 'bone-knight', chance: 0.6 }, { type: 'combat', monsterId: 'wraith', chance: 0.25 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'wraith', chance: 0.7 }, { type: 'combat', monsterId: 'bone-knight', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'crypt-sentinel', chance: 0.7 }, { type: 'combat', monsterId: 'wraith', chance: 0.15 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'crypt-sentinel', chance: 0.45 }, { type: 'combat', monsterId: 'wraith', chance: 0.4 }, { type: 'treasure', chance: 0.15 }],
      [{ type: 'combat', monsterId: 'crypt-sentinel', chance: 0.8 }, { type: 'combat', monsterId: 'wraith', chance: 0.1 }, { type: 'treasure', chance: 0.1 }],
      [{ type: 'boss', monsterId: 'crypt-warden', chance: 1 }],
    ],
  },
  {
    id: 'emberfall-keep', rank: 5, name: 'Emberfall Keep', description: 'A fortress consumed by fire, where embers still burn within the armor of its fallen garrison.', difficulty: 'Elite', roomCount: 8, unlockRequirements: ['sunken-crypt'], minibossRoomIndex: 3,
    treasureReward: { guaranteed: [{ itemId: 'molten-crystal', quantity: 1 }], bonus: [{ itemId: 'ashen-alloy', quantity: 1, chance: 0.3 }], goldReward: 300 },
    roomEncounters: [[{ type: 'combat', monsterId: 'ash-hound', chance: 1 }], [{ type: 'combat', monsterId: 'ash-hound', chance: 0.6 }, { type: 'combat', monsterId: 'cinder-guard', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'cinder-guard', chance: 0.65 }, { type: 'combat', monsterId: 'ember-mage', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'miniboss', monsterId: 'flame-herald', chance: 1 }], [{ type: 'combat', monsterId: 'ember-mage', chance: 0.65 }, { type: 'combat', monsterId: 'molten-sentinel', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'molten-sentinel', chance: 0.65 }, { type: 'combat', monsterId: 'ember-mage', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'molten-sentinel', chance: 0.8 }, { type: 'combat', monsterId: 'ember-mage', chance: 0.1 }, { type: 'treasure', chance: 0.1 }], [{ type: 'boss', monsterId: 'ashen-commander', chance: 1 }]],
  },
  {
    id: 'venomroot-burrows', rank: 6, name: 'Venomroot Burrows', description: 'An underground labyrinth of poisonous roots and the creatures that guard their queen.', difficulty: 'Elite', roomCount: 8, unlockRequirements: ['emberfall-keep'], minibossRoomIndex: 3,
    treasureReward: { guaranteed: [{ itemId: 'blight-resin', quantity: 1 }], bonus: [{ itemId: 'venomroot-chitin', quantity: 1, chance: 0.3 }], goldReward: 750 },
    roomEncounters: [[{ type: 'combat', monsterId: 'rootstalker', chance: 1 }], [{ type: 'combat', monsterId: 'rootstalker', chance: 0.6 }, { type: 'combat', monsterId: 'venomfang-spider', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'venomfang-spider', chance: 0.65 }, { type: 'combat', monsterId: 'blight-shaman', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'miniboss', monsterId: 'brood-guardian', chance: 1 }], [{ type: 'combat', monsterId: 'blight-shaman', chance: 0.65 }, { type: 'combat', monsterId: 'thornback', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'thornback', chance: 0.65 }, { type: 'combat', monsterId: 'blight-shaman', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'thornback', chance: 0.8 }, { type: 'combat', monsterId: 'blight-shaman', chance: 0.1 }, { type: 'treasure', chance: 0.1 }], [{ type: 'boss', monsterId: 'venomroot-queen', chance: 1 }]],
  },
  {
    id: 'stormglass-sanctum', rank: 7, name: 'Stormglass Sanctum', description: 'A crystalline sanctuary shattered by storms and guarded by living currents of lightning.', difficulty: 'Master', roomCount: 9, unlockRequirements: ['venomroot-burrows'], minibossRoomIndex: 4,
    treasureReward: { guaranteed: [{ itemId: 'charged-sigil', quantity: 1 }], bonus: [{ itemId: 'tempest-core', quantity: 1, chance: 0.3 }], goldReward: 1500 },
    roomEncounters: [[{ type: 'combat', monsterId: 'storm-wisp', chance: 1 }], [{ type: 'combat', monsterId: 'storm-wisp', chance: 0.6 }, { type: 'combat', monsterId: 'glass-sentinel', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'glass-sentinel', chance: 0.65 }, { type: 'combat', monsterId: 'thunder-acolyte', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'glass-sentinel', chance: 0.5 }, { type: 'combat', monsterId: 'thunder-acolyte', chance: 0.35 }, { type: 'treasure', chance: 0.15 }], [{ type: 'miniboss', monsterId: 'tempest-knight', chance: 1 }], [{ type: 'combat', monsterId: 'thunder-acolyte', chance: 0.65 }, { type: 'combat', monsterId: 'charged-construct', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'charged-construct', chance: 0.6 }, { type: 'combat', monsterId: 'thunder-acolyte', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'charged-construct', chance: 0.65 }, { type: 'combat', monsterId: 'thunder-acolyte', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'boss', monsterId: 'stormglass-archon', chance: 1 }]],
  },
  {
    id: 'the-hollow-citadel', rank: 8, name: 'The Hollow Citadel', description: 'An abandoned citadel whose silent soldiers still serve a throne without a heartbeat.', difficulty: 'Master', roomCount: 9, unlockRequirements: ['stormglass-sanctum'], minibossRoomIndex: 4,
    treasureReward: { guaranteed: [{ itemId: 'void-sigil', quantity: 1 }], bonus: [{ itemId: 'cursed-steel', quantity: 1, chance: 0.3 }], goldReward: 3300 },
    roomEncounters: [[{ type: 'combat', monsterId: 'hollow-guard', chance: 1 }], [{ type: 'combat', monsterId: 'hollow-guard', chance: 0.6 }, { type: 'combat', monsterId: 'pale-revenant', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'pale-revenant', chance: 0.65 }, { type: 'combat', monsterId: 'void-acolyte', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'pale-revenant', chance: 0.5 }, { type: 'combat', monsterId: 'void-acolyte', chance: 0.35 }, { type: 'treasure', chance: 0.15 }], [{ type: 'miniboss', monsterId: 'hollow-champion', chance: 1 }], [{ type: 'combat', monsterId: 'void-acolyte', chance: 0.65 }, { type: 'combat', monsterId: 'cursed-knight', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'cursed-knight', chance: 0.65 }, { type: 'combat', monsterId: 'void-acolyte', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'cursed-knight', chance: 0.8 }, { type: 'combat', monsterId: 'void-acolyte', chance: 0.1 }, { type: 'treasure', chance: 0.1 }], [{ type: 'boss', monsterId: 'the-hollow-king', chance: 1 }]],
  },
  {
    id: 'frostveil-bastion', rank: 9, name: 'Frostveil Bastion', description: 'A frozen stronghold where ancient guardians stand beneath an everlasting winter.', difficulty: 'Mythic', roomCount: 10, unlockRequirements: ['the-hollow-citadel'], minibossRoomIndex: 4,
    treasureReward: { guaranteed: [{ itemId: 'glacial-crystal', quantity: 1 }], bonus: [{ itemId: 'everfrost-core', quantity: 1, chance: 0.3 }], goldReward: 7000 },
    roomEncounters: [[{ type: 'combat', monsterId: 'frost-hound', chance: 1 }], [{ type: 'combat', monsterId: 'frost-hound', chance: 0.6 }, { type: 'combat', monsterId: 'icebound-guard', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'icebound-guard', chance: 0.65 }, { type: 'combat', monsterId: 'rime-sorcerer', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'icebound-guard', chance: 0.5 }, { type: 'combat', monsterId: 'rime-sorcerer', chance: 0.35 }, { type: 'treasure', chance: 0.15 }], [{ type: 'miniboss', monsterId: 'winter-herald', chance: 1 }], [{ type: 'combat', monsterId: 'rime-sorcerer', chance: 0.65 }, { type: 'combat', monsterId: 'glacial-golem', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'glacial-golem', chance: 0.6 }, { type: 'combat', monsterId: 'rime-sorcerer', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'glacial-golem', chance: 0.6 }, { type: 'combat', monsterId: 'icebound-guard', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'glacial-golem', chance: 0.8 }, { type: 'combat', monsterId: 'rime-sorcerer', chance: 0.1 }, { type: 'treasure', chance: 0.1 }], [{ type: 'boss', monsterId: 'frostbound-colossus', chance: 1 }]],
  },
  {
    id: 'duskspire-vault', rank: 10, name: 'Duskspire Vault', description: 'A sealed vault at the edge of darkness, ruled by a sovereign whose power refuses to fade.', difficulty: 'Mythic', roomCount: 10, unlockRequirements: ['frostveil-bastion'], minibossRoomIndex: 4,
    treasureReward: { guaranteed: [{ itemId: 'dread-essence', quantity: 1 }], bonus: [{ itemId: 'abyssal-alloy', quantity: 1, chance: 0.3 }], goldReward: 14000 },
    roomEncounters: [[{ type: 'combat', monsterId: 'dusk-stalker', chance: 1 }], [{ type: 'combat', monsterId: 'dusk-stalker', chance: 0.6 }, { type: 'combat', monsterId: 'shadow-sentinel', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'shadow-sentinel', chance: 0.65 }, { type: 'combat', monsterId: 'dread-cultist', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'shadow-sentinel', chance: 0.5 }, { type: 'combat', monsterId: 'dread-cultist', chance: 0.35 }, { type: 'treasure', chance: 0.15 }], [{ type: 'miniboss', monsterId: 'duskspire-champion', chance: 1 }], [{ type: 'combat', monsterId: 'dread-cultist', chance: 0.65 }, { type: 'combat', monsterId: 'abyssal-knight', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'abyssal-knight', chance: 0.6 }, { type: 'combat', monsterId: 'dread-cultist', chance: 0.25 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'abyssal-knight', chance: 0.65 }, { type: 'combat', monsterId: 'dread-cultist', chance: 0.2 }, { type: 'treasure', chance: 0.15 }], [{ type: 'combat', monsterId: 'abyssal-knight', chance: 0.8 }, { type: 'combat', monsterId: 'dread-cultist', chance: 0.1 }, { type: 'treasure', chance: 0.1 }], [{ type: 'boss', monsterId: 'dread-sovereign', chance: 1 }]],
  },
];

export function getTreasureReward(dungeonId: string) {
  return DUNGEONS.find((dungeon) => dungeon.id === dungeonId)?.treasureReward ?? TREASURE_LOOT;
}
