import type { PlayerDefinition } from '../game/models/player';

export const PLAYER: PlayerDefinition = {
  baseStats: { maxHp: 50, attack: 20, defense: 0, attackIntervalMs: 2_000 },
  initialState: {
    level: 1,
    totalXp: 0,
    availableTalentPoints: 0,
    gold: 0,
    unlockedTalents: [],
    ownedEquipment: [
      { itemId: 'rusty-sword', purchasePrice: null },
      { itemId: 'worn-clothes', purchasePrice: null },
    ],
    equippedWeaponId: 'rusty-sword',
    equippedArmorId: 'worn-clothes',
    inventory: {},
    completedDungeonIds: [],
  },
};
