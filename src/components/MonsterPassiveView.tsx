import type { CSSProperties } from 'react';
import { Droplet, Flame, Hammer, HeartPulse, Info, Shield, ShieldAlert, ShieldPlus, Zap } from 'lucide-react';
import type { MonsterPassiveState } from '../game/models/combat';
import type { MonsterPassiveDefinition } from '../game/models/monster';
import { Tooltip } from './ui';

const ICONS = { Zap, Shield, Hammer, Flame, HeartPulse, Droplet, ShieldPlus, ShieldAlert } as const;

function describeEffect(ability: MonsterPassiveDefinition): string {
  const effect = ability.effect;
  switch (effect.type) {
    case 'attack-interval-multiplier': return `Attack interval ×${effect.multiplier}`;
    case 'first-hit-damage-reduction': return `Reduces first-hit damage by ${effect.amount}`;
    case 'attack-multiplier': return `Attack ×${effect.multiplier}`;
    case 'attack-bonus': return `+${effect.amount} Attack`;
    case 'heal-max-hp-percent': return `Heals ${effect.percent}% of maximum HP`;
    case 'bonus-base-attack-percent': return `Adds ${effect.percent}% of base Attack as direct damage`;
    case 'defense-base-percent': return `Adds ${effect.percent}% of base Defense`;
    case 'ignore-player-defense-percent': return `Ignores ${effect.percent}% of player Defense`;
    case 'heal-damage-percent': return `Heals ${effect.percent}% of damage dealt`;
  }
}

export function MonsterPassiveView({ ability, state, compact = false, showHeading = true, className = '' }: { ability: MonsterPassiveDefinition; state?: MonsterPassiveState; compact?: boolean; showHeading?: boolean; className?: string }) {
  const Icon = ICONS[ability.display.icon];
  let status: string | undefined;
  let cycleProgress: number | undefined;
  if (state?.passiveId === 'frenzy') status = state.active ? 'Active' : 'Inactive';
  else if (state?.passiveId === 'bone-armor') status = state.consumed ? 'Consumed' : 'Ready';
  else if (state?.passiveId === 'enrage') status = state.active ? 'Active' : 'Inactive';
  else if (state?.passiveId === 'heavy-strike') { status = state.attacksInCycle === 2 ? 'Next Attack' : 'Charging'; cycleProgress = state.attacksInCycle; }
  else if (ability.id === 'regeneration' && state?.passiveId === 'regeneration') { status = state.activations >= ability.trigger.count ? 'Exhausted' : `${ability.trigger.count - state.activations} activations left`; cycleProgress = state.activations; }
  else if (ability.id === 'life-drain' && state?.passiveId === 'life-drain') { status = state.activations >= ability.trigger.maxActivations ? 'Exhausted' : `${ability.trigger.maxActivations - state.activations} activations left`; cycleProgress = state.activations; }
  else if ((ability.id === 'poison-strike' && state?.passiveId === 'poison-strike') || (ability.id === 'crushing-blow' && state?.passiveId === 'crushing-blow')) { status = state.attacksInCycle === ability.trigger.count - 1 ? 'Next Attack' : `${ability.trigger.count - state.attacksInCycle} attacks until trigger`; cycleProgress = state.attacksInCycle; }
  else if (state?.passiveId === 'fortification' || state?.passiveId === 'last-stand') status = state.active ? `Active · +${state.defenseBonus} DEF` : 'Ready';

  const active = status?.startsWith('Active') || status === 'Next Attack';
  const triggerText = ability.trigger.type === 'health-below' ? `Below ${Math.round(ability.trigger.ratio * 100)}% HP` : ability.trigger.type === 'first-incoming-attack' ? 'First incoming attack' : ability.trigger.type === 'every-nth-attack' ? `Every ${ability.trigger.count} attacks` : ability.trigger.type === 'every-first-n-attacks' ? `First ${ability.trigger.count} attacks` : ability.trigger.type === 'after-nth-player-hit' ? `After surviving ${ability.trigger.count} player hits` : `After a nonlethal attack · up to ${ability.trigger.maxActivations} times`;
  const cycleMaximum = ability.trigger.type === 'every-nth-attack' || ability.trigger.type === 'every-first-n-attacks' ? ability.trigger.count : ability.trigger.type === 'after-nth-player-hit' ? ability.trigger.count : ability.trigger.type === 'after-nonlethal-attack' ? ability.trigger.maxActivations : undefined;
  const remainingActivations = ability.id === 'regeneration' && state?.passiveId === 'regeneration' ? Math.max(0, ability.trigger.count - state.activations) : ability.id === 'life-drain' && state?.passiveId === 'life-drain' ? Math.max(0, ability.trigger.maxActivations - state.activations) : undefined;
  const badgeStatus = status?.startsWith('Active · +') ? status.replace('Active · ', '') : status?.endsWith('activations left') ? `${status.split(' ')[0]} left` : status?.endsWith('attacks until trigger') ? `${status.split(' ')[0]} to go` : status;
  const activationMaximum = ability.id === 'regeneration' ? ability.trigger.count : ability.id === 'life-drain' ? ability.trigger.maxActivations : undefined;
  const tooltipContent = <div className="ui-tooltip-passive-content"><header><Icon size={28} aria-hidden="true" /><div><strong>{ability.name}</strong><span>Passive Ability</span></div></header><p>{ability.description}</p><dl><div><dt>Effect</dt><dd>{describeEffect(ability)}</dd></div><div><dt>Trigger</dt><dd>{triggerText}</dd></div>{status && <div><dt>Current Status</dt><dd>{status}</dd></div>}{cycleProgress !== undefined && cycleMaximum !== undefined && <div><dt>Progress</dt><dd>{cycleProgress} / {cycleMaximum}</dd></div>}{remainingActivations !== undefined && activationMaximum !== undefined && <div><dt>Activations left</dt><dd>{remainingActivations} / {activationMaximum}</dd></div>}</dl></div>;

  return <section className={`monster-passive${compact ? ' compact' : ''}${active ? ' is-active' : ''}${className ? ` ${className}` : ''}`} style={{ '--passive-color': ability.display.color } as CSSProperties} aria-label={`Passive Ability: ${ability.name}`}>
    {showHeading && <h3>Passive Ability</h3>}
    <Tooltip content={tooltipContent} variant="passive" label={`More information about ${ability.name}`} className="monster-passive-tooltip-line"><span className="monster-passive-row"><Icon className="monster-passive-icon" size={19} aria-hidden="true" /><strong>{ability.name}</strong>{badgeStatus && <span className={`monster-passive-status ${active ? 'active' : badgeStatus.toLowerCase().replaceAll(' ', '-')}`}>{badgeStatus}</span>}<Info className="monster-passive-info-icon" size={15} aria-hidden="true" /></span></Tooltip>
  </section>;
}
