import type { CSSProperties } from 'react';
import { Droplet, Flame, Hammer, HeartPulse, Shield, ShieldAlert, ShieldPlus, Zap } from 'lucide-react';
import type { MonsterPassiveState } from '../game/models/combat';
import type { MonsterPassiveDefinition } from '../game/models/monster';
import { Tooltip } from './ui';

const ICONS = { Zap, Shield, Hammer, Flame, HeartPulse, Droplet, ShieldPlus, ShieldAlert } as const;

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
  } else if (state?.passiveId === 'regeneration') {
    status = state.activations >= 3 ? 'Exhausted' : `${3 - state.activations} activations left`;
    cycleProgress = state.activations;
  } else if (state?.passiveId === 'life-drain') {
    status = state.activations >= 3 ? 'Exhausted' : `${3 - state.activations} activations left`;
    cycleProgress = state.activations;
  } else if (state?.passiveId === 'poison-strike' || state?.passiveId === 'crushing-blow') {
    status = state.attacksInCycle === 2 ? 'Next Attack' : `${3 - state.attacksInCycle} attacks until trigger`;
    cycleProgress = state.attacksInCycle;
  } else if (state?.passiveId === 'fortification' || state?.passiveId === 'last-stand') {
    status = state.active ? `Active · +${state.defenseBonus} DEF` : 'Ready';
  }
  const active = status?.startsWith('Active') || status === 'Next Attack';
  const triggerText = ability.trigger.type === 'health-below' ? `Below ${Math.round(ability.trigger.ratio * 100)}% HP` : ability.trigger.type === 'first-incoming-attack' ? 'First incoming attack' : ability.trigger.type === 'every-nth-attack' ? `Every ${ability.trigger.count} attacks` : ability.trigger.type === 'every-first-n-attacks' ? `First ${ability.trigger.count} attacks` : ability.trigger.type === 'after-nth-player-hit' ? `After surviving ${ability.trigger.count} player hits` : `After a nonlethal attack · up to ${ability.trigger.maxActivations} times`;
  const tooltipContent = <div className="ui-tooltip-passive-content"><header><Icon size={28} aria-hidden="true" /><div><strong>{ability.name}</strong><span>Passive Ability</span></div></header><p>{ability.description}</p><dl><div><dt>Trigger</dt><dd>{triggerText}</dd></div>{status && <div><dt>Current Status</dt><dd>{status}</dd></div>}{cycleProgress !== undefined && <div><dt>Progress</dt><dd>{cycleProgress} of 3</dd></div>}</dl></div>;
  return <section className={`monster-passive ${compact ? 'compact' : ''} ${active ? 'is-active' : ''}`} style={{ '--passive-color': ability.display.color } as CSSProperties} aria-label={`Passive Ability: ${ability.name}`}>
    <h3>Passive Ability</h3>
    <div className="monster-passive-content">
      <Tooltip content={tooltipContent} variant="passive" label={`More information about ${ability.name}`} className="monster-passive-info-trigger"><Icon className="monster-passive-icon" size={compact ? 17 : 20} aria-hidden="true" /></Tooltip>
      <div className="monster-passive-copy">
        <strong>{ability.name}</strong>
        <p>{ability.description}</p>
        {status && <span className={`monster-passive-status ${active ? 'active' : status.toLowerCase().replaceAll(' ', '-')}`}>{status === 'Next Attack' ? `Next attack: ${ability.name}` : status}</span>}
        {cycleProgress !== undefined && <div className="passive-cycle" aria-label={`${cycleProgress} of 3 toward ${ability.name}`}>{[0, 1, 2].map((segment) => <i className={segment < cycleProgress ? 'filled' : ''} key={segment} />)}</div>}
      </div>
    </div>
  </section>;
}

