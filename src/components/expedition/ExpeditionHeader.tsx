import { AlertCircle, MapPin, Sparkles } from 'lucide-react';
import type { CombatSpeed } from '../../game/models/combat';
import { CombatSpeedSelector } from '../CombatSpeedSelector';
import type { ExpeditionState } from '../../game/models/dungeon';
import { DUNGEONS } from '../../data/dungeons';
import { getDungeonVisual } from '../dungeonVisuals';

export function ExpeditionHeader({ expedition, mode, canEnableAutomation, disabled, onEnableAutomation, onStopAutomation, showStopAutomation = true, combatSpeed, availableSpeeds, showCombatSpeed, onSpeedChange }: {
  expedition: ExpeditionState; mode: 'Manual' | 'Automated' | 'Repeat Session'; canEnableAutomation: boolean; disabled: boolean;
  onEnableAutomation: () => void; onStopAutomation: () => void; showStopAutomation?: boolean; combatSpeed: CombatSpeed; availableSpeeds: readonly CombatSpeed[]; showCombatSpeed: boolean; onSpeedChange: (speed: CombatSpeed) => void;
}) {
  const dungeon = DUNGEONS.find((entry) => entry.id === expedition.dungeonId);
  const visual = getDungeonVisual(expedition.dungeonId);
  const Icon = visual.icon;
  const room = expedition.phase === 'decision' ? Math.max(1, expedition.completedRooms) : Math.min(expedition.rooms.length, expedition.currentRoomIndex + 1);
  return <header className="expedition-header">
    <div className="expedition-header-dungeon"><span style={{ color: visual.accent, background: visual.background }}><Icon size={21} aria-hidden="true" /></span><div><small>EXPEDITION</small><strong>{dungeon?.name ?? expedition.dungeonId}</strong></div></div>
    <div className="expedition-header-end"><div className="expedition-header-position"><MapPin size={16} aria-hidden="true" /><strong>Room {room} / {expedition.rooms.length}</strong></div><span className={`expedition-mode-badge mode-${mode.toLowerCase().replaceAll(' ', '-')}`}>{mode}</span>{showCombatSpeed && <CombatSpeedSelector compact speed={combatSpeed} availableSpeeds={availableSpeeds} onSelect={onSpeedChange} />}{canEnableAutomation ? <button type="button" className="expedition-enable-button" disabled={disabled} onClick={onEnableAutomation}><Sparkles size={14} />Enable Automation</button> : mode !== 'Manual' && showStopAutomation && <button type="button" className="expedition-stop-button" disabled={disabled} onClick={onStopAutomation}><AlertCircle size={14} />Switch to manual</button>}</div>
  </header>;
}
