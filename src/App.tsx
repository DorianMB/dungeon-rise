import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Backpack, Check, Coins, FlaskRound, Gem, Heart, LoaderCircle, Shield, Sword, Swords, Timer, UserRound } from 'lucide-react';
import type { CombatStats } from './game/models/combat';
import { getMonsterCategory } from './game/models/monster';
import { CONSUMABLES, EQUIPMENT } from './data/equipment';
import { MONSTERS } from './data/monsters';
import { PLAYER } from './data/player';
import { adjustedLootSale, adjustedMonsterGold, adjustedMonsterXp, calculatePlayerStats } from './game/formulas/stats';
import { useCombatStore } from './stores/combatStore';
import { useExpeditionStore } from './stores/expeditionStore';
import { GUILD_CREATION_DUNGEON_ID } from './data/guild';
import { BLACKSMITH_UNLOCK_DUNGEON_ID } from './data/blacksmith';
import { DUNGEONS, getTreasureReward } from './data/dungeons';
import { getRoomMonster } from './game/models/dungeon';
import { getMonsterVisual } from './components/monsterIcons';
import { getDungeonVisual } from './components/dungeonVisuals';
import { LOOT_ITEMS } from './data/loot';
import { inventoryValue } from './game/systems/inventory/inventory';
import { LootItemCard } from './components/LootItemCardView';
import { MerchantView } from './components/MerchantView';
import { EquipmentCard } from './components/EquipmentCard';
import { TalentTreeView } from './components/TalentTreeView';
import { SettingsView } from './components/SettingsView';
import { SaveRecoveryActions } from './components/SaveRecoveryActions';
import { validateSaveFile } from './services/save/saveService';
import { getLevelProgressPercent, getXpIntoCurrentLevel, getXpRequiredForCurrentLevel, getTalentBonuses } from './game/systems/progression/progression';
import { TALENTS } from './data/talents';
import { Toast, type ToastVariant } from './components/Toast';
import { MONSTER_PASSIVE_ABILITIES } from './data/monsterAbilities';
import { getMonsterPassiveState } from './game/systems/combat/passives';
import { GuildView } from './components/GuildView';
import { flushGuildScheduler, retryGuildScheduler, startGuildScheduler } from './game/systems/guild/guildScheduler';
import { TownView } from './components/TownView';
import { ExplorationView } from './components/ExplorationView';
import { ExpeditionSummaryView } from './components/ExpeditionSummaryView';
import { WelcomeBackModal } from './components/WelcomeBackModal';
import { startPersonalAutomationScheduler } from './game/systems/exploration/automationScheduler';
import { AutoExpeditionPanel } from './components/AutoExpeditionPanel';
import { IncomeStatisticsView } from './components/IncomeStatisticsView';
import { BlacksmithView } from './components/BlacksmithView';
import { formatEquipmentName } from './game/systems/blacksmith/blacksmith';
import { getEffectiveEquipmentStat, getEquipmentUpgradeRank } from './game/systems/blacksmith/blacksmith';
import { ConfirmationModal } from './components/ConfirmationModal';
import { AppNavbar } from './components/AppNavbar';
import { NavigationDrawer, type AppRoute } from './components/NavigationDrawer';
import { PageHeader, ResourceDisplay } from './components/ui';
import { CombatView } from './components/combat/CombatView';
import type { CombatVisualEffect } from './components/combat/CombatantPortrait';
import { ExpeditionHeader } from './components/expedition/ExpeditionHeader';
import { ExpeditionRoomTrack } from './components/expedition/ExpeditionRoomTrack';
import { ExpeditionIntermission } from './components/expedition/ExpeditionIntermission';

type VisualEffect = CombatVisualEffect;
type AppToast = { id: number; variant: ToastVariant; title: string; message?: string; duration?: number };

function App() {
  const { status, player, enemy, events, tickAt, setPaused, combatSpeed, passiveStates } = useCombatStore();
  const expeditionState = useExpeditionStore();
  const { expedition } = expeditionState;
  const talentBonuses = getTalentBonuses(expeditionState.unlockedTalents, TALENTS);
  const playerStats = calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: expeditionState.equippedWeaponId, equippedArmorId: expeditionState.equippedArmorId }, EQUIPMENT, talentBonuses, { attack: expedition?.temporaryAttackBonus, defense: expedition?.temporaryDefenseBonus }, expeditionState.equipmentUpgradeRanks);
  useEffect(() => { void expeditionState.hydrate().catch(() => undefined); }, [expeditionState.hydrate]);
  useEffect(() => {
    if (!expeditionState.hydrated) return;
    return startGuildScheduler();
  }, [expeditionState.hydrated]);
  useEffect(() => {
    if (!expeditionState.hydrated) return;
    return startPersonalAutomationScheduler();
  }, [expeditionState.hydrated]);
  type AppScreen = AppRoute;
  const [screen, setScreen] = useState<AppScreen>('town');
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [incomeReturnScreen, setIncomeReturnScreen] = useState<AppScreen>('town');
  const openIncomeStatistics = (origin: AppScreen) => { setIncomeReturnScreen(origin); setScreen('income-statistics'); };
  const [toast, setToast] = useState<AppToast | null>(null);
  const toastSequence = useRef(0);
  const showToast = useCallback((variant: ToastVariant, title: string, message?: string, duration?: number) => {
    setToast({ id: ++toastSequence.current, variant, title, message, duration });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);
  const previousLevel = useRef<number | null>(null);
  useEffect(() => {
    if (!expeditionState.hydrated) return;
    if (previousLevel.current !== null && expeditionState.level > previousLevel.current) {
      showToast('success', 'Level Up!', `Level ${expeditionState.level}`, 3000);
    }
    previousLevel.current = expeditionState.level;
  }, [expeditionState.hydrated, expeditionState.level, showToast]);
  useEffect(() => {
    if (!expeditionState.expeditionAbandoned) return;
    showToast('warning', 'Expedition Abandoned', 'The interrupted expedition was discarded; secured progress was kept.');
    expeditionState.dismissExpeditionAbandoned();
  }, [expeditionState.expeditionAbandoned, expeditionState.dismissExpeditionAbandoned, showToast]);
  const currentRoom = expedition?.rooms[expedition.currentRoomIndex];
  const currentMonster = currentRoom ? getRoomMonster(currentRoom, MONSTERS) : undefined;
  const currentMonsterPassives = currentMonster?.passiveIds.map((id) => MONSTER_PASSIVE_ABILITIES[id]) ?? [];
  const frenzyState = getMonsterPassiveState(passiveStates, 'frenzy');
  const enrageState = getMonsterPassiveState(passiveStates, 'enrage');
  const frenzyActive = frenzyState?.passiveId === 'frenzy' && frenzyState.active;
  const enrageActive = enrageState?.passiveId === 'enrage' && enrageState.active;
  const [playerEffect, setPlayerEffect] = useState<VisualEffect | null>(null);
  const [enemyEffect, setEnemyEffect] = useState<VisualEffect | null>(null);
  const seenEventId = useRef(0);
  const effectTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    let frame = 0;
    const update = (now: number) => {
      tickAt(now);
      frame = requestAnimationFrame(update);
    };
    const visibility = () => setPaused(document.hidden && !useExpeditionStore.getState().automationArmed, performance.now());
    document.addEventListener('visibilitychange', visibility);
    frame = requestAnimationFrame(update);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', visibility); };
  }, [setPaused, tickAt]);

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
        if (event.attackerId === enemy.id && event.passiveAction === 'attack') enemyFx = { key: event.id, attack: true, damage: null, passiveFlash: event.passiveId };
        else if (event.targetId === enemy.id && event.passiveId) { enemyPassiveFlash = event.passiveId; enemyFx = event.passiveAction === 'healed' ? { key: event.id, attack: false, damage: null, healing: event.damage, passiveFlash: enemyPassiveFlash } : { key: event.id, attack: false, damage: null, passiveFlash: enemyPassiveFlash }; }
        continue;
      }
      if (event.type !== 'attack' || event.attackerId === undefined || event.targetId === undefined || event.damage === undefined) continue;
      if (event.attackerId === 'player') playerFx = { key: event.id, attack: true, damage: null };
      if (event.attackerId === enemy.id) enemyFx = { key: event.id, attack: true, damage: null, heavyStrike: event.heavyStrike };
      if (event.targetId === 'player') playerFx = { key: event.id, attack: false, damage: event.damage, heavyStrike: event.heavyStrike };
      if (event.targetId === enemy.id) { enemyDamage = event.damage; enemyFx = { key: event.id, attack: false, damage: enemyDamage, passiveFlash: enemyPassiveFlash }; }
    }
    setPlayerEffect(playerFx);
    setEnemyEffect(enemyFx);
  }, [events]);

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
    expeditionState.resolveCombat(status, player.currentHp, useCombatStore.getState().realElapsedMs);
  }, [status, expedition, expeditionState, player.currentHp]);

  useEffect(() => {
    if (status !== 'running') return;
    seenEventId.current = 0;
    setPlayerEffect(null);
    setEnemyEffect(null);
  }, [status === 'running']);
  useEffect(() => () => window.clearTimeout(effectTimer.current), []);

  const weapon = EQUIPMENT.find((item) => item.id === expeditionState.equippedWeaponId);
  const armor = EQUIPMENT.find((item) => item.id === expeditionState.equippedArmorId);
  const active = status !== 'idle';
  const playerState = active ? player : { id: 'player', stats: playerStats, currentHp: playerStats.maxHp, attackProgressMs: 0 };
  const enemyState = active ? enemy : currentMonster ? { id: currentMonster.id, stats: currentMonster.stats, currentHp: currentMonster.stats.maxHp, attackProgressMs: 0 } : enemy;
  const activeAutoSession = Boolean(expeditionState.autoExpeditionSession && ['running', 'saving-result', 'countdown'].includes(expeditionState.autoExpeditionSession.status));
  const navigationBlocked = Boolean(expedition || expeditionState.activeExpeditionMarker || expeditionState.automationArmed || activeAutoSession);
  const isResultScreen = expedition?.phase === 'result';
  const guildUnlocked = expeditionState.guild.founded || expeditionState.completedDungeonIds.includes(GUILD_CREATION_DUNGEON_ID);
  const blacksmithUnlocked = expeditionState.completedDungeonIds.includes(BLACKSMITH_UNLOCK_DUNGEON_ID);
  const guildRequirement = DUNGEONS.find((dungeon) => dungeon.id === GUILD_CREATION_DUNGEON_ID)?.name ?? GUILD_CREATION_DUNGEON_ID;
  const blacksmithRequirement = DUNGEONS.find((dungeon) => dungeon.id === BLACKSMITH_UNLOCK_DUNGEON_ID)?.name ?? BLACKSMITH_UNLOCK_DUNGEON_ID;
  const pendingGuildRewards = expeditionState.guild.explorers.reduce((count, explorer) => count + (explorer.pending.completedMissions > 0 || explorer.pending.netGold > 0 || explorer.pending.xp > 0 || explorer.pending.loot.length > 0 ? 1 : 0), 0);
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
    {toast && <Toast key={toast.id} variant={toast.variant} title={toast.title} message={toast.message} duration={toast.duration} onClose={dismissToast} />}
    {expeditionState.offlineSummary && <WelcomeBackModal summary={expeditionState.offlineSummary} onContinue={() => { expeditionState.dismissOfflineSummary(); navigateTo('town'); }} />}
    {expedition?.phase === 'result' ? <>{expeditionState.autoExpeditionSession && <AutoExpeditionPanel session={expeditionState.autoExpeditionSession} onStop={expeditionState.stopAutomation} canDismiss={(expeditionState.autoExpeditionSession.status === 'stopped' || expeditionState.autoExpeditionSession.status === 'completed') && (expeditionState.autoExpeditionSession.currentExpeditionId !== expedition.id || expeditionState.autoExpeditionSession.recordedExpeditionIds.includes(expedition.id))} onDismiss={expeditionState.dismissAutoExpeditionSession} />}<ExpeditionSummaryView expedition={expedition} previouslyCompletedDungeonIds={progressBeforeExpedition.current?.expeditionId === expedition.id ? progressBeforeExpedition.current.completedDungeonIds : expeditionState.completedDungeonIds} completedDungeonIds={expeditionState.completedDungeonIds} loot={expedition.result === 'failed' ? expeditionState.lastLostLoot : expeditionState.lastLoot} lootValue={adjustedLootSale(inventoryValue(expedition.result === 'failed' ? expeditionState.lastLostLoot : expeditionState.lastLoot, LOOT_ITEMS), talentBonuses.lootSaleIncrease)} economyReport={expeditionState.economySettlementInFlight ? null : expeditionState.economySettlementReport} automationNotice={expeditionState.automationNotice} onReturnToExploration={() => { if (expeditionState.autoExpeditionSession && ['running', 'saving-result', 'countdown'].includes(expeditionState.autoExpeditionSession.status)) expeditionState.stopAutoExpeditionSession('Automation stopped manually by returning to exploration.'); useExpeditionStore.setState({ expedition: null, automationArmed: false, automationNotice: null, automationTransitionDueAt: null, automationPrediction: null, autoExpeditionSession: null }); setScreen('exploration'); setNavigationOpen(false); window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' })); }} /></> : !expedition ? (
      screen === 'town' ? <TownView completedDungeonIds={expeditionState.completedDungeonIds} talentPoints={expeditionState.availableTalentPoints} gold={expeditionState.gold} inventory={expeditionState.inventory} ownedEquipment={expeditionState.ownedEquipment} equipmentUpgradeRanks={expeditionState.equipmentUpgradeRanks} equippedWeaponId={expeditionState.equippedWeaponId} equippedArmorId={expeditionState.equippedArmorId} unlockedTalents={expeditionState.unlockedTalents} guild={expeditionState.guild} talentBonuses={talentBonuses} blacksmithUnlocked={blacksmithUnlocked} blacksmithCanUse={!expeditionState.economySettlementInFlight} onNavigate={navigateTo} />
      : screen === 'exploration' ? <ExplorationView completedDungeonIds={expeditionState.completedDungeonIds} consumables={expeditionState.consumables} automationSettings={expeditionState.automationSettings} unlockedTalents={expeditionState.unlockedTalents} guildFounded={expeditionState.guild.founded} automationNotice={expeditionState.automationNotice} automationPrediction={expeditionState.automationPrediction} onAutomationSettings={expeditionState.updateAutomationSettings} onStartExpedition={(dungeonId, automated) => { resolvedCombatId.current = null; void expeditionState.startExpedition(dungeonId, undefined, automated); }} onStartRepeatSession={(dungeonId) => { resolvedCombatId.current = null; void expeditionState.startAutoExpeditionSession(dungeonId); }} onBack={() => navigateTo('town')} />
      : screen === 'merchant' ? <MerchantView gold={expeditionState.gold} owned={expeditionState.ownedEquipment} weaponId={expeditionState.equippedWeaponId} armorId={expeditionState.equippedArmorId} inventory={expeditionState.inventory} consumables={expeditionState.consumables} buy={expeditionState.buyEquipment} buyConsumable={expeditionState.buyConsumable} sell={expeditionState.sellLoot} sellAll={expeditionState.sellAllLoot} unlockedTalents={expeditionState.unlockedTalents} completedDungeonIds={expeditionState.completedDungeonIds} equipmentUpgradeRanks={expeditionState.equipmentUpgradeRanks} onBack={() => navigateTo('town')} />
      : screen === 'blacksmith' ? <BlacksmithView gold={expeditionState.gold} owned={expeditionState.ownedEquipment} ranks={expeditionState.equipmentUpgradeRanks} inventory={expeditionState.inventory} weaponId={expeditionState.equippedWeaponId} armorId={expeditionState.equippedArmorId} canUse={!expeditionState.expedition && !expeditionState.activeExpeditionMarker && !expeditionState.automationArmed && !(expeditionState.autoExpeditionSession && ['running', 'saving-result', 'countdown'].includes(expeditionState.autoExpeditionSession.status))} onUpgrade={expeditionState.upgradeEquipment} onBack={() => navigateTo('town')} />
      : screen === 'inventory' ? <InventoryScreen inventory={expeditionState.inventory} consumables={expeditionState.consumables} stats={playerStats} unlockedTalents={expeditionState.unlockedTalents} owned={expeditionState.ownedEquipment} ranks={expeditionState.equipmentUpgradeRanks} weaponId={expeditionState.equippedWeaponId} armorId={expeditionState.equippedArmorId} equip={expeditionState.equipEquipment} sell={expeditionState.sellEquipment} onBack={() => navigateTo('town')} />
      : screen === 'talents' ? <TalentTreeView level={expeditionState.level} availablePoints={expeditionState.availableTalentPoints} unlocked={expeditionState.unlockedTalents} onUnlock={expeditionState.unlockTalent} onBack={() => navigateTo('town')} />
      : screen === 'settings' ? <SettingsView lastSavedAt={expeditionState.lastSavedAt} onExportSave={expeditionState.exportSave} validateImport={async (serialized) => { await validateSaveFile(serialized); }} onImportSave={expeditionState.importSave} onResetProgress={expeditionState.resetProgress} onImported={() => { setScreen('town'); const state = useExpeditionStore.getState(); previousLevel.current = state.level; const abandoned = state.expeditionAbandoned; showToast(abandoned ? 'warning' : 'success', 'Save imported successfully', abandoned ? 'The interrupted expedition was discarded; secured progress was kept.' : undefined); state.dismissExpeditionAbandoned(); }} onReset={() => { setScreen('town'); previousLevel.current = 1; showToast('success', 'Progress reset', 'Your new adventure is ready.'); }} onIncomeStatistics={() => openIncomeStatistics('settings')} onBack={() => navigateTo('town')} />
      : screen === 'income-statistics' ? <IncomeStatisticsView statistics={expeditionState.incomeStatistics} onBack={() => navigateTo(incomeReturnScreen)} />
      : <GuildView guild={expeditionState.guild} guildWriterActive={expeditionState.guildWriterActive} gold={expeditionState.gold} completedDungeonIds={expeditionState.completedDungeonIds} recruitmentSlotUnlockInFlight={expeditionState.recruitmentSlotUnlockInFlight} onIncomeStatistics={() => openIncomeStatistics('guild')} onUnlockSlot={expeditionState.unlockRecruitmentSlot} onFound={expeditionState.foundGuild} onEnsureOffers={expeditionState.ensureRecruitmentSelection} onRecruit={(candidateId) => { flushGuildScheduler(); return expeditionState.recruitExplorer(candidateId); }} onRefreshOffers={() => { flushGuildScheduler(); return expeditionState.refreshRecruitmentSelection(); }} onAssign={(explorerId, dungeonId) => { flushGuildScheduler(); return expeditionState.assignExplorer(explorerId, dungeonId); }} onRecall={(explorerId) => { flushGuildScheduler(); return expeditionState.recallExplorer(explorerId); }} onRename={(explorerId, name) => { flushGuildScheduler(); return expeditionState.renameExplorer(explorerId, name); }} onDismiss={(explorerId) => { flushGuildScheduler(); return expeditionState.dismissExplorer(explorerId); }} onClaim={(explorerId) => { flushGuildScheduler(); return expeditionState.claimExplorerRewards(explorerId); }} onUpgrade={(upgradeId) => { flushGuildScheduler(); return expeditionState.upgradeGuild(upgradeId); }} onBack={() => navigateTo('town')} />
    ) : <>
      {expeditionState.autoExpeditionSession && <AutoExpeditionPanel session={expeditionState.autoExpeditionSession} onStop={expeditionState.stopAutomation} canDismiss={(expeditionState.autoExpeditionSession.status === 'stopped' || expeditionState.autoExpeditionSession.status === 'completed') && (expeditionState.autoExpeditionSession.currentExpeditionId !== expedition.id || expeditionState.autoExpeditionSession.recordedExpeditionIds.includes(expedition.id))} onDismiss={expeditionState.dismissAutoExpeditionSession} />}
      <div className="expedition-shell"><ExpeditionHeader expedition={expedition} mode={activeAutoSession ? 'Repeat Session' : expeditionState.automationArmed ? 'Automated' : 'Manual'} canEnableAutomation={expedition.phase === 'decision' && !expeditionState.automationArmed && !activeAutoSession && expeditionState.unlockedTalents.includes('auto-advance') && expeditionState.automationSettings.autoAdvance && expeditionState.completedDungeonIds.includes(expedition.dungeonId)} disabled={expeditionState.automationTransitionInFlight} onEnableAutomation={() => expeditionState.armAutomation()} onStopAutomation={expeditionState.stopAutomation} /><ExpeditionRoomTrack expedition={expedition} />
      {expedition.phase === 'preparation' && <section className="automation-preparation" aria-live="polite"><div className="automation-preparation-icon"><LoaderCircle className={expeditionState.automationTransitionInFlight ? 'loading-icon' : ''} size={26} /></div><div><span className={`automation-mode ${expeditionState.automationArmed ? 'auto' : ''}`}>{expeditionState.automationArmed ? 'AUTO' : 'MANUAL'}</span><h2>{expeditionState.automationArmed ? 'Preparing automated consumables…' : 'Automated preparation stopped'}</h2><p>{expeditionState.automationNotice ?? 'Your expedition is secured. Preparations will be saved before the first encounter begins.'}</p>{expeditionState.automationFeedback.map((message, index) => <p className="automation-feedback" role="status" key={`${message}-${index}`}>{message}</p>)}</div><div className="automation-preparation-actions">{expeditionState.automationArmed ? <button className="automation-stop-button" disabled={expeditionState.automationTransitionInFlight} onClick={expeditionState.stopAutomation}><AlertCircle size={16} />Stop Automation</button> : <button className="combat-button" disabled={expeditionState.automationTransitionInFlight} onClick={expeditionState.startPreparedCombatManually}><Swords size={16} />Start First Combat Manually</button>}<button className="secondary-button" disabled={expeditionState.automationTransitionInFlight} onClick={() => expeditionState.returnToTown()}><ArrowLeft size={16} />Return to Town</button></div></section>}
      {expedition.phase === 'decision' && <ExpeditionIntermission expedition={expedition} automationArmed={expeditionState.automationArmed} automationNotice={expeditionState.automationNotice} automationFeedback={expeditionState.automationFeedback} automationTransitionInFlight={expeditionState.automationTransitionInFlight} automationPrediction={expeditionState.automationPrediction} automationTransitionDueAt={expeditionState.automationTransitionDueAt} onContinue={() => { resolvedCombatId.current = null; expeditionState.continueExpedition(); window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' })); }} onReturn={() => expeditionState.returnToTown()} />}
      {expedition.phase === 'room' && currentRoom?.type === 'treasure' && <section className="room-decision"><Gem size={32} /><h2>Treasure Found</h2><p>{getTreasureReward(expedition.dungeonId).goldReward} Gold added to expedition rewards.</p><button className="combat-button" onClick={() => expeditionState.collectTreasure()}>Continue</button><button className="secondary-button" onClick={() => { expeditionState.collectTreasure(); expeditionState.returnToTown(); }}>Return to Town</button></section>}
      {expedition.phase === 'room' && currentRoom && currentRoom.type !== 'treasure' && currentMonster && <CombatView player={playerState} enemy={enemyState} playerLevel={expeditionState.level} weaponName={weapon ? formatEquipmentName(weapon, expeditionState.equipmentUpgradeRanks) : 'Unknown Weapon'} armorName={armor ? formatEquipmentName(armor, expeditionState.equipmentUpgradeRanks) : 'Unknown Armor'} monsterName={currentMonster.name} monsterCategory={getMonsterCategory(currentMonster)} playerIcon={UserRound} monsterIcon={getMonsterVisual(currentMonster.id).icon} monsterColor={getMonsterVisual(currentMonster.id).color} monsterGoldReward={adjustedMonsterGold(currentMonster.goldReward, talentBonuses.goldRewardIncrease, expedition.goldRemainder)} monsterXpReward={adjustedMonsterXp(currentMonster.xpReward, talentBonuses.xpRewardIncrease, expeditionState.xpRemainder)} playerAttack={playerState.stats.attack + (currentRoom.type === 'boss' ? talentBonuses.bossAttack : 0)} enemyAttackTone={enrageActive ? 'tone-enrage passive-stat-highlight' : undefined} enemyIntervalTone={frenzyActive ? 'tone-frenzy passive-stat-highlight' : undefined} speed={combatSpeed} availableSpeeds={talentBonuses.combatSpeeds} playerEffect={playerEffect} enemyEffect={enemyEffect} enemyPassives={currentMonsterPassives.map((ability) => ({ ability, state: getMonsterPassiveState(passiveStates, ability.id) }))} status={status} events={events} attackBonus={expedition.temporaryAttackBonus} defenseBonus={expedition.temporaryDefenseBonus} automationArmed={expeditionState.automationArmed} repeatSessionActive={activeAutoSession} autoRetreatHp={expeditionState.automationSettings.autoRetreatHp} hpRetreatThreshold={expeditionState.automationSettings.hpRetreatThreshold} avoidPredictedDefeat={expeditionState.automationSettings.avoidPredictedDefeat} automationFeedback={expeditionState.automationFeedback} prediction={expeditionState.automationPrediction?.roomIndex === expedition.currentRoomIndex ? { roomIndex: expeditionState.automationPrediction.roomIndex, value: expeditionState.automationPrediction.prediction } : null} onSpeedChange={expeditionState.setCombatSpeed} onStopAutomation={expeditionState.stopAutomation} />}
      </div>
    </>}    </div>
    <NavigationDrawer open={navigationOpen} active={screen} lockedReason={isResultScreen ? 'Return to Exploration to restore normal navigation.' : null} expeditionActive={navigationBlocked} blacksmithUnlocked={blacksmithUnlocked} blacksmithRequirement={blacksmithRequirement} guildUnlocked={guildUnlocked} guildRequirement={guildRequirement} talentPoints={expeditionState.availableTalentPoints} pendingGuildRewards={pendingGuildRewards} onClose={() => setNavigationOpen(false)} onNavigate={navigateTo} />
  </div>;
}

function InventoryScreen({ inventory, consumables, stats, unlockedTalents, owned, ranks, weaponId, armorId, equip, sell, onBack }: { inventory: import('./game/models/item').Inventory; consumables: import('./game/models/item').Inventory; stats: CombatStats; unlockedTalents: readonly string[]; owned: import('./game/models/player').OwnedEquipment[]; ranks: Readonly<Record<string, number>>; weaponId: string; armorId: string; equip: (id: string) => boolean; sell: (id: string) => boolean; onBack: () => void }) {
  const [tab, setTab] = useState<'Loot' | 'Equipment' | 'Consumables'>('Loot');
  const [equipmentFilter, setEquipmentFilter] = useState<'All' | 'Weapons' | 'Armor'>('All');
  const [pendingSale, setPendingSale] = useState<{ id: string; name: string; rank: number; refund: number } | null>(null);
  const potionHealing = getTalentBonuses(unlockedTalents, TALENTS).potionHealing;
  const saleBonus = getTalentBonuses(unlockedTalents, TALENTS).lootSaleIncrease;
  const gear = owned.map((entry) => ({ entry, item: EQUIPMENT.find((item) => item.id === entry.itemId) })).filter((pair): pair is { entry: typeof owned[number]; item: (typeof EQUIPMENT)[number] } => pair.item !== undefined);
  const visibleGear = gear.filter(({ item }) => equipmentFilter === 'All' || item.slot === (equipmentFilter === 'Weapons' ? 'weapon' : 'armor'));
  const categories = [
    { key: 'heal', title: 'Health', color: 'health' },
    { key: 'attack-boost', title: 'Attack', color: 'attack' },
    { key: 'defense-boost', title: 'Defense', color: 'defense' },
  ] as const;
  const possessedPotions = consumables.flatMap((entry) => {
    const item = CONSUMABLES.find((definition) => definition.id === entry.itemId);
    return item && entry.quantity > 0 ? [{ item, quantity: entry.quantity }] : [];
  });
  return <section className="inventory-screen"><PageHeader icon={Backpack} title="Inventory" actions={<ResourceDisplay label="Total Value" value={adjustedLootSale(inventoryValue(inventory, LOOT_ITEMS), saleBonus)} icon={Coins} tone="gold" />} onBack={onBack} />
    <nav className="inventory-tabs"><button className={tab === 'Loot' ? 'active' : ''} onClick={() => setTab('Loot')}>Loot</button><button className={tab === 'Equipment' ? 'active' : ''} onClick={() => setTab('Equipment')}>Equipment</button><button className={tab === 'Consumables' ? 'active' : ''} onClick={() => setTab('Consumables')}>Consumables</button></nav>
    {tab === 'Loot' ? (inventory.length === 0 ? <p className="inventory-empty"><Backpack />Your inventory is empty. Explore dungeons to find loot.</p> : <div className="inventory-grid">{inventory.map((entry) => { const item = LOOT_ITEMS.find((loot) => loot.id === entry.itemId); return item ? <LootItemCard key={item.id} item={item} quantity={entry.quantity} /> : null; })}</div>) : tab === 'Consumables' ? (possessedPotions.length === 0 ? <p className="inventory-empty"><FlaskRound />You have no consumables.</p> : <div className="inventory-consumable-groups">{categories.map((category) => { const entries = possessedPotions.filter(({ item }) => item.effect === category.key); if (!entries.length) return null; return <section className={`inventory-consumable-group ${category.color}`} key={category.key}><h3>{category.title}</h3><div>{entries.map(({ item, quantity }) => <article key={item.id}><span className="inventory-consumable-icon"><FlaskRound size={20} /></span><span><strong>{item.name}</strong><small>{item.effect === 'heal' ? `Restores up to ${item.healing + potionHealing} HP` : item.effect === 'attack-boost' ? `+${item.amount} Attack · Until expedition ends` : `+${item.amount} Defense · Until expedition ends`}</small></span><b>×{quantity}</b></article>)}</div></section>; })}</div>) : <>
      <section className="inventory-player-stats"><h3>Final Stats</h3><div><span><Heart />{stats.maxHp} Max HP</span><span><Swords />{stats.attack} Attack</span><span><Shield />{stats.defense} Defense</span><span><Timer />{(stats.attackIntervalMs / 1000).toFixed(1)}s Attack Interval</span></div></section>
      <h3>Equipped Gear</h3><div className="equipped-slots">{(['weapon', 'armor'] as const).map((slot) => { const id = slot === 'weapon' ? weaponId : armorId; const item = EQUIPMENT.find((gearItem) => gearItem.id === id); const Icon = slot === 'weapon' ? Sword : Shield; const rank = item ? getEquipmentUpgradeRank(ranks, item.id) : 0; const stat = item ? getEffectiveEquipmentStat(item.statBonus, rank) : 0; return <article key={slot}><div className={`gear-portrait ${slot}`}><Icon /></div><span>{slot === 'weapon' ? 'EQUIPPED WEAPON' : 'EQUIPPED ARMOR'}</span><strong>{item ? formatEquipmentName(item, ranks) : 'Unknown Equipment'}</strong><b>+{stat} {slot === 'weapon' ? 'Attack' : 'Defense'}</b><em><Check />Equipped</em></article>; })}</div>
      <h3>Owned Equipment</h3><nav className="equipment-filters" aria-label="Filter owned equipment">{(['All', 'Weapons', 'Armor'] as const).map((filter) => <button key={filter} className={equipmentFilter === filter ? 'active' : ''} onClick={() => setEquipmentFilter(filter)}>{filter}</button>)}</nav>
      {visibleGear.length === 0 ? <p className="inventory-empty equipment-empty">No {equipmentFilter === 'All' ? 'equipment' : equipmentFilter.toLowerCase()} owned yet.</p> : <div className="inventory-grid">{visibleGear.map(({ item, entry }) => { const equipped = item.id === weaponId || item.id === armorId; const tierDungeonId = item.tierDungeonId ?? item.unlockDungeonId; const itemVisual = tierDungeonId ? getDungeonVisual(tierDungeonId) : undefined; const currentItem = EQUIPMENT.find((gearItem) => gearItem.id === (item.slot === 'weapon' ? weaponId : armorId)); const current = currentItem ? getEffectiveEquipmentStat(currentItem.statBonus, getEquipmentUpgradeRank(ranks, currentItem.id)) : 0; const rank = getEquipmentUpgradeRank(ranks, item.id); const stat = getEffectiveEquipmentStat(item.statBonus, rank); const delta = stat - current; const resale = entry.purchasePrice === null ? null : Math.floor(entry.purchasePrice / 2); return <EquipmentCard key={item.id} item={item} visual={itemVisual} status={equipped ? 'equipped' : 'owned'} showPrice={false} displayName={formatEquipmentName(item, ranks)} displayedStat={stat} comparison={delta} sellPrice={resale} onEquip={equipped ? undefined : () => equip(item.id)} onSell={equipped || resale === null ? undefined : () => setPendingSale({ id: item.id, name: formatEquipmentName(item, ranks), rank, refund: resale })} />; })}</div>}
    </>}
    {pendingSale && <ConfirmationModal title={`Sell ${pendingSale.name}?`} message={`You will receive ${pendingSale.refund} Gold. Selling this upgraded item will permanently remove its +${pendingSale.rank} Blacksmith rank; buying it again starts at +0.`} confirmLabel={`Sell for ${pendingSale.refund} Gold`} onCancel={() => setPendingSale(null)} onConfirm={() => { sell(pendingSale.id); setPendingSale(null); }} />}
  </section>;
}
export default App;







