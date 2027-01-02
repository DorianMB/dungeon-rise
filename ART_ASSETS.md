# Dungeonrise Art Assets

This manifest is generated from the game data and the naming convention below. File paths are relative to `public/`; all illustrations are WebP. Drop a file into its category folder using the listed filename. Vite discovers it automatically; no source registry edit is needed.

Filename format: `{category-prefix}-{real-id}.webp`. The category folders and prefixes are centralized in `src/data/artAssetConfig.ts`.

## Presentation and loading

`ArtImage` keeps the category icon visible until its image has actually loaded. A failed or missing image uses the same fallback, and a replacement file gets a new Vite URL revision. Keep landscape art in `town` and `dungeons`; these use `object-fit: cover`. Monsters, portraits, equipment, consumables, and loot use `object-fit: contain` to preserve the subject. Presentation variants are `hero`, `landscape`, `combat`, `encounter`, `item-card`, `item-detail`, `thumbnail`, `loot`, and `tooltip`; their responsive dimensions are owned by SCSS, not by the asset manifest. Loot artwork sits inside a bounded square viewport, so it cannot cover its card's item name or values.

Automatic discovery and HMR remain unchanged. Place new assets in the existing category folder with the filename shown in this manifest; no source registry edit is required. Town overview, all six Town destination illustrations, and all ten dungeon illustrations are present. Other entries remain pending and continue to show their Lucide fallback until matching WebP files are added.

| Category | Entries | Pending | Available |
|---|---:|---:|---:|
| Town destinations | 6 | 0 | 6 |
| Dungeons | 10 | 0 | 10 |
| Monsters | 50 | 50 | 0 |
| Equipment | 40 | 40 | 0 |
| Consumables | 11 | 11 | 0 |
| Loot | 47 | 47 | 0 |
| Town overview banner | 1 | 0 | 1 |
| Player and guild portraits | 4 | 4 | 0 |
| **Total** | **169** | **152** | **17** |

## Town destinations

| Display name | Real data ID | Filename | Recommended dimensions | Description in current data | State |
|---|---|---|---|---|---|
| Exploration | `exploration` | `town-exploration.webp` | 1600 x 900 | Town destination art; no separate prose description is defined. | Available |
| Inventory | `inventory` | `town-inventory.webp` | 1600 x 900 | Town destination art; no separate prose description is defined. | Available |
| Merchant | `merchant` | `town-merchant.webp` | 1600 x 900 | Town destination art; no separate prose description is defined. | Available |
| Blacksmith | `blacksmith` | `town-blacksmith.webp` | 1600 x 900 | Town destination art; no separate prose description is defined. | Available |
| Talents | `talents` | `town-talents.webp` | 1600 x 900 | Town destination art; no separate prose description is defined. | Available |
| Explorer's Guild | `guild` | `town-guild.webp` | 1600 x 900 | Town destination art; no separate prose description is defined. | Available |

## Dungeons

| Display name | Real data ID | Filename | Recommended dimensions | Description in current data | State |
|---|---|---|---|---|---|
| Rat Nest | `rat-nest` | `dungeon-rat-nest.webp` | 1600 x 900 | A forgotten nest beneath the town, infested with giant rats. | Available |
| Forgotten Caverns | `forgotten-caverns` | `dungeon-forgotten-caverns.webp` | 1600 x 900 | Ancient caverns occupied by goblins and restless dead. | Available |
| Abandoned Mines | `abandoned-mines` | `dungeon-abandoned-mines.webp` | 1600 x 900 | Once a prosperous mining complex, its depths are now inhabited by twisted creatures and ancient stone guardians. | Available |
| Sunken Crypt | `sunken-crypt` | `dungeon-sunken-crypt.webp` | 1600 x 900 | Beneath the ruins of an ancient sanctuary, restless spirits and cursed warriors protect a forgotten burial chamber. | Available |
| Emberfall Keep | `emberfall-keep` | `dungeon-emberfall-keep.webp` | 1600 x 900 | A fortress consumed by fire, where embers still burn within the armor of its fallen garrison. | Available |
| Venomroot Burrows | `venomroot-burrows` | `dungeon-venomroot-burrows.webp` | 1600 x 900 | An underground labyrinth of poisonous roots and the creatures that guard their queen. | Available |
| Stormglass Sanctum | `stormglass-sanctum` | `dungeon-stormglass-sanctum.webp` | 1600 x 900 | A crystalline sanctuary shattered by storms and guarded by living currents of lightning. | Available |
| The Hollow Citadel | `the-hollow-citadel` | `dungeon-the-hollow-citadel.webp` | 1600 x 900 | An abandoned citadel whose silent soldiers still serve a throne without a heartbeat. | Available |
| Frostveil Bastion | `frostveil-bastion` | `dungeon-frostveil-bastion.webp` | 1600 x 900 | A frozen stronghold where ancient guardians stand beneath an everlasting winter. | Available |
| Duskspire Vault | `duskspire-vault` | `dungeon-duskspire-vault.webp` | 1600 x 900 | A sealed vault at the edge of darkness, ruled by a sovereign whose power refuses to fade. | Available |

## Monsters

| Display name | Real data ID | Filename | Recommended dimensions | Description in current data | State |
|---|---|---|---|---|---|
| Giant Rat | `giant-rat` | `monster-giant-rat.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Goblin | `goblin` | `monster-goblin.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Skeleton | `skeleton` | `monster-skeleton.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Hobgoblin | `hobgoblin` | `monster-hobgoblin.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Goblin Chief | `goblin-chief` | `monster-goblin-chief.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Rat Matriarch | `rat-matriarch` | `monster-rat-matriarch.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Cave Spider | `cave-spider` | `monster-cave-spider.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Miner Revenant | `miner-revenant` | `monster-miner-revenant.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Stone Guardian | `stone-guardian` | `monster-stone-guardian.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Deepstone Golem | `deepstone-golem` | `monster-deepstone-golem.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Bone Knight | `bone-knight` | `monster-bone-knight.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Wraith | `wraith` | `monster-wraith.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Crypt Sentinel | `crypt-sentinel` | `monster-crypt-sentinel.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Crypt Warden | `crypt-warden` | `monster-crypt-warden.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Ash Hound | `ash-hound` | `monster-ash-hound.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Cinder Guard | `cinder-guard` | `monster-cinder-guard.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Ember Mage | `ember-mage` | `monster-ember-mage.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Molten Sentinel | `molten-sentinel` | `monster-molten-sentinel.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Flame Herald | `flame-herald` | `monster-flame-herald.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Ashen Commander | `ashen-commander` | `monster-ashen-commander.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Rootstalker | `rootstalker` | `monster-rootstalker.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Venomfang Spider | `venomfang-spider` | `monster-venomfang-spider.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Blight Shaman | `blight-shaman` | `monster-blight-shaman.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Thornback | `thornback` | `monster-thornback.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Brood Guardian | `brood-guardian` | `monster-brood-guardian.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Venomroot Queen | `venomroot-queen` | `monster-venomroot-queen.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Storm Wisp | `storm-wisp` | `monster-storm-wisp.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Glass Sentinel | `glass-sentinel` | `monster-glass-sentinel.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Thunder Acolyte | `thunder-acolyte` | `monster-thunder-acolyte.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Charged Construct | `charged-construct` | `monster-charged-construct.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Tempest Knight | `tempest-knight` | `monster-tempest-knight.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Stormglass Archon | `stormglass-archon` | `monster-stormglass-archon.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Hollow Guard | `hollow-guard` | `monster-hollow-guard.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Pale Revenant | `pale-revenant` | `monster-pale-revenant.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Void Acolyte | `void-acolyte` | `monster-void-acolyte.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Cursed Knight | `cursed-knight` | `monster-cursed-knight.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Hollow Champion | `hollow-champion` | `monster-hollow-champion.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| The Hollow King | `the-hollow-king` | `monster-the-hollow-king.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Frost Hound | `frost-hound` | `monster-frost-hound.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Icebound Guard | `icebound-guard` | `monster-icebound-guard.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Rime Sorcerer | `rime-sorcerer` | `monster-rime-sorcerer.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Glacial Golem | `glacial-golem` | `monster-glacial-golem.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Winter Herald | `winter-herald` | `monster-winter-herald.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Frostbound Colossus | `frostbound-colossus` | `monster-frostbound-colossus.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Dusk Stalker | `dusk-stalker` | `monster-dusk-stalker.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Shadow Sentinel | `shadow-sentinel` | `monster-shadow-sentinel.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Dread Cultist | `dread-cultist` | `monster-dread-cultist.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Abyssal Knight | `abyssal-knight` | `monster-abyssal-knight.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Duskspire Champion | `duskspire-champion` | `monster-duskspire-champion.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Dread Sovereign | `dread-sovereign` | `monster-dread-sovereign.webp` | 1024 x 1024 | No prose description in current game data. | Pending |

## Equipment

| Display name | Real data ID | Filename | Recommended dimensions | Description in current data | State |
|---|---|---|---|---|---|
| Rusty Sword | `rusty-sword` | `equipment-rusty-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 5. | Pending |
| Iron Sword | `iron-sword` | `equipment-iron-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 8. | Pending |
| Steel Sword | `steel-sword` | `equipment-steel-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 12. | Pending |
| Reinforced Sword | `reinforced-sword` | `equipment-reinforced-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 18. | Pending |
| Tempered Sword | `tempered-sword` | `equipment-tempered-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 26. | Pending |
| Runed Sword | `runed-sword` | `equipment-runed-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 34. | Pending |
| Knight's Blade | `knights-blade` | `equipment-knights-blade.webp` | 1024 x 1024 | Weapon; base stat bonus 44. | Pending |
| Obsidian Sword | `obsidian-sword` | `equipment-obsidian-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 56. | Pending |
| Worn Clothes | `worn-clothes` | `equipment-worn-clothes.webp` | 1024 x 1024 | Armor; base stat bonus 1. | Pending |
| Leather Armor | `leather-armor` | `equipment-leather-armor.webp` | 1024 x 1024 | Armor; base stat bonus 3. | Pending |
| Chainmail | `chainmail` | `equipment-chainmail.webp` | 1024 x 1024 | Armor; base stat bonus 5. | Pending |
| Reinforced Armor | `reinforced-armor` | `equipment-reinforced-armor.webp` | 1024 x 1024 | Armor; base stat bonus 8. | Pending |
| Tempered Plate | `tempered-plate` | `equipment-tempered-plate.webp` | 1024 x 1024 | Armor; base stat bonus 12. | Pending |
| Runed Plate | `runed-plate` | `equipment-runed-plate.webp` | 1024 x 1024 | Armor; base stat bonus 17. | Pending |
| Knight's Plate | `knights-plate` | `equipment-knights-plate.webp` | 1024 x 1024 | Armor; base stat bonus 23. | Pending |
| Obsidian Plate | `obsidian-plate` | `equipment-obsidian-plate.webp` | 1024 x 1024 | Armor; base stat bonus 30. | Pending |
| Cinderblade | `cinderblade` | `equipment-cinderblade.webp` | 1024 x 1024 | Weapon; base stat bonus 70. | Pending |
| Embersteel Sword | `embersteel-sword` | `equipment-embersteel-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 86. | Pending |
| Cinder Mail | `cinder-mail` | `equipment-cinder-mail.webp` | 1024 x 1024 | Armor; base stat bonus 38. | Pending |
| Embersteel Plate | `embersteel-plate` | `equipment-embersteel-plate.webp` | 1024 x 1024 | Armor; base stat bonus 48. | Pending |
| Thornblade | `thornblade` | `equipment-thornblade.webp` | 1024 x 1024 | Weapon; base stat bonus 105. | Pending |
| Venomsteel Saber | `venomsteel-saber` | `equipment-venomsteel-saber.webp` | 1024 x 1024 | Weapon; base stat bonus 126. | Pending |
| Thornweave Armor | `thornweave-armor` | `equipment-thornweave-armor.webp` | 1024 x 1024 | Armor; base stat bonus 60. | Pending |
| Venomsteel Plate | `venomsteel-plate` | `equipment-venomsteel-plate.webp` | 1024 x 1024 | Armor; base stat bonus 72. | Pending |
| Stormglass Blade | `stormglass-blade` | `equipment-stormglass-blade.webp` | 1024 x 1024 | Weapon; base stat bonus 152. | Pending |
| Thunderforged Sword | `thunderforged-sword` | `equipment-thunderforged-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 182. | Pending |
| Stormglass Mail | `stormglass-mail` | `equipment-stormglass-mail.webp` | 1024 x 1024 | Armor; base stat bonus 86. | Pending |
| Thunderforged Plate | `thunderforged-plate` | `equipment-thunderforged-plate.webp` | 1024 x 1024 | Armor; base stat bonus 103. | Pending |
| Hollow Blade | `hollow-blade` | `equipment-hollow-blade.webp` | 1024 x 1024 | Weapon; base stat bonus 218. | Pending |
| Voidforged Greatsword | `voidforged-greatsword` | `equipment-voidforged-greatsword.webp` | 1024 x 1024 | Weapon; base stat bonus 260. | Pending |
| Hollow Mail | `hollow-mail` | `equipment-hollow-mail.webp` | 1024 x 1024 | Armor; base stat bonus 123. | Pending |
| Voidforged Plate | `voidforged-plate` | `equipment-voidforged-plate.webp` | 1024 x 1024 | Armor; base stat bonus 146. | Pending |
| Rimeblade | `rimeblade` | `equipment-rimeblade.webp` | 1024 x 1024 | Weapon; base stat bonus 310. | Pending |
| Glacierforged Sword | `glacierforged-sword` | `equipment-glacierforged-sword.webp` | 1024 x 1024 | Weapon; base stat bonus 370. | Pending |
| Rimeguard Armor | `rimeguard-armor` | `equipment-rimeguard-armor.webp` | 1024 x 1024 | Armor; base stat bonus 174. | Pending |
| Glacierforged Plate | `glacierforged-plate` | `equipment-glacierforged-plate.webp` | 1024 x 1024 | Armor; base stat bonus 208. | Pending |
| Duskblade | `duskblade` | `equipment-duskblade.webp` | 1024 x 1024 | Weapon; base stat bonus 440. | Pending |
| Sovereign Greatsword | `sovereign-greatsword` | `equipment-sovereign-greatsword.webp` | 1024 x 1024 | Weapon; base stat bonus 520. | Pending |
| Duskguard Armor | `duskguard-armor` | `equipment-duskguard-armor.webp` | 1024 x 1024 | Armor; base stat bonus 248. | Pending |
| Sovereign Plate | `sovereign-plate` | `equipment-sovereign-plate.webp` | 1024 x 1024 | Armor; base stat bonus 295. | Pending |

## Consumables

| Display name | Real data ID | Filename | Recommended dimensions | Description in current data | State |
|---|---|---|---|---|---|
| Health Potion | `health-potion` | `consumable-health-potion.webp` | 1024 x 1024 | Restores 20 HP. | Pending |
| Greater Health Potion | `greater-health-potion` | `consumable-greater-health-potion.webp` | 1024 x 1024 | Restores 40 HP. | Pending |
| Superior Health Potion | `superior-health-potion` | `consumable-superior-health-potion.webp` | 1024 x 1024 | Restores 70 HP. | Pending |
| Attack Potion | `attack-potion` | `consumable-attack-potion.webp` | 1024 x 1024 | Adds 4 Attack for the expedition. | Pending |
| Defense Potion | `defense-potion` | `consumable-defense-potion.webp` | 1024 x 1024 | Adds 3 Defense for the expedition. | Pending |
| Grand Health Potion | `grand-health-potion` | `consumable-grand-health-potion.webp` | 1024 x 1024 | Restores 100 HP. | Pending |
| Supreme Health Potion | `supreme-health-potion` | `consumable-supreme-health-potion.webp` | 1024 x 1024 | Restores 150 HP. | Pending |
| Greater Attack Potion | `greater-attack-potion` | `consumable-greater-attack-potion.webp` | 1024 x 1024 | Adds 10 Attack for the expedition. | Pending |
| Superior Attack Potion | `superior-attack-potion` | `consumable-superior-attack-potion.webp` | 1024 x 1024 | Adds 25 Attack for the expedition. | Pending |
| Greater Defense Potion | `greater-defense-potion` | `consumable-greater-defense-potion.webp` | 1024 x 1024 | Adds 8 Defense for the expedition. | Pending |
| Superior Defense Potion | `superior-defense-potion` | `consumable-superior-defense-potion.webp` | 1024 x 1024 | Adds 20 Defense for the expedition. | Pending |

## Loot

| Display name | Real data ID | Filename | Recommended dimensions | Description in current data | State |
|---|---|---|---|---|---|
| Giant Rat Tooth | `rat-tooth` | `loot-rat-tooth.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Goblin Ear | `goblin-ear` | `loot-goblin-ear.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Skeleton Bone | `skeleton-bone` | `loot-skeleton-bone.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Hobgoblin Badge | `hobgoblin-badge` | `loot-hobgoblin-badge.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Goblin Chief Brooch | `chief-brooch` | `loot-chief-brooch.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Matriarch's Fang | `matriarch-fang` | `loot-matriarch-fang.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Ancient Coin | `ancient-coin` | `loot-ancient-coin.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Crystal Shard | `crystal-shard` | `loot-crystal-shard.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Metal Scrap | `metal-scrap` | `loot-metal-scrap.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Spider Silk | `spider-silk` | `loot-spider-silk.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Rusted Pickaxe Head | `rusted-pickaxe-head` | `loot-rusted-pickaxe-head.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Guardian Core | `guardian-core` | `loot-guardian-core.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Deepstone Heart | `deepstone-heart` | `loot-deepstone-heart.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Tarnished Emblem | `tarnished-emblem` | `loot-tarnished-emblem.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Ectoplasm | `ectoplasm` | `loot-ectoplasm.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Engraved Rune | `engraved-rune` | `loot-engraved-rune.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Warden's Crown | `wardens-crown` | `loot-wardens-crown.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Ember Fang | `ember-fang` | `loot-ember-fang.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Cinder Insignia | `cinder-insignia` | `loot-cinder-insignia.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Molten Crystal | `molten-crystal` | `loot-molten-crystal.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Ashen Alloy | `ashen-alloy` | `loot-ashen-alloy.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Ashen Commander Seal | `ashen-commander-seal` | `loot-ashen-commander-seal.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Venom Sac | `venom-sac` | `loot-venom-sac.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Thorned Husk | `thorned-husk` | `loot-thorned-husk.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Blight Resin | `blight-resin` | `loot-blight-resin.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Venomroot Chitin | `venomroot-chitin` | `loot-venomroot-chitin.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Venomroot Queen Stinger | `venomroot-queen-stinger` | `loot-venomroot-queen-stinger.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Storm Shard | `storm-shard` | `loot-storm-shard.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Glass Fragment | `glass-fragment` | `loot-glass-fragment.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Charged Sigil | `charged-sigil` | `loot-charged-sigil.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Tempest Core | `tempest-core` | `loot-tempest-core.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Archon Prism | `archon-prism` | `loot-archon-prism.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Hollow Emblem | `hollow-emblem` | `loot-hollow-emblem.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Pale Essence | `pale-essence` | `loot-pale-essence.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Void Sigil | `void-sigil` | `loot-void-sigil.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Cursed Steel | `cursed-steel` | `loot-cursed-steel.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Hollow King Crown | `hollow-king-crown` | `loot-hollow-king-crown.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Rime Fang | `rime-fang` | `loot-rime-fang.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Frozen Insignia | `frozen-insignia` | `loot-frozen-insignia.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Glacial Crystal | `glacial-crystal` | `loot-glacial-crystal.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Everfrost Core | `everfrost-core` | `loot-everfrost-core.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Colossus Heart | `colossus-heart` | `loot-colossus-heart.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Dusk Claw | `dusk-claw` | `loot-dusk-claw.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Shadow Emblem | `shadow-emblem` | `loot-shadow-emblem.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Dread Essence | `dread-essence` | `loot-dread-essence.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Abyssal Alloy | `abyssal-alloy` | `loot-abyssal-alloy.webp` | 1024 x 1024 | No prose description in current game data. | Pending |
| Sovereign Crest | `sovereign-crest` | `loot-sovereign-crest.webp` | 1024 x 1024 | No prose description in current game data. | Pending |

## Town overview banner

| Display name | Asset ID | Filename | Recommended dimensions | Description in current data | State |
|---|---|---|---|---|---|
| Town overview | `overview` | `town-overview.webp` | 1600 x 900 | Panoramic town hub illustration. | Available |

## Player and guild portraits

The three generic explorer portraits are reused deterministically by recruited explorers and candidates, matching the current recruitment candidate count.

| Display name | Real asset ID | Filename | Recommended dimensions | Description in current data | State |
|---|---|---|---|---|---|
| Player | `player` | `portrait-player.webp` | 1024 x 1024 | Generic portrait slot; no fixed character description in game data. | Pending |
| Generic Guild Explorer 1 | `explorer-01` | `portrait-explorer-01.webp` | 1024 x 1024 | Generic portrait slot; no fixed character description in game data. | Pending |
| Generic Guild Explorer 2 | `explorer-02` | `portrait-explorer-02.webp` | 1024 x 1024 | Generic portrait slot; no fixed character description in game data. | Pending |
| Generic Guild Explorer 3 | `explorer-03` | `portrait-explorer-03.webp` | 1024 x 1024 | Generic portrait slot; no fixed character description in game data. | Pending |

## Automatic discovery and runtime behavior

- `build/artAssetDiscovery.ts` scans all seven `public/assets/art/` category directories for exact lower-case `.webp` files matching the centralized prefix and kebab-case ID convention. Files with an unknown prefix or malformed ID are ignored.
- The Vite virtual module builds the available path map during both development and production builds. `src/data/artAssets.ts` resolves real IDs and prefixes URLs with Vite `BASE_URL`.
- Development file additions, replacements, and removals update only the virtual asset registry through HMR. The art components subscribe to that registry, so the active game state is not reloaded. A revision query makes replaced files use a fresh URL.
- Missing assets are not requested. A broken or corrupt image returns to the existing Lucide fallback; changing the ID or discovering a new source resets the failure key. Catalog images are lazy, combat portraits eager, and no global preload is performed.
- No image data or asset availability is stored in player saves.
