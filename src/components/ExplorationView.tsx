import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Info, Lock, Settings2, Swords, Star } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import type { AutomationSettings, AutomationSettingsUpdate } from '../game/models/automation';
import type { CombatPrediction } from '../game/models/automation';
import type { Inventory } from '../game/models/item';
import { isDungeonUnlocked } from '../game/models/dungeon';
import { ArtImage, Button, EmptyState, PageContainer, PageHeader, ProgressBar, Tabs, Tooltip } from './ui';
import { AutomationSettingsDrawer } from './AutomationSettingsDrawer';
import { getDungeonVisual } from './dungeonVisuals';

type DungeonFilter = 'all' | 'favorites' | 'uncompleted' | 'completed' | 'locked';

export function ExplorationView({ completedDungeonIds, consumables, automationSettings, unlockedTalents, guildFounded, automationNotice, automationPrediction, preferences, onPreferences, onAutomationSettings, onStartExpedition, onStartRepeatSession, onBack }: {
  completedDungeonIds: readonly string[];
  consumables: Inventory;
  automationSettings: AutomationSettings;
  unlockedTalents: readonly string[];
  guildFounded: boolean;
  automationNotice: string | null;
  automationPrediction: { roomIndex: number; prediction: CombatPrediction } | null;
  preferences: { filter: DungeonFilter; favoriteDungeonIds: readonly string[]; lastDungeonId: string | null };
  onPreferences: (update: (current: { filter: DungeonFilter; favoriteDungeonIds: string[]; lastDungeonId: string | null }) => { filter: DungeonFilter; favoriteDungeonIds: string[]; lastDungeonId: string | null }) => void;
  onAutomationSettings: (settings: AutomationSettingsUpdate) => void;
  onStartExpedition: (dungeonId: string, automated: boolean) => void;
  onStartRepeatSession: (dungeonId: string) => void;
  onBack: () => void;
}) {
  const filter = preferences.filter;
  const favorites = new Set(preferences.favoriteDungeonIds);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const completed = useMemo(() => new Set(completedDungeonIds), [completedDungeonIds]);
  const completedCount = DUNGEONS.filter((dungeon) => completed.has(dungeon.id)).length;
  const uncompletedCount = DUNGEONS.filter((dungeon) => !completed.has(dungeon.id) && isDungeonUnlocked(dungeon, completedDungeonIds)).length;
  const lockedCount = DUNGEONS.filter((dungeon) => !completed.has(dungeon.id) && !isDungeonUnlocked(dungeon, completedDungeonIds)).length;
  const nextId = DUNGEONS.find((dungeon) => !completed.has(dungeon.id) && isDungeonUnlocked(dungeon, completedDungeonIds))?.id;
  const hasAutomation = unlockedTalents.includes('auto-advance');
  const configured = automationSettings.autoAdvance || automationSettings.autoRetreatHp || automationSettings.avoidPredictedDefeat || automationSettings.autoHealingPotion || automationSettings.autoAttackPotion !== 'disabled' || automationSettings.autoDefensePotion !== 'disabled' || automationSettings.repeatExpedition || automationSettings.autoSellLoot || automationSettings.autoRestockPotions || automationSettings.autoClaimGuildRewards;
  const automationLabel = !hasAutomation ? 'Automation Locked' : configured ? 'Automation Configured' : 'Automation Available';
  const visible = DUNGEONS.filter((dungeon) => {
    const isCompleted = completed.has(dungeon.id);
    const unlocked = isDungeonUnlocked(dungeon, completedDungeonIds);
    return filter === 'all' || (filter === 'favorites' && favorites.has(dungeon.id)) || (filter === 'completed' && isCompleted) || (filter === 'uncompleted' && !isCompleted && unlocked) || (filter === 'locked' && !isCompleted && !unlocked);
  });
  const items = [
    { id: 'all', label: `All (${DUNGEONS.length})` },
    { id: 'favorites', label: `Favorites (${preferences.favoriteDungeonIds.length})` },
    { id: 'uncompleted', label: `Uncompleted (${uncompletedCount})` },
    { id: 'completed', label: `Completed (${completedCount})` },
    { id: 'locked', label: `Locked (${lockedCount})` },
  ];
  const emptyState = filter === 'favorites'
    ? { icon: Star, title: 'No favorite dungeons', description: 'Mark a dungeon as favorite to find it here.' }
    : filter === 'completed'
    ? { icon: CheckCircle2, title: 'No completed dungeons', description: 'Completed dungeons will appear here.' }
    : filter === 'locked'
      ? { icon: Lock, title: 'No locked dungeons', description: 'Every dungeon is currently unlocked.' }
      : { icon: Compass, title: 'No uncompleted dungeons', description: 'All dungeons have been completed.' };

  return <PageContainer size="wide" className="exploration-page">
    <PageHeader icon={Compass} title="Exploration" description="Choose a dungeon and prepare for the journey ahead." onBack={onBack}
      actions={<Button variant="secondary" className="exploration-automation-trigger" onClick={() => setDrawerOpen(true)}><Settings2 size={17} />Automation Settings</Button>}
      context={<div className="exploration-summary"><span><strong>{completedCount}</strong> / {DUNGEONS.length} dungeons completed</span><ProgressBar value={completedCount} max={DUNGEONS.length} label="Dungeon completion" /><span className={`exploration-automation-status ${hasAutomation ? 'is-available' : 'is-locked'}`}><span />{automationLabel}</span></div>} />
    {automationNotice && <p className="exploration-notice" role="status">{automationNotice}</p>}
    {automationPrediction && <p className={`exploration-prediction prediction-${automationPrediction.prediction.status}`}>{automationPrediction.prediction.status === 'victory' ? 'Predicted Victory' : automationPrediction.prediction.status === 'defeat' ? 'Predicted Defeat' : `Prediction Unavailable: ${automationPrediction.prediction.reason}`}</p>}
    {preferences.lastDungeonId && DUNGEONS.find((entry) => entry.id === preferences.lastDungeonId && isDungeonUnlocked(entry, completedDungeonIds)) && (() => { const dungeon = DUNGEONS.find((entry) => entry.id === preferences.lastDungeonId)!; const visual = getDungeonVisual(dungeon.id); const isCompleted = completed.has(dungeon.id); return <section className="last-expedition-card"><ArtImage category="dungeons" assetId={dungeon.id} icon={visual.icon} iconSize={26} alt="" style={{ color: visual.accent, background: visual.background }} /><div><small>Last Expedition</small><h2>{dungeon.name}</h2><span>Rank {dungeon.rank} Â· {dungeon.roomCount} rooms Â· {isCompleted ? 'Completed' : 'Available'}</span></div><div className="last-expedition-actions"><Button onClick={() => onStartExpedition(dungeon.id, false)}><Swords size={16} />Start Expedition</Button>{isCompleted && <Button variant="secondary" disabled={!hasAutomation || !automationSettings.autoAdvance} onClick={() => onStartExpedition(dungeon.id, true)}><Settings2 size={16} />Automation</Button>}</div></section>; })()}
    <section className="exploration-catalog" aria-label="Dungeon catalog">
      <div className="exploration-catalog-heading"><div><h2>Dungeon Catalog</h2><p>Select an unlocked dungeon to begin your expedition.</p></div><Tabs label="Filter dungeons" items={items} value={filter} onChange={(value) => onPreferences((current) => ({ ...current, filter: value as DungeonFilter }))} /></div>
      {visible.length ? <div className="dungeon-card-grid">{visible.map((dungeon) => {
        const unlocked = isDungeonUnlocked(dungeon, completedDungeonIds);
        const isCompleted = completed.has(dungeon.id);
        const isNext = dungeon.id === nextId;
        const visual = getDungeonVisual(dungeon.id);
        const missing = dungeon.unlockRequirements.filter((id) => !completed.has(id)).map((id) => DUNGEONS.find((entry) => entry.id === id)?.name ?? id);
        const automatedReason = !hasAutomation ? 'Requires Auto Advance talent.' : !automationSettings.autoAdvance ? 'Enable Auto Advance in Automation Settings first.' : null;
        const repeatReason = !unlockedTalents.includes('endless-expeditions') ? 'Requires Endless Expeditions.' : !hasAutomation ? 'Requires Auto Advance.' : !automationSettings.autoAdvance ? 'Enable Auto Advance in Automation Settings first.' : !automationSettings.repeatExpedition ? 'Enable Repeat Expedition in Automation Settings first.' : null;
        const tooltipContent = <div className="dungeon-info-content"><strong>{dungeon.name}</strong><p>{dungeon.description}</p><dl><div><dt>Difficulty</dt><dd>{dungeon.difficulty}</dd></div><div><dt>Rank</dt><dd>{dungeon.rank}</dd></div><div><dt>Rooms</dt><dd>{dungeon.roomCount}</dd></div><div><dt>Miniboss</dt><dd>{dungeon.minibossRoomIndex !== undefined ? 'Yes' : 'No'}</dd></div>{dungeon.unlockRequirements.length > 0 && <div><dt>Prerequisites</dt><dd>{dungeon.unlockRequirements.map((id) => DUNGEONS.find((entry) => entry.id === id)?.name ?? id).join(', ')}</dd></div>}</dl></div>;
        return <article className={`dungeon-card${unlocked ? '' : ' is-locked'}${isCompleted ? ' is-completed' : ''}${isNext ? ' is-next' : ''}`} key={dungeon.id}>
          <div className="dungeon-card-art"><ArtImage category="dungeons" assetId={dungeon.id} icon={visual.icon} iconSize={38} alt="" className="dungeon-card-art-image" style={{ color: visual.accent, background: visual.background }} objectFit="cover" /><div className="dungeon-card-art-shade" aria-hidden="true" /><span className="dungeon-rank-badge">Rank {dungeon.rank}</span>{isNext && <span className="dungeon-next-badge">Next Objective</span>}{unlocked && <button type="button" className={`dungeon-favorite${favorites.has(dungeon.id) ? ' is-favorite' : ''}`} title={favorites.has(dungeon.id) ? 'Remove from favorites' : 'Add to favorites'} aria-label={favorites.has(dungeon.id) ? `Remove ${dungeon.name} from favorites` : `Add ${dungeon.name} to favorites`} aria-pressed={favorites.has(dungeon.id)} onClick={() => onPreferences((current) => ({ ...current, favoriteDungeonIds: current.favoriteDungeonIds.includes(dungeon.id) ? current.favoriteDungeonIds.filter((id) => id !== dungeon.id) : [...current.favoriteDungeonIds, dungeon.id] }))}><Star size={19} fill={favorites.has(dungeon.id) ? 'currentColor' : 'none'} /></button>}</div>
          <div className="dungeon-card-body"><div className="dungeon-card-title"><h3>{dungeon.name}</h3><Tooltip content={tooltipContent} variant="detailed" label={`More information about ${dungeon.name}`} className="dungeon-info-trigger"><Info size={20} aria-hidden="true" /></Tooltip></div>
            <div className="dungeon-card-state-row"><span className={`dungeon-state-badge ${isCompleted ? 'is-completed' : unlocked ? 'is-available' : 'is-locked'}`}>{isCompleted ? <><CheckCircle2 size={14} />Completed</> : unlocked ? 'Available' : <><Lock size={13} />Locked</>}</span></div>
            <div className="dungeon-card-meta"><span>{dungeon.difficulty}</span><span>{dungeon.roomCount} rooms</span>{dungeon.minibossRoomIndex !== undefined && <span className="dungeon-miniboss"><Swords size={14} />Miniboss</span>}</div>
            {!unlocked && <p className="dungeon-requirement"><Lock size={14} /><span>Requires {missing.join(', ')}</span></p>}
            <div className="dungeon-card-actions"><Button variant={isNext ? 'primary' : 'secondary'} className={isNext ? 'dungeon-start-next' : ''} disabled={!unlocked} onClick={() => onStartExpedition(dungeon.id, false)}><Swords size={16} />Start Expedition</Button>
              {isCompleted && <details className="dungeon-automation-menu"><summary><Settings2 size={16} />Automation</summary><div className="dungeon-automation-popover">
                <button type="button" disabled={Boolean(automatedReason)} title={automatedReason ?? undefined} onClick={() => onStartExpedition(dungeon.id, true)}><span>Start Automated Expedition</span>{automatedReason && <small>{automatedReason}</small>}</button>
                <button type="button" disabled={Boolean(repeatReason)} title={repeatReason ?? undefined} onClick={() => onStartRepeatSession(dungeon.id)}><span>Start Repeat Session</span>{repeatReason && <small>{repeatReason}</small>}</button>
                <button type="button" onClick={() => setDrawerOpen(true)}>Configure Automation</button>
              </div></details>}
            </div>
          </div>
        </article>;
      })}</div> : <EmptyState icon={emptyState.icon} title={emptyState.title} description={emptyState.description} />}
    </section>
    <AutomationSettingsDrawer open={drawerOpen} completedDungeonIds={completedDungeonIds} consumables={consumables} settings={automationSettings} unlockedTalents={unlockedTalents} guildFounded={guildFounded} onSettings={onAutomationSettings} onClose={() => setDrawerOpen(false)} />
  </PageContainer>;
}
