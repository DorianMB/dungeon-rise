import { Lock, Timer } from 'lucide-react';
import type { CombatSpeed } from '../game/models/combat';

const SPEEDS: readonly CombatSpeed[] = [1, 1.5, 2];
const REQUIREMENTS: Partial<Record<CombatSpeed, string>> = { 1.5: 'Requires Swift Expeditions I', 2: 'Requires Swift Expeditions II' };
export function CombatSpeedSelector({ speed, availableSpeeds, onSelect, compact = false }: { speed: CombatSpeed; availableSpeeds: readonly CombatSpeed[]; onSelect: (speed: CombatSpeed) => void; compact?: boolean }) {
  return <section className={`combat-speed-selector${compact ? ' is-compact' : ''}`} aria-label="Combat speed controls">
    {!compact && <h2><Timer size={19} />Combat Speed</h2>}
    <div className="combat-speed-options">{SPEEDS.map((option) => {
      const available = availableSpeeds.includes(option); const selected = speed === option; const requirement = REQUIREMENTS[option];
      return <button key={option} type="button" className={`combat-speed-option ${selected ? 'selected' : available ? 'available' : 'locked'}`} disabled={!available} aria-pressed={selected} title={!available ? requirement : `Set combat speed to x${option}`} onClick={() => onSelect(option)}>
        {!available && <Lock size={14} aria-hidden="true" />}<span>x{option}</span>
      </button>;
    })}</div>
    {!compact && speed !== 1 && <p className="combat-speed-note">Attack intervals and countdowns show real-time values at x{speed} simulation speed.</p>}
    {!compact && <div className="combat-speed-requirements" aria-label="Locked speed requirements">{SPEEDS.filter((option) => !availableSpeeds.includes(option)).map((option) => <span key={option}><Lock size={13} />x{option}: {REQUIREMENTS[option]}</span>)}</div>}
  </section>;
}
