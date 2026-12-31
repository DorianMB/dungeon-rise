import type { MonsterPassiveState } from '../../models/combat';
import type { MonsterPassiveDefinition, MonsterPassiveId } from '../../models/monster';

export function createMonsterPassiveStates(definitions: readonly MonsterPassiveDefinition[]): MonsterPassiveState[] {
  return definitions.map((definition): MonsterPassiveState => {
    switch (definition.id) {
      case 'frenzy': return { passiveId: 'frenzy', active: false };
      case 'bone-armor': return { passiveId: 'bone-armor', consumed: false, lastDamageReduction: 0 };
      case 'heavy-strike': return { passiveId: 'heavy-strike', attacksInCycle: 0 };
      case 'enrage': return { passiveId: 'enrage', active: false };
      case 'regeneration': return { passiveId: 'regeneration', activations: 0, lastHeal: 0 };
      case 'poison-strike': return { passiveId: 'poison-strike', attacksInCycle: 0 };
      case 'fortification': return { passiveId: 'fortification', active: false, defenseBonus: 0 };
      case 'last-stand': return { passiveId: 'last-stand', active: false, defenseBonus: 0 };
      case 'crushing-blow': return { passiveId: 'crushing-blow', attacksInCycle: 0 };
      case 'life-drain': return { passiveId: 'life-drain', activations: 0, lastHeal: 0 };
    }
  });
}

export function getMonsterPassiveState(states: readonly MonsterPassiveState[], passiveId: MonsterPassiveId): MonsterPassiveState | undefined {
  return states.find((state) => state.passiveId === passiveId);
}
