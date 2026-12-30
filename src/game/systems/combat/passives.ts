import type { MonsterPassiveState } from '../../models/combat';
import type { MonsterPassiveDefinition, MonsterPassiveId } from '../../models/monster';

export function createMonsterPassiveStates(definitions: readonly MonsterPassiveDefinition[]): MonsterPassiveState[] {
  return definitions.map((definition): MonsterPassiveState => {
    switch (definition.effect.type) {
      case 'attack-interval-multiplier': return { passiveId: 'frenzy', active: false };
      case 'first-hit-damage-reduction': return { passiveId: 'bone-armor', consumed: false, lastDamageReduction: 0 };
      case 'attack-multiplier': return { passiveId: 'heavy-strike', attacksInCycle: 0 };
      case 'attack-bonus': return { passiveId: 'enrage', active: false };
    }
  });
}

export function getMonsterPassiveState(states: readonly MonsterPassiveState[], passiveId: MonsterPassiveId): MonsterPassiveState | undefined {
  return states.find((state) => state.passiveId === passiveId);
}