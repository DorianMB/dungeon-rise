import type { CSSProperties } from 'react';
import { Flame, Hammer, Shield, Zap } from 'lucide-react';
import type { MonsterPassiveState } from '../game/models/combat';
import type { MonsterPassiveDefinition } from '../game/models/monster';

const ICONS = { Zap, Shield, Hammer, Flame } as const;

export function MonsterPassiveView({ ability, state, compact = false }: { ability: MonsterPassiveDefinition; state?: MonsterPassiveState; compact?: boolean }) {
  const Icon = ICONS[ability.display.icon];
  let status: string | undefined;
  let cycleProgress: number | undefined;
  if (state?.passiveId === 'frenzy') status = state.active ? 'Active' : 'Inactive';
  else if (state?.passiveId === 'bone-armor') status = state.consumed ? 'Consumed' : 'Ready';
  else if (state?.passiveId === 'enrage') status = state.active ? 'Active' : 'Inactive';
  else if (state?.passiveId === 'heavy-strike') {
    status = state.attacksInCycle === 2 ? 'Next Attack' : 'Charging';
    cycleProgress = state.attacksInCycle;
  }
  const active = status === 'Active' || status === 'Next Attack';
  return <section className={`monster-passive ${compact ? 'compact' : ''} ${active ? 'is-active' : ''}`} style={{ '--passive-color': ability.display.color } as CSSProperties} aria-label={`Passive Ability: ${ability.name}`}>
    <h3>Passive Ability</h3>
    <div className="monster-passive-content">
      <Icon className="monster-passive-icon" size={compact ? 17 : 20} aria-hidden="true" />
      <div className="monster-passive-copy">
        <strong>{ability.name}</strong>
        <p>{ability.description}</p>
        {status && <span className={`monster-passive-status ${status.toLowerCase().replace(' ', '-')}`}>{status === 'Next Attack' ? 'Next attack: Heavy Strike' : status}</span>}
        {cycleProgress !== undefined && <div className="passive-cycle" aria-label={`${cycleProgress} of 3 attacks toward Heavy Strike`}>{[0, 1, 2].map((segment) => <i className={segment < cycleProgress ? 'filled' : ''} key={segment} />)}</div>}
      </div>
    </div>
  </section>;
}

