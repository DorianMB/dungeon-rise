import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Lock, Settings2, Swords } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import type { AutomationSettings, AutomationSettingsUpdate } from '../game/models/automation';
import type { CombatPrediction } from '../game/models/automation';
import type { Inventory } from '../game/models/item';
import { isDungeonUnlocked } from '../game/models/dungeon';
import { ArtImage, Button, EmptyState, PageContainer, PageHeader, ProgressBar, Tabs } from './ui';
import { AutomationSettingsDrawer } from './AutomationSettingsDrawer';
import { getDungeonVisual } from './dungeonVisuals';

type DungeonFilter = 'all' | 'available' | 'completed';

export function ExplorationView({ completedDungeonIds, consumables, automationSettings, unlockedTalents, guildFounded, automationNotice, automationPrediction, onAutomationSettings, onStartExpedition, onStartRepeatSession, onBack }: {
  completedDungeonIds: readonly string[];
  consumables: Inventory;
  automationSettings: AutomationSettings;
  unlockedTalents: readonly string[];
  guildFounded: boolean;
  automationNotice: string | null;
  automationPrediction: { roomIndex: number; prediction: CombatPrediction } | null;
  onAutomationSettings: (settings: AutomationSettingsUpdate) => void;
  onStartExpedition: (dungeonId: string, automated: boolean) => void;
  onStartRepeatSession: (dungeonId: string) => void;
  onBack: () => void;
}) {
  const [filter, setFilter] = useState<DungeonFilter>('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const completed = useMemo(() => new Set(completedDungeonIds), [completedDungeonIds]);
  const availableCount = DUNGEONS.filter((dungeon) => !completed.has(dungeon.id) && isDungeonUnlocked(dungeon, completedDungeonIds)).length;
  const completedCount = DUNGEONS.filter((dungeon) => completed.has(dungeon.id)).length;
  const nextId = DUNGEONS.find((dungeon) => !completed.has(dungeon.id) && isDungeonUnlocked(dungeon, completedDungeonIds))?.id;
  const hasAutomation = unlockedTalents.includes('auto-advance');
  const configured = automationSettings.autoAdvance || automationSettings.autoRetreatHp || automationSettings.avoidPredictedDefeat || automationSettings.autoHealingPotion || automationSettings.autoAttackPotion !== 'disabled' || automationSettings.autoDefensePotion !== 'disabled' || automationSettings.repeatExpedition || automationSettings.autoSellLoot || automationSettings.autoRestockPotions || automationSettings.autoClaimGuildRewards;
  const automationLabel = !hasAutomation ? 'Automation Locked' : configured ? 'Automation Configured' : 'Automation Available';
  const visible = DUNGEONS.filter((dungeon) => filter === 'all' || (filter === 'completed' ? completed.has(dungeon.id) : !completed.has(dungeon.id) && isDungeonUnlocked(dungeon, completedDungeonIds)));
  const items = [
    { id: 'all', label: `All (${DUNGEONS.length})` },
    { id: 'available', label: `Available (${availableCount})` },
    { id: 'completed', label: `Completed (${completedCount})` },
  ];
  return <PageContainer size="wide" className="exploration-page">
    <PageHeader icon={Compass} title="Exploration" description="Choose a dungeon and prepare for the journey ahead." onBack={onBack}
      actions={<Button variant="secondary" className="exploration-automation-trigger" onClick={() => setDrawerOpen(true)}><Settings2 size={17} />Automation Settings</Button>}
      context={<div className="exploration-summary"><span><strong>{completedCount}</strong> / {DUNGEONS.length} dungeons completed</span><ProgressBar value={completedCount} max={DUNGEONS.length} label="Dungeon completion" /><span className={`exploration-automation-status ${hasAutomation ? 'is-available' : 'is-locked'}`}><span />{automationLabel}</span></div>} />
    {automationNotice && <p className="exploration-notice" role="status">{automationNotice}</p>}
    {automationPrediction && <p className={`exploration-prediction prediction-${automationPrediction.prediction.status}`}>{automationPrediction.prediction.status === 'victory' ? 'Predicted Victory' : automationPrediction.prediction.status === 'defeat' ? 'Predicted Defeat' : `Prediction Unavailable: ${automationPrediction.prediction.reason}`}</p>}
    <section className="exploration-catalog" aria-label="Dungeon catalog">
      <div className="exploration-catalog-heading"><div><h2>Dungeon Catalog</h2><p>Select an unlocked dungeon to begin your expedition.</p></div><Tabs label="Filter dungeons" items={items} value={filter} onChange={(value) => setFilter(value as DungeonFilter)} /></div>
      {visible.length ? <div className="dungeon-card-grid">{visible.map((dungeon) => {
        const unlocked = isDungeonUnlocked(dungeon, completedDungeonIds);
        const isCompleted = completed.has(dungeon.id);
        const isNext = dungeon.id === nextId;
        const visual = getDungeonVisual(dungeon.id);
        const missing = dungeon.unlockRequirements.filter((id) => !completed.has(id)).map((id) => DUNGEONS.find((entry) => entry.id === id)?.name ?? id);
        const automatedReason = !hasAutomation ? 'Requires Auto Advance talent.' : !automationSettings.autoAdvance ? 'Enable Auto Advance in Automation Settings first.' : null;
        const repeatReason = !unlockedTalents.includes('endless-expeditions') ? 'Requires Endless Expeditions.' : !hasAutomation ? 'Requires Auto Advance.' : !automationSettings.autoAdvance ? 'Enable Auto Advance in Automation Settings first.' : !automationSettings.repeatExpedition ? 'Enable Repeat Expedition in Automation Settings first.' : null;
        return <article className={`dungeon-card dungeon-rank-${dungeon.rank} ${unlocked ? '' : 'is-locked'} ${isCompleted ? 'is-completed' : ''} ${isNext ? 'is-next' : ''}`} key={dungeon.id}>
          <div className="dungeon-card-art"><ArtImage category="dungeons" assetId={dungeon.id} icon={visual.icon} iconSize={38} alt="" className="dungeon-card-art-image" style={{ color: visual.accent, background: visual.background }} /><span className="dungeon-rank-badge">Rank {dungeon.rank}</span>{isNext && <span className="dungeon-next-badge">Next</span>}</div>
          <div className="dungeon-card-body"><div className="dungeon-card-title"><h3>{dungeon.name}</h3><span className={`dungeon-state-badge ${isCompleted ? 'is-completed' : unlocked ? 'is-available' : 'is-locked'}`}>{isCompleted ? <><CheckCircle2 size={14} />Completed</> : unlocked ? 'Available' : <><Lock size={13} />Locked</>}</span></div>
            <p className="dungeon-card-description">{dungeon.description}</p><div className="dungeon-card-meta"><span>{dungeon.difficulty}</span><span>{dungeon.roomCount} rooms</span>{dungeon.minibossRoomIndex !== undefined && <span className="dungeon-miniboss"><Swords size={14} />Miniboss</span>}</div>
            {!unlocked && <p className="dungeon-requirement"><Lock size={14} />Requires {missing.join(', ')}</p>}
            <div className="dungeon-card-actions"><Button variant="primary" disabled={!unlocked} onClick={() => onStartExpedition(dungeon.id, false)}><Swords size={16} />Start Expedition</Button>
              {isCompleted && <details className="dungeon-automation-menu"><summary><Settings2 size={16} />Automation</summary><div className="dungeon-automation-popover">
                <button type="button" disabled={Boolean(automatedReason)} title={automatedReason ?? undefined} onClick={() => onStartExpedition(dungeon.id, true)}><span>Start Automated Expedition</span>{automatedReason && <small>{automatedReason}</small>}</button>
                <button type="button" disabled={Boolean(repeatReason)} title={repeatReason ?? undefined} onClick={() => onStartRepeatSession(dungeon.id)}><span>Start Repeat Session</span>{repeatReason && <small>{repeatReason}</small>}</button>
                <button type="button" onClick={() => setDrawerOpen(true)}>Configure Automation</button>
              </div></details>}
            </div>
          </div>
        </article>;
      })}</div> : <EmptyState icon={filter === 'completed' ? CheckCircle2 : Lock} title={filter === 'completed' ? 'No completed dungeons' : 'No available dungeons'} description={filter === 'completed' ? 'Completed dungeons will appear here.' : 'Complete the required dungeons to unlock your next expedition.'} />}
    </section>
    <AutomationSettingsDrawer open={drawerOpen} completedDungeonIds={completedDungeonIds} consumables={consumables} settings={automationSettings} unlockedTalents={unlockedTalents} guildFounded={guildFounded} onSettings={onAutomationSettings} onClose={() => setDrawerOpen(false)} />
  </PageContainer>;
}
