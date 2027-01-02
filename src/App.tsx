import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { AlertCircle, ArrowLeft, Gem, LoaderCircle, Swords, UserRound } from 'lucide-react';
import { getMonsterCategory } from './game/models/monster';
import { EQUIPMENT } from './data/equipment';
import { MONSTERS } from './data/monsters';
import { PLAYER } from './data/player';
import { adjustedLootSale, adjustedMonsterGold, adjustedMonsterXp, applyFractionalReward, applyPositiveStatBonus, calculatePlayerStats } from './game/formulas/stats';
import { useCombatStore } from './stores/combatStore';
import { useExpeditionStore } from './stores/expeditionStore';
import { GUILD_CREATION_DUNGEON_ID } from './data/guild';
import { BLACKSMITH_UNLOCK_DUNGEON_ID } from './data/blacksmith';
import { DUNGEONS, getTreasureReward } from './data/dungeons';
import { getRoomMonster } from './game/models/dungeon';
import { getMonsterVisual } from './components/monsterIcons';
import { LOOT_ITEMS } from './data/loot';
import { inventoryValue } from './game/systems/inventory/inventory';
import { SaveRecoveryActions } from './components/SaveRecoveryActions';
import { validateSaveFile } from './services/save/saveService';
import { getAvailableTalentPoints, getLevelProgressPercent, getXpIntoCurrentLevel, getXpRequiredForCurrentLevel, getTalentBonuses } from './game/systems/progression/progression';
import { TALENTS } from './data/talents';
import { Toast, type ToastVariant } from './components/Toast';
import { MONSTER_PASSIVE_ABILITIES } from './data/monsterAbilities';
import { getMonsterPassiveState } from './game/systems/combat/passives';
import { getTalismanBonuses } from './game/systems/talisman/legendaryTalismans';
import { flushGuildScheduler, retryGuildScheduler, startGuildScheduler } from './game/systems/guild/guildScheduler';
import { TownView } from './components/TownView';
import { ExplorationView } from './components/ExplorationView';
import { ExpeditionSummaryView } from './components/ExpeditionSummaryView';
import { WelcomeBackModal } from './components/WelcomeBackModal';
import { startPersonalAutomationScheduler } from './game/systems/exploration/automationScheduler';
import { AutoExpeditionPanel } from './components/AutoExpeditionPanel';
import { formatEquipmentName } from './game/systems/blacksmith/blacksmith';
import { AppNavbar } from './components/AppNavbar';
import { NavigationDrawer, type AppRoute } from './components/NavigationDrawer';
import { CombatView } from './components/combat/CombatView';
import type { CombatVisualEffect } from './components/combat/CombatantPortrait';
import { ExpeditionHeader } from './components/expedition/ExpeditionHeader';
import { ExpeditionRoomTrack } from './components/expedition/ExpeditionRoomTrack';
import { ExpeditionIntermission } from './components/expedition/ExpeditionIntermission';
import type { CombatLogSnapshot } from './game/models/combat';

const MerchantView = lazy(() => import('./components/MerchantView').then((module) => ({ default: module.MerchantView })));
const InventoryView = lazy(() => import('./components/InventoryView').then((module) => ({ default: module.InventoryView })));
const TalentTreeView = lazy(() => import('./components/TalentTreeView').then((module) => ({ default: module.TalentTreeView })));
const SettingsView = lazy(() => import('./components/SettingsView').then((module) => ({ default: module.SettingsView })));
const GuildView = lazy(() => import('./components/GuildView').then((module) => ({ default: module.GuildView })));
const IncomeStatisticsView = lazy(() => import('./components/IncomeStatisticsView').then((module) => ({ default: module.IncomeStatisticsView })));
const BlacksmithView = lazy(() => import('./components/BlacksmithView').then((module) => ({ default: module.BlacksmithView })));

type VisualEffect = CombatVisualEffect;
type AppScreen = AppRoute;
type AppToast = { id: number; revision: number; variant: ToastVariant; title: string; message?: string; duration?: number; priority: boolean; group: string; fromLevel?: number; toLevel?: number; talentPoints?: number };

function App() {
  const [screen, setScreen] = useState<AppScreen>('town');
  const [navigationOpen, setNavigationOpen] = useState(false);
  const { status, playerHp, enemyId, events, combatLogEvents, combatLogTruncated, tickAt, setPaused, combatSpeed, passiveStates } = useCombatStore(useShallow((state) => ({
    status: state.status,
    playerHp: state.player.currentHp,
    enemyId: state.enemy.id,
    events: state.events,
    combatLogEvents: state.combatLogEvents,
    combatLogTruncated: state.combatLogTruncated,
    tickAt: state.tickAt,
    setPaused: state.setPaused,
    combatSpeed: state.combatSpeed,
    passiveStates: state.passiveStates,
  })));
  const expeditionState = useExpeditionStore(useShallow((state) => ({
    activeExpeditionMarker: state.activeExpeditionMarker,
    armAutomation: state.armAutomation,
    assignExplorer: state.assignExplorer,
    autoExpeditionSession: state.autoExpeditionSession,
    automationArmed: state.automationArmed,
    automationFeedback: state.automationFeedback,
    automationNotice: state.automationNotice,
    automationPrediction: state.automationPrediction,
    automationSettings: state.automationSettings,
    automationTransitionDueAt: state.automationTransitionDueAt,
    automationTransitionInFlight: state.automationTransitionInFlight,
    availableTalentPoints: state.availableTalentPoints,
    buyConsumable: state.buyConsumable,
    buyEquipment: state.buyEquipment,
    claimExplorerRewards: state.claimExplorerRewards,
    collectTreasure: state.collectTreasure,
    completedDungeonIds: state.completedDungeonIds,
    discoveredTalismanIds: state.discoveredTalismanIds,
    consumables: state.consumables,
    continueExpedition: state.continueExpedition,
    dismissAutoExpeditionSession: state.dismissAutoExpeditionSession,
    dismissExpeditionAbandoned: state.dismissExpeditionAbandoned,
    dismissExplorer: state.dismissExplorer,
    dismissOfflineSummary: state.dismissOfflineSummary,
    economySettlementInFlight: state.economySettlementInFlight,
    economySettlementReport: state.economySettlementReport,
    ensureRecruitmentSelection: state.ensureRecruitmentSelection,
    equipEquipment: state.equipEquipment,
    equipmentUpgradeRanks: state.equipmentUpgradeRanks,
    equippedArmorId: state.equippedArmorId,
    equippedWeaponId: state.equippedWeaponId,
    expeditionAbandoned: state.expeditionAbandoned,
    expedition: state.expedition,
    exportSave: state.exportSave,
    foundGuild: state.foundGuild,
    gold: state.gold,
    guildWriterActive: state.guildWriterActive,
    hydrate: state.hydrate,
    hydrated: state.hydrated,
    importSave: state.importSave,
    incomeStatistics: state.incomeStatistics,
    inventory: state.inventory,
    lastLoot: state.lastLoot,
    lastLostLoot: state.lastLostLoot,
    lastSavedAt: state.lastSavedAt,
    level: state.level,
    offlineProgressCalculating: state.offlineProgressCalculating,
    offlineProgressError: state.offlineProgressError,
    offlineSummary: state.offlineSummary,
    ownedEquipment: state.ownedEquipment,
    recruitExplorer: state.recruitExplorer,
    recruitmentSlotUnlockInFlight: state.recruitmentSlotUnlockInFlight,
    refreshRecruitmentSelection: state.refreshRecruitmentSelection,
    recallExplorer: state.recallExplorer,
    renameExplorer: state.renameExplorer,
    resetProgress: state.resetProgress,
    resolveCombat: state.resolveCombat,
    resumeRepeatSession: state.resumeRepeatSession,
    returnToTown: state.returnToTown,
    saveError: state.saveError,
    saveStatus: state.saveStatus,
    sellAllOrdinaryLoot: state.sellAllOrdinaryLoot,
    sellEquipment: state.sellEquipment,
    sellLoot: state.sellLoot,
    setCombatSpeed: state.setCombatSpeed,
    startAutoExpeditionSession: state.startAutoExpeditionSession,
    startExpedition: state.startExpedition,
    startPreparedCombatManually: state.startPreparedCombatManually,
    stopAfterCurrentExpedition: state.stopAfterCurrentExpedition,
    stopAutoExpeditionSession: state.stopAutoExpeditionSession,
    switchToManual: state.switchToManual,
    totalXp: state.totalXp,
    uiPreferences: state.uiPreferences,
    unlockRecruitmentSlot: state.unlockRecruitmentSlot,
    unlockedTalents: state.unlockedTalents,
    unlockTalent: state.unlockTalent,
    updateAutomationSettings: state.updateAutomationSettings,
    updateUiPreferences: state.updateUiPreferences,
    upgradeEquipment: state.upgradeEquipment,
    upgradeGuild: state.upgradeGuild,
    xpRemainder: state.xpRemainder,
  })));
  const guild = useExpeditionStore((state) => !state.expedition && (screen === 'town' || screen === 'guild') ? state.guild : null);
  const guildFounded = useExpeditionStore((state) => state.guild.founded);
  const guildUnlocked = useExpeditionStore((state) => state.guild.founded || state.completedDungeonIds.includes(GUILD_CREATION_DUNGEON_ID));
  const pendingGuildRewards = useExpeditionStore((state) => state.guild.explorers.reduce((count, explorer) => count + (explorer.pending.completedMissions > 0 || explorer.pending.netGold > 0 || explorer.pending.xp > 0 || explorer.pending.loot.length > 0 ? 1 : 0), 0));
  const { expedition } = expeditionState;
  const talentBonuses = getTalentBonuses(expeditionState.unlockedTalents, TALENTS);
  const talismanBonuses = expedition && expedition.phase !== 'result' ? expedition.talismanBonuses : getTalismanBonuses(expeditionState.discoveredTalismanIds);
  const playerStats = calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: expeditionState.equippedWeaponId, equippedArmorId: expeditionState.equippedArmorId }, EQUIPMENT, talentBonuses, { attack: expedition?.temporaryAttackBonus, defense: expedition?.temporaryDefenseBonus }, expeditionState.equipmentUpgradeRanks, talismanBonuses);
  const calculateTalentPreviewStats = useCallback((talentIds: readonly string[]) => calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: expeditionState.equippedWeaponId, equippedArmorId: expeditionState.equippedArmorId }, EQUIPMENT, getTalentBonuses(talentIds, TALENTS), {}, expeditionState.equipmentUpgradeRanks, talismanBonuses), [expeditionState.equippedWeaponId, expeditionState.equippedArmorId, expeditionState.equipmentUpgradeRanks, talismanBonuses]);
  useEffect(() => { void expeditionState.hydrate().catch(() => undefined); }, [expeditionState.hydrate]);
  useEffect(() => {
    if (!expeditionState.hydrated) return;
    return startGuildScheduler();
  }, [expeditionState.hydrated]);
  useEffect(() => {
    if (!expeditionState.hydrated) return;
    return startPersonalAutomationScheduler();
  }, [expeditionState.hydrated]);
  const [incomeReturnScreen, setIncomeReturnScreen] = useState<AppScreen>('town');
  const openIncomeStatistics = (origin: AppScreen) => { setIncomeReturnScreen(origin); setScreen('income-statistics'); };
  const [toasts, setToasts] = useState<AppToast[]>([]);
  const toastSequence = useRef(0);
  const showToast = useCallback((variant: ToastVariant, title: string, message?: string, duration = variant === 'error' ? 0 : 3000, priority = variant === 'error') => {
    const group = `${variant}:${title}`;
    setToasts((current) => {
      const existing = current.find((toast) => toast.group === group);
      const next = existing ? { ...existing, revision: existing.revision + 1, message, duration, priority } : { id: ++toastSequence.current, revision: 0, variant, title, message, duration, priority, group };
      const retained = current.filter((toast) => toast.group !== group);
      const combined = [...retained, next];
      const ordinary = combined.filter((toast) => !toast.priority).slice(-2);
      return [...combined.filter((toast) => toast.priority), ...ordinary];
    });
  }, []);
  const showLevelUpToast = useCallback((fromLevel: number, toLevel: number, talentPoints: number) => {
    setToasts((current) => {
      const existing = current.find((toast) => toast.group === 'level-up');
      const from = existing?.fromLevel ?? fromLevel;
      const points = (existing?.talentPoints ?? 0) + talentPoints;
      const message = `Level ${from} â†’ ${toLevel}${points > 0 ? `\n+${points} Talent Points` : ''}`;
      const next: AppToast = { id: existing?.id ?? ++toastSequence.current, revision: (existing?.revision ?? -1) + 1, variant: 'success', title: 'Level Up!', message, duration: 3000, priority: false, group: 'level-up', fromLevel: from, toLevel, talentPoints: points };
      const combined = [...current.filter((toast) => toast.group !== 'level-up'), next];
      return [...combined.filter((toast) => toast.priority), ...combined.filter((toast) => !toast.priority).slice(-2)];
    });
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((current) => current.filter((toast) => toast.id !== id)), []);
  const previousLevel = useRef<number | null>(null);
  useEffect(() => {
    if (!expeditionState.hydrated) return;
    if (previousLevel.current !== null && expeditionState.level > previousLevel.current) {
      const previous = previousLevel.current;
      const gainedPoints = getAvailableTalentPoints(expeditionState.level, expeditionState.unlockedTalents, TALENTS) - getAvailableTalentPoints(previous, expeditionState.unlockedTalents, TALENTS);
      showLevelUpToast(previous, expeditionState.level, Math.max(0, gainedPoints));
    }
    previousLevel.current = expeditionState.level;
  }, [expeditionState.hydrated, expeditionState.level, expeditionState.unlockedTalents, showLevelUpToast]);
  useEffect(() => {
    if (!expeditionState.expeditionAbandoned) return;
    showToast('warning', 'Expedition Abandoned', 'The interrupted expedition was discarded; secured progress was kept.', 0, true);
    expeditionState.dismissExpeditionAbandoned();
  }, [expeditionState.expeditionAbandoned, expeditionState.dismissExpeditionAbandoned, showToast]);
  const currentRoom = expedition?.rooms[expedition.currentRoomIndex];
  const currentMonster = currentRoom ? getRoomMonster(currentRoom, MONSTERS) : undefined;
  const [activeBossIntro, setActiveBossIntro] = useState<string | null>(null);
  useEffect(() => {
    if (!expedition || expedition.phase !== 'room' || currentRoom?.type !== 'boss') { setActiveBossIntro(null); return; }
    const key = `${expedition.id}:${expedition.currentRoomIndex}`;
    if (document.documentElement.dataset.reduceAnimations === 'true' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setActiveBossIntro(key);
    const timer = window.setTimeout(() => setActiveBossIntro(null), 420);
    return () => window.clearTimeout(timer);
  }, [expedition?.id, expedition?.phase, expedition?.currentRoomIndex, currentRoom?.type]);
  const currentMonsterPassives = currentMonster?.passiveIds.map((id) => MONSTER_PASSIVE_ABILITIES[id]) ?? [];
  const frenzyState = getMonsterPassiveState(passiveStates, 'frenzy');
  const enrageState = getMonsterPassiveState(passiveStates, 'enrage');
  const frenzyActive = frenzyState?.passiveId === 'frenzy' && frenzyState.active;
  const enrageActive = enrageState?.passiveId === 'enrage' && enrageState.active;
  const [playerEffect, setPlayerEffect] = useState<VisualEffect | null>(null);
  const [enemyEffect, setEnemyEffect] = useState<VisualEffect | null>(null);
  const [lastCombatLog, setLastCombatLog] = useState<CombatLogSnapshot | null>(null);
  const seenEventId = useRef(0);
  const effectTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    let frame: number | undefined;
    const update = (now: number) => {
      tickAt(now);
      frame = requestAnimationFrame(update);
    };
    const visibility = () => setPaused(document.hidden && !useExpeditionStore.getState().automationArmed, performance.now());
    document.addEventListener('visibilitychange', visibility);
    if (status === 'running') frame = requestAnimationFrame(update);
    return () => { if (frame !== undefined) cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', visibility); };
  }, [setPaused, status, tickAt]);

  useEffect(() => {
    if (events.length === 0) { seenEventId.current = 0; return; }
    const newEvents = events.filter((event) => event.id > seenEventId.current);
    if (newEvents.length === 0) return;
    seenEventId.current = newEvents[newEvents.length - 1].id;
    let playerFx: VisualEffect | null = null;
    let enemyFx: VisualEffect | null = null;
    let enemyDamage: number | null = null;
    let enemyPassiveFlash: VisualEffect['passiveFlash'];
    for (const event of newEvents) {
      if (event.type === 'passive') {
        if (event.attackerId === enemyId && event.passiveAction === 'attack') enemyFx = { key: event.id, attack: true, damage: null, passiveFlash: event.passiveId };
        else if (event.targetId === enemyId && event.passiveId) { enemyPassiveFlash = event.passiveId; enemyFx = event.passiveAction === 'healed' ? { key: event.id, attack: false, damage: null, healing: event.damage, passiveFlash: enemyPassiveFlash } : { key: event.id, attack: false, damage: null, passiveFlash: enemyPassiveFlash }; }
        continue;
      }
      if (event.type !== 'attack' || event.attackerId === undefined || event.targetId === undefined || event.damage === undefined) continue;
      if (event.attackerId === 'player') playerFx = { key: event.id, attack: true, damage: null };
      if (event.attackerId === enemyId) enemyFx = { key: event.id, attack: true, damage: null, heavyStrike: event.heavyStrike };
      if (event.targetId === 'player') playerFx = { key: event.id, attack: false, damage: event.damage, heavyStrike: event.heavyStrike };
      if (event.targetId === enemyId) { enemyDamage = event.damage; enemyFx = { key: event.id, attack: false, damage: enemyDamage, passiveFlash: enemyPassiveFlash }; }
    }
    setPlayerEffect(playerFx);
    setEnemyEffect(enemyFx);
  }, [events, enemyId]);

  useEffect(() => {
    if (!playerEffect && !enemyEffect) return;
    window.clearTimeout(effectTimer.current);
    effectTimer.current = window.setTimeout(() => { setPlayerEffect(null); setEnemyEffect(null); }, 720 / combatSpeed);
    return () => window.clearTimeout(effectTimer.current);
  }, [playerEffect, enemyEffect, combatSpeed]);

  const resolvedCombatId = useRef<string | null>(null);
  const progressBeforeExpedition = useRef<{ expeditionId: string; completedDungeonIds: readonly string[] } | null>(null);
  useEffect(() => {
    if (expedition && expedition.phase !== 'result' && progressBeforeExpedition.current?.expeditionId !== expedition.id) {
      progressBeforeExpedition.current = { expeditionId: expedition.id, completedDungeonIds: [...expeditionState.completedDungeonIds] };
    }
  }, [expedition?.id, expedition?.phase, expeditionState.completedDungeonIds]);
  useEffect(() => {
    if (expedition?.phase !== 'result') return;
    const frame = window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    return () => window.cancelAnimationFrame(frame);
  }, [expedition?.id, expedition?.phase]);
  useEffect(() => {
    if (!expedition || expedition.phase !== 'room' || (status !== 'victory' && status !== 'defeat')) return;
    const key = `${expedition.dungeonId}-${expedition.currentRoomIndex}-${status}`;
    if (resolvedCombatId.current === key) return;
    resolvedCombatId.current = key;
    const monster = getRoomMonster(expedition.rooms[expedition.currentRoomIndex], MONSTERS);
    if (monster) setLastCombatLog({ expeditionId: expedition.id, roomIndex: expedition.currentRoomIndex, enemyId: monster.id, enemyName: monster.name, events: [...useCombatStore.getState().combatLogEvents], truncated: useCombatStore.getState().combatLogTruncated });
    expeditionState.resolveCombat(status, playerHp, useCombatStore.getState().realElapsedMs);
  }, [status, expedition, expeditionState, playerHp]);

  useEffect(() => {
    if (status !== 'running') return;
    setLastCombatLog(null);
    seenEventId.current = 0;
    setPlayerEffect(null);
    setEnemyEffect(null);
  }, [status === 'running']);
  useEffect(() => {
    if (!expedition || expedition.phase === 'result' || (lastCombatLog && lastCombatLog.expeditionId !== expedition.id)) setLastCombatLog(null);
  }, [expedition?.id, expedition?.phase, lastCombatLog?.expeditionId]);
  useEffect(() => () => window.clearTimeout(effectTimer.current), []);

  const weapon = EQUIPMENT.find((item) => item.id === expeditionState.equippedWeaponId);
  const armor = EQUIPMENT.find((item) => item.id === expeditionState.equippedArmorId);
  const playerState = { id: 'player', stats: playerStats, currentHp: playerStats.maxHp, attackProgressMs: 0 };
  const enemyState = currentMonster ? { id: currentMonster.id, stats: currentMonster.stats, currentHp: currentMonster.stats.maxHp, attackProgressMs: 0 } : { id: 'enemy', stats: { maxHp: 1, attack: 0, defense: 0, attackIntervalMs: 1 }, currentHp: 0, attackProgressMs: 0 };
  const activeAutoSession = Boolean(expeditionState.autoExpeditionSession && ['running', 'saving-result', 'countdown'].includes(expeditionState.autoExpeditionSession.status));
  const navigationBlocked = Boolean(expedition || expeditionState.activeExpeditionMarker || expeditionState.automationArmed || activeAutoSession);
  const isResultScreen = expedition?.phase === 'result';
  const blacksmithUnlocked = expeditionState.completedDungeonIds.includes(BLACKSMITH_UNLOCK_DUNGEON_ID);
  const guildRequirement = DUNGEONS.find((dungeon) => dungeon.id === GUILD_CREATION_DUNGEON_ID)?.name ?? GUILD_CREATION_DUNGEON_ID;
  const blacksmithRequirement = DUNGEONS.find((dungeon) => dungeon.id === BLACKSMITH_UNLOCK_DUNGEON_ID)?.name ?? BLACKSMITH_UNLOCK_DUNGEON_ID;
  const navigateTo = (destination: AppScreen) => {
    if (navigationBlocked || (destination === 'blacksmith' && !blacksmithUnlocked)) return;
    if (destination === 'income-statistics') {
      if (screen !== 'income-statistics') openIncomeStatistics(screen);
    } else {
      setScreen(destination);
    }
    setNavigationOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  useEffect(() => { if (isResultScreen) setNavigationOpen(false); }, [isResultScreen]);
  if (!expeditionState.hydrated && expeditionState.saveError) return <div className="save-gate"><h1>Dungeonrise</h1><AlertCircle /><h2>Unable to load your save</h2><p>{expeditionState.saveError}</p><button className="combat-button" onClick={() => { useExpeditionStore.setState({ saveError: null }); void expeditionState.hydrate().catch(() => undefined); }}>Retry loading</button><SaveRecoveryActions onImportSave={expeditionState.importSave} onResetProgress={expeditionState.resetProgress} onComplete={(action) => { const state = useExpeditionStore.getState(); previousLevel.current = state.level; const abandoned = state.expeditionAbandoned; if (action === 'reset') showToast('success', 'Progress reset', 'Your new adventure is ready.'); else showToast(abandoned ? 'warning' : 'success', 'Save imported successfully', abandoned ? 'The interrupted expedition was discarded; secured progress was kept.' : undefined); state.dismissExpeditionAbandoned(); }} /></div>;
  if (expeditionState.offlineProgressError) return <div className="save-gate"><h1>Dungeonrise</h1><AlertCircle /><h2>Unable to save offline progress</h2><p>{expeditionState.offlineProgressError}</p><button className="combat-button" onClick={retryGuildScheduler}>Retry offline progress</button></div>;
  if (expeditionState.offlineProgressCalculating) return <div className="save-gate"><h1>Dungeonrise</h1><LoaderCircle className="loading-icon" size={32} /><p>Calculating offline progress...</p></div>;
  if (!expeditionState.hydrated) return <div className="save-gate"><h1>Dungeonrise</h1><LoaderCircle className="loading-icon" size={32} /><p>Loading your adventure...</p></div>;
  return <div className="app-frame">
    <AppNavbar level={expeditionState.level} levelXp={getXpIntoCurrentLevel(expeditionState.totalXp)} levelXpRequired={getXpRequiredForCurrentLevel(expeditionState.totalXp)} levelProgress={getLevelProgressPercent(expeditionState.totalXp)} gold={expeditionState.gold} totalXp={expeditionState.totalXp} talentPoints={expeditionState.availableTalentPoints} saveStatus={expeditionState.saveStatus} saveError={expeditionState.saveError} navigationOpen={navigationOpen} navigationDisabled={Boolean(isResultScreen)} settingsDisabled={navigationBlocked} onToggleNavigation={() => setNavigationOpen((open) => !open)} onSettings={() => navigateTo('settings')} />
    <div className="app-content">
    {toasts.length > 0 && <div className={`toast-stack${expedition && expedition.phase !== 'result' ? ' is-expedition' : ''}`} aria-label="Notifications">{toasts.map((toast) => <Toast key={toast.id} stacked variant={toast.variant} title={toast.title} message={toast.message} duration={toast.duration} restartKey={toast.revision} onClose={() => dismissToast(toast.id)} />)}</div>}
    {expeditionState.offlineSummary && <WelcomeBackModal summary={expeditionState.offlineSummary} onContinue={() => { expeditionState.dismissOfflineSummary(); navigateTo('town'); }} />}
    {expedition?.phase === 'result' ? <>{expeditionState.autoExpeditionSession && <AutoExpeditionPanel session={expeditionState.autoExpeditionSession} onStopAfter={expeditionState.stopAfterCurrentExpedition} onResume={expeditionState.resumeRepeatSession} onSwitchManual={expeditionState.switchToManual} canDismiss={expeditionState.autoExpeditionSession.recordingClosed || ((expeditionState.autoExpeditionSession.status === 'stopped' || expeditionState.autoExpeditionSession.status === 'completed') && (expeditionState.autoExpeditionSession.currentExpeditionId !== expedition.id || expeditionState.autoExpeditionSession.recordedExpeditionIds.includes(expedition.id)))} onDismiss={expeditionState.dismissAutoExpeditionSession} />}<ExpeditionSummaryView expedition={expedition} previouslyCompletedDungeonIds={progressBeforeExpedition.current?.expeditionId === expedition.id ? progressBeforeExpedition.current.completedDungeonIds : expeditionState.completedDungeonIds} completedDungeonIds={expeditionState.completedDungeonIds} loot={expedition.result === 'failed' ? expeditionState.lastLostLoot : expeditionState.lastLoot} lootValue={adjustedLootSale(inventoryValue(expedition.result === 'failed' ? expeditionState.lastLostLoot : expeditionState.lastLoot, LOOT_ITEMS), talentBonuses.lootSaleIncrease)} economyReport={expeditionState.economySettlementInFlight ? null : expeditionState.economySettlementReport} automationNotice={expeditionState.automationNotice} onReturnToExploration={() => { if (expeditionState.autoExpeditionSession && ['running', 'saving-result', 'countdown'].includes(expeditionState.autoExpeditionSession.status)) expeditionState.stopAutoExpeditionSession('Automation stopped manually by returning to exploration.'); useExpeditionStore.setState({ expedition: null, automationArmed: false, automationNotice: null, automationTransitionDueAt: null, automationPrediction: null, autoExpeditionSession: null }); setScreen('exploration'); setNavigationOpen(false); window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' })); }} /></> : !expedition ? (
      <Suspense fallback={<div className="app-screen-loading" role="status"><LoaderCircle className="loading-icon" size={22} /><span>Loading...</span></div>}>
      {screen === 'town' ? <TownView completedDungeonIds={expeditionState.completedDungeonIds} talentPoints={expeditionState.availableTalentPoints} gold={expeditionState.gold} inventory={expeditionState.inventory} ownedEquipment={expeditionState.ownedEquipment} equipmentUpgradeRanks={expeditionState.equipmentUpgradeRanks} equippedWeaponId={expeditionState.equippedWeaponId} equippedArmorId={expeditionState.equippedArmorId} unlockedTalents={expeditionState.unlockedTalents} guild={guild ?? useExpeditionStore.getState().guild} talentBonuses={talentBonuses} blacksmithUnlocked={blacksmithUnlocked} blacksmithCanUse={!expeditionState.economySettlementInFlight} onNavigate={navigateTo} />
      : screen === 'exploration' ? <ExplorationView completedDungeonIds={expeditionState.completedDungeonIds} consumables={expeditionState.consumables} automationSettings={expeditionState.automationSettings} unlockedTalents={expeditionState.unlockedTalents} guildFounded={guildFounded} automationNotice={expeditionState.automationNotice} automationPrediction={expeditionState.automationPrediction} preferences={expeditionState.uiPreferences.exploration} onPreferences={(update) => expeditionState.updateUiPreferences((current) => ({ ...current, exploration: update(current.exploration) }))} onAutomationSettings={expeditionState.updateAutomationSettings} onStartExpedition={(dungeonId, automated) => { resolvedCombatId.current = null; void expeditionState.startExpedition(dungeonId, undefined, automated); }} onStartRepeatSession={(dungeonId) => { resolvedCombatId.current = null; void expeditionState.startAutoExpeditionSession(dungeonId); }} onBack={() => navigateTo('town')} />
      : screen === 'merchant' ? <MerchantView gold={expeditionState.gold} owned={expeditionState.ownedEquipment} weaponId={expeditionState.equippedWeaponId} armorId={expeditionState.equippedArmorId} inventory={expeditionState.inventory} consumables={expeditionState.consumables} buy={expeditionState.buyEquipment} buyConsumable={expeditionState.buyConsumable} sell={expeditionState.sellLoot} sellAllOrdinary={expeditionState.sellAllOrdinaryLoot} unlockedTalents={expeditionState.unlockedTalents} talismanBonuses={talismanBonuses} completedDungeonIds={expeditionState.completedDungeonIds} equipmentUpgradeRanks={expeditionState.equipmentUpgradeRanks} preferences={expeditionState.uiPreferences.merchant} onPreferences={(update) => expeditionState.updateUiPreferences((current) => ({ ...current, merchant: update(current.merchant) }))} onBack={() => navigateTo('town')} />
      : screen === 'blacksmith' ? <BlacksmithView gold={expeditionState.gold} owned={expeditionState.ownedEquipment} ranks={expeditionState.equipmentUpgradeRanks} inventory={expeditionState.inventory} weaponId={expeditionState.equippedWeaponId} armorId={expeditionState.equippedArmorId} canUse={!expeditionState.expedition && !expeditionState.activeExpeditionMarker && !expeditionState.automationArmed && !(expeditionState.autoExpeditionSession && ['running', 'saving-result', 'countdown'].includes(expeditionState.autoExpeditionSession.status))} onUpgrade={expeditionState.upgradeEquipment} onBack={() => navigateTo('town')} />
      : screen === 'inventory' ? <InventoryView inventory={expeditionState.inventory} consumables={expeditionState.consumables} stats={playerStats} unlockedTalents={expeditionState.unlockedTalents} talismanBonuses={talismanBonuses} owned={expeditionState.ownedEquipment} ranks={expeditionState.equipmentUpgradeRanks} weaponId={expeditionState.equippedWeaponId} armorId={expeditionState.equippedArmorId} equip={expeditionState.equipEquipment} sell={expeditionState.sellEquipment} preferences={expeditionState.uiPreferences.inventory} onPreferences={(update) => expeditionState.updateUiPreferences((current) => ({ ...current, inventory: update(current.inventory) }))} onBack={() => navigateTo('town')} />
      : screen === 'talents' ? <TalentTreeView level={expeditionState.level} availablePoints={expeditionState.availableTalentPoints} unlocked={expeditionState.unlockedTalents} calculateStats={calculateTalentPreviewStats} onUnlock={(id) => { if (!expeditionState.unlockTalent(id)) return false; return useExpeditionStore.getState().unlockedTalents; }} onBack={() => navigateTo('town')} />
      : screen === 'settings' ? <SettingsView lastSavedAt={expeditionState.lastSavedAt} saveStatus={expeditionState.saveStatus} saveError={expeditionState.saveError} onExportSave={expeditionState.exportSave} validateImport={async (serialized) => { await validateSaveFile(serialized); }} onImportSave={expeditionState.importSave} onResetProgress={expeditionState.resetProgress} onImported={() => { setScreen('town'); const state = useExpeditionStore.getState(); previousLevel.current = state.level; const abandoned = state.expeditionAbandoned; showToast(abandoned ? 'warning' : 'success', 'Save imported successfully', abandoned ? 'The interrupted expedition was discarded; secured progress was kept.' : undefined); state.dismissExpeditionAbandoned(); }} onReset={() => { setScreen('town'); previousLevel.current = 1; showToast('success', 'Progress reset', 'Your new adventure is ready.'); }} onIncomeStatistics={() => openIncomeStatistics('settings')} onBack={() => navigateTo('town')} />
      : screen === 'income-statistics' ? <IncomeStatisticsView statistics={expeditionState.incomeStatistics} onBack={() => navigateTo(incomeReturnScreen)} />
      : <GuildView guild={guild ?? useExpeditionStore.getState().guild} guildWriterActive={expeditionState.guildWriterActive} gold={expeditionState.gold} completedDungeonIds={expeditionState.completedDungeonIds} recruitmentSlotUnlockInFlight={expeditionState.recruitmentSlotUnlockInFlight} onIncomeStatistics={() => openIncomeStatistics('guild')} onUnlockSlot={expeditionState.unlockRecruitmentSlot} onFound={expeditionState.foundGuild} onEnsureOffers={expeditionState.ensureRecruitmentSelection} onRecruit={(candidateId) => { flushGuildScheduler(); return expeditionState.recruitExplorer(candidateId); }} onRefreshOffers={() => { flushGuildScheduler(); return expeditionState.refreshRecruitmentSelection(); }} onAssign={(explorerId, dungeonId) => { flushGuildScheduler(); return expeditionState.assignExplorer(explorerId, dungeonId); }} onRecall={(explorerId) => { flushGuildScheduler(); return expeditionState.recallExplorer(explorerId); }} onRename={(explorerId, name) => { flushGuildScheduler(); return expeditionState.renameExplorer(explorerId, name); }} onDismiss={(explorerId) => { flushGuildScheduler(); return expeditionState.dismissExplorer(explorerId); }} onClaim={(explorerId) => { flushGuildScheduler(); return expeditionState.claimExplorerRewards(explorerId); }} onUpgrade={(upgradeId) => { flushGuildScheduler(); return expeditionState.upgradeGuild(upgradeId); }} onBack={() => navigateTo('town')} />
      }
      </Suspense>
    ) : <>
      {expeditionState.autoExpeditionSession && <AutoExpeditionPanel session={expeditionState.autoExpeditionSession} onStopAfter={expeditionState.stopAfterCurrentExpedition} onResume={expeditionState.resumeRepeatSession} onSwitchManual={expeditionState.switchToManual} canDismiss={expeditionState.autoExpeditionSession.recordingClosed || ((expeditionState.autoExpeditionSession.status === 'stopped' || expeditionState.autoExpeditionSession.status === 'completed') && (expeditionState.autoExpeditionSession.currentExpeditionId !== expedition.id || expeditionState.autoExpeditionSession.recordedExpeditionIds.includes(expedition.id)))} onDismiss={expeditionState.dismissAutoExpeditionSession} />}
      <div className="expedition-shell"><ExpeditionHeader expedition={expedition} mode={activeAutoSession ? 'Repeat Session' : expeditionState.automationArmed ? 'Automated' : 'Manual'} canEnableAutomation={expedition.phase === 'decision' && !expeditionState.automationArmed && !activeAutoSession && expeditionState.unlockedTalents.includes('auto-advance') && expeditionState.automationSettings.autoAdvance && expeditionState.completedDungeonIds.includes(expedition.dungeonId)} disabled={expeditionState.automationTransitionInFlight} onEnableAutomation={() => expeditionState.armAutomation()} onStopAutomation={expeditionState.switchToManual} showStopAutomation={!activeAutoSession} combatSpeed={combatSpeed} availableSpeeds={talentBonuses.combatSpeeds} showCombatSpeed={expedition.phase === 'room' && currentRoom?.type !== 'treasure'} onSpeedChange={expeditionState.setCombatSpeed} /><ExpeditionRoomTrack expedition={expedition} />
      {expedition.phase === 'preparation' && <section className="automation-preparation" aria-live="polite"><div className="automation-preparation-icon"><LoaderCircle className={expeditionState.automationTransitionInFlight ? 'loading-icon' : ''} size={26} /></div><div><span className={`automation-mode ${expeditionState.automationArmed ? 'auto' : ''}`}>{expeditionState.automationArmed ? 'AUTO' : 'MANUAL'}</span><h2>{expeditionState.automationArmed ? 'Preparing automated consumablesâ€¦' : 'Automated preparation stopped'}</h2><p>{expeditionState.automationNotice ?? 'Your expedition is secured. Preparations will be saved before the first encounter begins.'}</p>{expeditionState.automationFeedback.map((message, index) => <p className="automation-feedback" role="status" key={`${message}-${index}`}>{message}</p>)}</div><div className="automation-preparation-actions">{expeditionState.automationArmed ? <button className="automation-stop-button" disabled={expeditionState.automationTransitionInFlight} onClick={expeditionState.switchToManual}><AlertCircle size={16} />Switch to manual</button> : <button className="combat-button" disabled={expeditionState.automationTransitionInFlight} onClick={expeditionState.startPreparedCombatManually}><Swords size={16} />Start First Combat Manually</button>}<button className="secondary-button" disabled={expeditionState.automationTransitionInFlight} onClick={() => expeditionState.returnToTown()}><ArrowLeft size={16} />Return to Town</button></div></section>}
      {expedition.phase === 'decision' && <ExpeditionIntermission expedition={expedition} automationArmed={expeditionState.automationArmed} automationNotice={expeditionState.automationNotice} automationFeedback={expeditionState.automationFeedback} automationTransitionInFlight={expeditionState.automationTransitionInFlight} automationPrediction={expeditionState.automationPrediction} automationTransitionDueAt={expeditionState.automationTransitionDueAt} lastCombatLog={lastCombatLog} onContinue={() => { resolvedCombatId.current = null; expeditionState.continueExpedition(); window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' })); }} onReturn={() => expeditionState.returnToTown()} />}
      {expedition.phase === 'room' && currentRoom?.type === 'treasure' && <section className="room-decision"><Gem size={32} /><h2>Treasure Found</h2><p>{applyFractionalReward(getTreasureReward(expedition.dungeonId).goldReward, expedition.talismanBonuses.personalGold, expedition.goldRemainder).reward} Gold added to expedition rewards.</p><button className="combat-button" onClick={() => expeditionState.collectTreasure()}>Continue</button><button className="secondary-button" onClick={() => { expeditionState.collectTreasure(); expeditionState.returnToTown(); }}>Return to Town</button></section>}
       {expedition.phase === 'room' && currentRoom && currentRoom.type !== 'treasure' && currentMonster && <CombatView player={playerState} enemy={enemyState} playerLevel={expeditionState.level} weaponName={weapon ? formatEquipmentName(weapon, expeditionState.equipmentUpgradeRanks) : 'Unknown Weapon'} armorName={armor ? formatEquipmentName(armor, expeditionState.equipmentUpgradeRanks) : 'Unknown Armor'} weapon={weapon} armor={armor} equipmentRanks={expeditionState.equipmentUpgradeRanks} monsterId={currentMonster.id} monsterName={currentMonster.name} monsterCategory={getMonsterCategory(currentMonster)} showBossIntro={activeBossIntro === `${expedition.id}:${expedition.currentRoomIndex}`} playerIcon={UserRound} monsterIcon={getMonsterVisual(currentMonster.id).icon} monsterColor={getMonsterVisual(currentMonster.id).color} monsterGoldReward={adjustedMonsterGold(currentMonster.goldReward, talentBonuses.goldRewardIncrease + expedition.talismanBonuses.personalGold, expedition.goldRemainder)} monsterXpReward={adjustedMonsterXp(currentMonster.xpReward, talentBonuses.xpRewardIncrease + expedition.talismanBonuses.personalXp, expeditionState.xpRemainder)} playerAttack={currentRoom.type === 'boss' ? applyPositiveStatBonus(playerState.stats.attack + talentBonuses.bossAttack, expedition.talismanBonuses.finalBossAttack) : playerState.stats.attack} enemyAttackTone={enrageActive ? 'tone-enrage passive-stat-highlight' : undefined} enemyIntervalTone={frenzyActive ? 'tone-frenzy passive-stat-highlight' : undefined} speed={combatSpeed} playerEffect={playerEffect} enemyEffect={enemyEffect} enemyPassives={currentMonsterPassives.map((ability) => ({ ability, state: getMonsterPassiveState(passiveStates, ability.id) }))} status={status} logEvents={combatLogEvents} logTruncated={combatLogTruncated} attackBonus={expedition.temporaryAttackBonus} defenseBonus={expedition.temporaryDefenseBonus} automationArmed={expeditionState.automationArmed} showAutomationControl={!expeditionState.autoExpeditionSession} autoRetreatHp={expeditionState.automationSettings.autoRetreatHp} hpRetreatThreshold={expeditionState.automationSettings.hpRetreatThreshold} avoidPredictedDefeat={expeditionState.automationSettings.avoidPredictedDefeat} automationFeedback={expeditionState.automationFeedback} prediction={expeditionState.automationPrediction?.roomIndex === expedition.currentRoomIndex ? { roomIndex: expeditionState.automationPrediction.roomIndex, value: expeditionState.automationPrediction.prediction } : null} onStopAutomation={expeditionState.switchToManual} />}
      </div>
    </>}
    </div>
    <NavigationDrawer open={navigationOpen} active={screen} lockedReason={isResultScreen ? 'Return to Exploration to restore normal navigation.' : null} expeditionActive={navigationBlocked} blacksmithUnlocked={blacksmithUnlocked} blacksmithRequirement={blacksmithRequirement} guildUnlocked={guildUnlocked} guildRequirement={guildRequirement} talentPoints={expeditionState.availableTalentPoints} pendingGuildRewards={pendingGuildRewards} onClose={() => setNavigationOpen(false)} onNavigate={navigateTo} />
  </div>;
}

export default App;







