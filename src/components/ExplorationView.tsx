import { ArrowLeft, Clock, Heart, Lock, Mountain, Rat, ShieldAlert, Sparkles } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { isDungeonUnlocked } from '../game/models/dungeon';
import type { AutomationSettings } from '../game/models/automation';
import type { CombatPrediction } from '../game/models/automation';

function AutomationToggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled: boolean; onChange: (checked: boolean) => void }) {
  return <span className="automation-toggle"><input type="checkbox" aria-label={label} checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} /><span className="automation-switch" aria-hidden="true"><i /></span></span>;
}

export function ExplorationView({ completedDungeonIds, automationSettings, unlockedTalents, automationNotice, automationPrediction, onAutomationSettings, onStartExpedition, onBack }: {
  completedDungeonIds: readonly string[];
  automationSettings: AutomationSettings;
  unlockedTalents: readonly string[];
  automationNotice: string | null;
  automationPrediction: { roomIndex: number; prediction: CombatPrediction } | null;
  onAutomationSettings: (settings: Partial<AutomationSettings>) => void;
  onStartExpedition: (dungeonId: string, automated: boolean) => void;
  onBack: () => void;
}) {
  const hasAutoAdvance = unlockedTalents.includes('auto-advance');
  const hasSafePassage = unlockedTalents.includes('safe-passage');
  return <main className="exploration-view">
    <header className="exploration-page-header"><div><span>THE WILDS BEYOND</span><h2><Mountain size={26} />Exploration</h2><p>Choose a dungeon and prepare for the journey ahead.</p></div><button className="exploration-back-button" onClick={onBack}><ArrowLeft size={17} />Back to Town</button></header>
    <section className="automation-settings" aria-labelledby="automation-settings-title">
      <header><div><h2 id="automation-settings-title"><Sparkles size={20} />Automation Settings</h2><p>Preferences never start an expedition by themselves.</p></div><span className="automation-mode">MANUAL</span></header>
      {automationNotice && <p className="automation-notice" role="status">{automationNotice}</p>}
      {automationPrediction && <p className={`prediction-label prediction-${automationPrediction.prediction.status}`}>{automationPrediction.prediction.status === 'victory' ? 'Predicted Victory' : automationPrediction.prediction.status === 'defeat' ? 'Predicted Defeat' : `Prediction Unavailable: ${automationPrediction.prediction.reason}`}</p>}
      <div className="automation-settings-grid">
        <label className={`automation-setting ${hasAutoAdvance ? '' : 'locked'}`}><span><strong>Auto Advance</strong><small>{hasAutoAdvance ? 'Continue after each cleared room.' : 'Requires Auto Advance talent.'}</small></span><AutomationToggle label="Auto Advance" checked={automationSettings.autoAdvance} disabled={!hasAutoAdvance} onChange={(autoAdvance) => onAutomationSettings({ autoAdvance })} /></label>
        <label className={`automation-setting ${hasSafePassage ? '' : 'locked'}`}><span><strong>Auto Retreat — HP</strong><small>{hasSafePassage ? 'Retreat at or below the selected HP.' : 'Requires Safe Passage talent.'}</small></span><AutomationToggle label="Auto Retreat by HP" checked={automationSettings.autoRetreatHp} disabled={!hasSafePassage} onChange={(autoRetreatHp) => onAutomationSettings({ autoRetreatHp })} /></label>
        <label className={`automation-setting threshold-setting ${hasSafePassage ? '' : 'locked'}`}><span><strong><Heart size={16} />HP Retreat Threshold</strong><small>{hasSafePassage ? `${automationSettings.hpRetreatThreshold}%` : 'Requires Safe Passage talent.'}</small></span><input className="automation-range" aria-label="HP Retreat Threshold" type="range" min="5" max="90" step="5" value={automationSettings.hpRetreatThreshold} disabled={!hasSafePassage} style={{ '--range-progress': `${(automationSettings.hpRetreatThreshold - 5) / 85 * 100}%` } as React.CSSProperties} onChange={(event) => onAutomationSettings({ hpRetreatThreshold: Number(event.target.value) })} /></label>
        <label className={`automation-setting ${hasSafePassage ? '' : 'locked'}`}><span><strong><ShieldAlert size={16} />Avoid Predicted Defeat</strong><small>{hasSafePassage ? 'Retreat before a predicted losing fight.' : 'Requires Safe Passage talent.'}</small></span><AutomationToggle label="Avoid Predicted Defeat" checked={automationSettings.avoidPredictedDefeat} disabled={!hasSafePassage} onChange={(avoidPredictedDefeat) => onAutomationSettings({ avoidPredictedDefeat })} /></label>
      </div>
    </section>
    <section className="dungeon-selection" aria-label="Available dungeons">{DUNGEONS.map((dungeon) => {
      const unlocked = isDungeonUnlocked(dungeon, completedDungeonIds);
      const completed = completedDungeonIds.includes(dungeon.id);
      const DungeonIcon = dungeon.id === 'rat-nest' ? Rat : Mountain;
      const missing = dungeon.unlockRequirements.filter((id) => !completedDungeonIds.includes(id)).map((id) => DUNGEONS.find((entry) => entry.id === id)?.name ?? id);
      return <article className={`dungeon-tile ${unlocked ? 'dungeon-unlocked' : 'dungeon-locked'}`} key={dungeon.id}>
        <div className="dungeon-tile-icon">{unlocked ? <DungeonIcon size={34} /> : <Lock size={30} />}</div>
        <div className="dungeon-tile-copy"><h2>{dungeon.name}</h2><p>{dungeon.description}</p><div className="dungeon-tile-meta"><span>{dungeon.difficulty}</span><span>{dungeon.roomCount} rooms</span><b className={completed ? 'dungeon-status completed' : unlocked ? 'dungeon-status unlocked' : 'dungeon-status locked'}>{completed ? 'Completed' : unlocked ? 'Unlocked' : 'Locked'}</b></div>{!unlocked && <small>Complete {missing.join(', ')} to unlock.</small>}</div>
        <div className="dungeon-start-actions"><button className="combat-button" disabled={!unlocked} onClick={() => onStartExpedition(dungeon.id, false)}>Start Expedition</button>{completed && <button className="automated-start-button" disabled={!hasAutoAdvance || !automationSettings.autoAdvance} title={!hasAutoAdvance ? 'Requires Auto Advance talent.' : !automationSettings.autoAdvance ? 'Enable Auto Advance in Automation Settings first.' : 'Start one explicitly automated expedition.'} onClick={() => onStartExpedition(dungeon.id, true)}><Clock size={16} />Start Automated Expedition</button>}{completed && (!hasAutoAdvance || !automationSettings.autoAdvance) && <small className="automation-requirement"><Lock size={13} />{!hasAutoAdvance ? 'Requires Auto Advance' : 'Enable Auto Advance above'}</small>}</div>
      </article>;
    })}</section>
  </main>;
}
