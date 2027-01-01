import { AlertCircle, MapPin, Sparkles } from 'lucide-react';
import type { ExpeditionState } from '../../game/models/dungeon';
import { DUNGEONS } from '../../data/dungeons';
import { getDungeonVisual } from '../dungeonVisuals';

export function ExpeditionHeader({ expedition, mode, canEnableAutomation, disabled, onEnableAutomation, onStopAutomation }: {
  expedition: ExpeditionState; mode: 'Manual' | 'Automated' | 'Repeat Session'; canEnableAutomation: boolean; disabled: boolean;
  onEnableAutomation: () => void; onStopAutomation: () => void;
}) {
  const dungeon = DUNGEONS.find((entry) => entry.id === expedition.dungeonId);
  const visual = getDungeonVisual(expedition.dungeonId);
  const Icon = visual.icon;
  const room = expedition.phase === 'decision' ? Math.max(1, expedition.completedRooms) : Math.min(expedition.rooms.length, expedition.currentRoomIndex + 1);
  return <header className="expedition-header">
    <div className="expedition-header-dungeon"><span style={{ color: visual.accent, background: visual.background }}><Icon size={21} aria-hidden="true" /></span><div><small>EXPEDITION</small><strong>{dungeon?.name ?? expedition.dungeonId}</strong></div></div>
    <div className="expedition-header-end"><div className="expedition-header-position"><MapPin size={16} aria-hidden="true" /><strong>Room {room} / {expedition.rooms.length}</strong></div><div className="expedition-mode-actions"><span className={`expedition-mode-badge mode-${mode.toLowerCase().replaceAll(' ', '-')}`}>{mode}</span>{canEnableAutomation ? <button type="button" className="expedition-enable-button" disabled={disabled} onClick={onEnableAutomation}><Sparkles size={14} />Enable Automation</button> : mode !== 'Manual' && <button type="button" className="expedition-stop-button" disabled={disabled} onClick={onStopAutomation}><AlertCircle size={14} />Stop Automation</button>}</div></div>
  </header>;
}
