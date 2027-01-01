import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { AlertCircle, ArrowLeft, Backpack, Check, CheckCircle, Clock, Coins, DoorOpen, FlaskRound, Gem, Heart, HeartPlus, HelpCircle, LoaderCircle, Shield, Shirt, Skull, Sparkles, Sword, Swords, Timer, Trophy, UserRound, Crown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CombatSpeed, CombatStats } from './game/models/combat';
import type { MonsterCategory, MonsterPassiveId } from './game/models/monster';
import { getMonsterCategory } from './game/models/monster';
import { CONSUMABLES, EQUIPMENT } from './data/equipment';
import { MONSTERS } from './data/monsters';
import { PLAYER } from './data/player';
import { adjustedLootSale, adjustedMonsterGold, adjustedMonsterXp, calculatePlayerStats } from './game/formulas/stats';
import { getAttackProgress, getAttackRemainingMs } from './game/systems/combat/engine';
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
import { CombatSpeedSelector } from './components/CombatSpeedSelector';
import { MonsterPassiveView } from './components/MonsterPassiveView';
import { MONSTER_PASSIVE_ABILITIES } from './data/monsterAbilities';
import { getMonsterPassiveState } from './game/systems/combat/passives';
import { GuildView } from './components/GuildView';
import { flushGuildScheduler, retryGuildScheduler, startGuildScheduler } from './game/systems/guild/guildScheduler';
import { TownView } from './components/TownView';
import { ExplorationView } from './components/ExplorationView';
import { ExpeditionSummaryView } from './components/ExpeditionSummaryView';
import { WelcomeBackModal } from './components/WelcomeBackModal';
import { startPersonalAutomationScheduler } from './game/systems/exploration/automationScheduler';
import type { CombatPrediction } from './game/models/automation';
import { AutoExpeditionPanel } from './components/AutoExpeditionPanel';
import { IncomeStatisticsView } from './components/IncomeStatisticsView';
import { BlacksmithView } from './components/BlacksmithView';
import { formatEquipmentName } from './game/systems/blacksmith/blacksmith';
import { getEffectiveEquipmentStat, getEquipmentUpgradeRank } from './game/systems/blacksmith/blacksmith';
import { ConfirmationModal } from './components/ConfirmationModal';
import { AppNavbar } from './components/AppNavbar';
import { NavigationDrawer, type AppRoute } from './components/NavigationDrawer';
import { PageHeader, ResourceDisplay } from './components/ui';

type VisualEffect = { key: number; attack: boolean; damage: number | null; healing?: number; passiveFlash?: MonsterPassiveId; heavyStrike?: boolean };
type AppToast = { id: number; variant: ToastVariant; title: string; message?: string; duration?: number };

function HealthBar({ current, maximum, variant }: { current: number; maximum: number; variant: 'player' | 'enemy' }) {
  const percentage = maximum > 0 ? Math.min(100, Math.max(0, current / maximum * 100)) : 0;
  return <section className="health-block"><div className="health-label"><span><Heart size={17} /> Health</span><strong>{current} / {maximum} HP</strong></div><div className="health-track"><div className={`health-fill health-fill-${variant}`} style={{ width: `${percentage}%` }} /></div></section>;
}

function StatCard({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: string }) {
  const passiveTone = tone.includes('tone-enrage') ? 'stat-enraged' : tone.includes('tone-frenzy') ? 'stat-frenzied' : '';
  return <div className={`stat-card ${passiveTone}`}><Icon className={tone} size={22} strokeWidth={1.8} /><strong>{value}</strong><span>{label}</span></div>;
}

function CombatantCard({ title, subtitle, category, portraitIcon: PortraitIcon, portraitColor, variant, health, maxHealth, attack, defense, interval, progress, remainingMs, effect, defeated, combatSpeed, passive, attackTone, intervalTone, children }: {
  title: string; subtitle?: string; category?: MonsterCategory; portraitIcon: LucideIcon; portraitColor?: string; variant: 'player' | 'enemy'; health: number; maxHealth: number; attack: number; defense: number; interval: number; progress: number; remainingMs: number; effect: VisualEffect | null; defeated: boolean; combatSpeed: CombatSpeed; passive?: ReactNode; attackTone?: string; intervalTone?: string; children: ReactNode;
}) {
  const animationStyle = { '--attack-duration': `${180 / combatSpeed}ms`, '--hit-duration': `${200 / combatSpeed}ms`, '--float-duration': `${700 / combatSpeed}ms`, '--passive-flash-color': effect?.passiveFlash ? MONSTER_PASSIVE_ABILITIES[effect.passiveFlash].display.color : '#D4AF65' } as CSSProperties;
  return <article className="combat-card">
    <div style={{ ...animationStyle, color: portraitColor }} className={`portrait portrait-${variant} ${effect?.attack ? 'portrait-attack' : ''} ${effect?.damage !== null && effect?.damage !== undefined ? 'portrait-hit' : ''} ${effect?.healing !== undefined ? 'portrait-heal' : ''} ${effect?.passiveFlash ? `portrait-passive-flash flash-${effect.passiveFlash}` : ''} ${effect?.heavyStrike ? 'portrait-heavy-strike' : ''} ${defeated ? 'portrait-defeated' : ''}`} key={`${variant}-${effect?.key ?? 0}`}><PortraitIcon size={80} strokeWidth={1.25} />{effect?.damage !== null && effect?.damage !== undefined && <span className={`damage-number ${effect.heavyStrike ? 'damage-number-heavy' : ''}`} key={effect.key}>-{effect.damage}</span>}{effect?.healing !== undefined && effect.healing > 0 && <span className="heal-number" key={effect.key}>+{effect.healing}</span>}</div>
    <div className="identity"><h2>{title}{category === 'miniboss' && <b className="monster-category-badge miniboss"><Swords size={14} />Miniboss</b>}{category === 'boss' && <b className="monster-category-badge boss"><Crown size={14} />Boss</b>}</h2>{subtitle && <p>{subtitle}</p>}</div>
    <HealthBar current={health} maximum={maxHealth} variant={variant} />
    <div className="next-attack"><div><span>Next Attack (real time)</span><strong>{(remainingMs / combatSpeed / 1000).toFixed(1)}s</strong></div><div className="attack-track"><div className="attack-fill" style={{ width: `${progress * 100}%` }} /></div></div>
    <div className="stats-grid"><StatCard icon={Swords} label="Attack" value={`${attack}`} tone={attackTone ?? 'tone-attack'} /><StatCard icon={Shield} label="Defense" value={`${defense}`} tone="tone-defense" /><StatCard icon={Timer} label="Attack Interval (real time)" value={`${(interval / combatSpeed / 1000).toFixed(1)}s`} tone={intervalTone ?? 'tone-speed'} /></div>
    {passive}
    <section className="details"><h3>{variant === 'player' ? 'Equipment' : 'Rewards'}</h3>{children}</section>
  </article>;
}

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
    {expedition?.phase === 'result' ? <>{expeditionState.autoExpeditionSession && <AutoExpeditionPanel session={expeditionState.autoExpeditionSession} onStop={expeditionState.stopAutomation} canDismiss={(expeditionState.autoExpeditionSession.status === 'stopped' || expeditionState.autoExpeditionSession.status === 'completed') && (expeditionState.autoExpeditionSession.currentExpeditionId !== expedition.id || expeditionState.autoExpeditionSession.recordedExpeditionIds.includes(expedition.id))} onDismiss={expeditionState.dismissAutoExpeditionSession} />}<ExpeditionSummaryView expedition={expedition} completedDungeonIds={expeditionState.completedDungeonIds} loot={expedition.result === 'failed' ? expeditionState.lastLostLoot : expeditionState.lastLoot} lootValue={adjustedLootSale(inventoryValue(expedition.result === 'failed' ? expeditionState.lastLostLoot : expeditionState.lastLoot, LOOT_ITEMS), talentBonuses.lootSaleIncrease)} economyReport={expeditionState.economySettlementInFlight ? null : expeditionState.economySettlementReport} automationNotice={expeditionState.automationNotice} onReturn={() => { if (expeditionState.autoExpeditionSession && ['running', 'saving-result', 'countdown'].includes(expeditionState.autoExpeditionSession.status)) expeditionState.stopAutoExpeditionSession('Automation stopped manually by returning to town.'); useExpeditionStore.setState({ expedition: null, automationArmed: false, automationNotice: null, automationTransitionDueAt: null, automationPrediction: null, autoExpeditionSession: null }); setScreen('town'); }} /></> : !expedition ? (
      screen === 'town' ? <TownView completedDungeonIds={expeditionState.completedDungeonIds} talentPoints={expeditionState.availableTalentPoints} gold={expeditionState.gold} inventory={expeditionState.inventory} ownedEquipment={expeditionState.ownedEquipment} equipmentUpgradeRanks={expeditionState.equipmentUpgradeRanks} equippedWeaponId={expeditionState.equippedWeaponId} equippedArmorId={expeditionState.equippedArmorId} unlockedTalents={expeditionState.unlockedTalents} guild={expeditionState.guild} talentBonuses={talentBonuses} blacksmithUnlocked={blacksmithUnlocked} blacksmithCanUse={!expeditionState.economySettlementInFlight} onNavigate={navigateTo} />
      : screen === 'exploration' ? <ExplorationView completedDungeonIds={expeditionState.completedDungeonIds} consumables={expeditionState.consumables} automationSettings={expeditionState.automationSettings} unlockedTalents={expeditionState.unlockedTalents} guildFounded={expeditionState.guild.founded} automationNotice={expeditionState.automationNotice} automationPrediction={expeditionState.automationPrediction} onAutomationSettings={expeditionState.updateAutomationSettings} onStartExpedition={(dungeonId, automated) => { resolvedCombatId.current = null; void expeditionState.startExpedition(dungeonId, undefined, automated); }} onStartRepeatSession={(dungeonId) => { resolvedCombatId.current = null; void expeditionState.startAutoExpeditionSession(dungeonId); }} onBack={() => navigateTo('town')} />
      : screen === 'merchant' ? <MerchantView gold={expeditionState.gold} owned={expeditionState.ownedEquipment} weaponId={expeditionState.equippedWeaponId} armorId={expeditionState.equippedArmorId} inventory={expeditionState.inventory} consumables={expeditionState.consumables} buy={expeditionState.buyEquipment} buyConsumable={expeditionState.buyConsumable} sell={expeditionState.sellLoot} sellAll={expeditionState.sellAllLoot} unlockedTalents={expeditionState.unlockedTalents} completedDungeonIds={expeditionState.completedDungeonIds} equipmentUpgradeRanks={expeditionState.equipmentUpgradeRanks} onBack={() => navigateTo('town')} />
      : screen === 'blacksmith' ? <BlacksmithView gold={expeditionState.gold} owned={expeditionState.ownedEquipment} ranks={expeditionState.equipmentUpgradeRanks} inventory={expeditionState.inventory} weaponId={expeditionState.equippedWeaponId} armorId={expeditionState.equippedArmorId} canUse={!expeditionState.expedition && !expeditionState.activeExpeditionMarker && !expeditionState.automationArmed && !(expeditionState.autoExpeditionSession && ['running', 'saving-result', 'countdown'].includes(expeditionState.autoExpeditionSession.status))} onUpgrade={expeditionState.upgradeEquipment} onBack={() => navigateTo('town')} />
      : screen === 'inventory' ? <InventoryScreen inventory={expeditionState.inventory} consumables={expeditionState.consumables} stats={playerStats} unlockedTalents={expeditionState.unlockedTalents} owned={expeditionState.ownedEquipment} ranks={expeditionState.equipmentUpgradeRanks} weaponId={expeditionState.equippedWeaponId} armorId={expeditionState.equippedArmorId} equip={expeditionState.equipEquipment} sell={expeditionState.sellEquipment} onBack={() => navigateTo('town')} />
      : screen === 'talents' ? <TalentTreeView level={expeditionState.level} availablePoints={expeditionState.availableTalentPoints} unlocked={expeditionState.unlockedTalents} onUnlock={expeditionState.unlockTalent} onBack={() => navigateTo('town')} />
      : screen === 'settings' ? <SettingsView lastSavedAt={expeditionState.lastSavedAt} onExportSave={expeditionState.exportSave} validateImport={async (serialized) => { await validateSaveFile(serialized); }} onImportSave={expeditionState.importSave} onResetProgress={expeditionState.resetProgress} onImported={() => { setScreen('town'); const state = useExpeditionStore.getState(); previousLevel.current = state.level; const abandoned = state.expeditionAbandoned; showToast(abandoned ? 'warning' : 'success', 'Save imported successfully', abandoned ? 'The interrupted expedition was discarded; secured progress was kept.' : undefined); state.dismissExpeditionAbandoned(); }} onReset={() => { setScreen('town'); previousLevel.current = 1; showToast('success', 'Progress reset', 'Your new adventure is ready.'); }} onIncomeStatistics={() => openIncomeStatistics('settings')} onBack={() => navigateTo('town')} />
      : screen === 'income-statistics' ? <IncomeStatisticsView statistics={expeditionState.incomeStatistics} onBack={() => navigateTo(incomeReturnScreen)} />
      : <GuildView guild={expeditionState.guild} guildWriterActive={expeditionState.guildWriterActive} gold={expeditionState.gold} completedDungeonIds={expeditionState.completedDungeonIds} recruitmentSlotUnlockInFlight={expeditionState.recruitmentSlotUnlockInFlight} onIncomeStatistics={() => openIncomeStatistics('guild')} onUnlockSlot={expeditionState.unlockRecruitmentSlot} onFound={expeditionState.foundGuild} onEnsureOffers={expeditionState.ensureRecruitmentSelection} onRecruit={(candidateId) => { flushGuildScheduler(); return expeditionState.recruitExplorer(candidateId); }} onRefreshOffers={() => { flushGuildScheduler(); return expeditionState.refreshRecruitmentSelection(); }} onAssign={(explorerId, dungeonId) => { flushGuildScheduler(); return expeditionState.assignExplorer(explorerId, dungeonId); }} onRecall={(explorerId) => { flushGuildScheduler(); return expeditionState.recallExplorer(explorerId); }} onRename={(explorerId, name) => { flushGuildScheduler(); return expeditionState.renameExplorer(explorerId, name); }} onDismiss={(explorerId) => { flushGuildScheduler(); return expeditionState.dismissExplorer(explorerId); }} onClaim={(explorerId) => { flushGuildScheduler(); return expeditionState.claimExplorerRewards(explorerId); }} onUpgrade={(upgradeId) => { flushGuildScheduler(); return expeditionState.upgradeGuild(upgradeId); }} onBack={() => navigateTo('town')} />
    ) : <>{expeditionState.autoExpeditionSession && <AutoExpeditionPanel session={expeditionState.autoExpeditionSession} onStop={expeditionState.stopAutomation} canDismiss={(expeditionState.autoExpeditionSession.status === 'stopped' || expeditionState.autoExpeditionSession.status === 'completed') && (expeditionState.autoExpeditionSession.currentExpeditionId !== expedition.id || expeditionState.autoExpeditionSession.recordedExpeditionIds.includes(expedition.id))} onDismiss={expeditionState.dismissAutoExpeditionSession} />}<DungeonProgress expedition={expedition} />
    {expedition.phase === 'room' && expedition.rooms[expedition.currentRoomIndex]?.type !== 'treasure' && <CombatSpeedSelector speed={expeditionState.combatSpeed} availableSpeeds={talentBonuses.combatSpeeds} onSelect={expeditionState.setCombatSpeed} />}
    {expedition.phase === 'preparation' && <section className="automation-preparation" aria-live="polite"><div className="automation-preparation-icon"><LoaderCircle className={expeditionState.automationTransitionInFlight ? 'loading-icon' : ''} size={26} /></div><div><span className={`automation-mode ${expeditionState.automationArmed ? 'auto' : ''}`}>{expeditionState.automationArmed ? 'AUTO' : 'MANUAL'}</span><h2>{expeditionState.automationArmed ? 'Preparing automated consumables…' : 'Automated preparation stopped'}</h2><p>{expeditionState.automationNotice ?? 'Your expedition is secured. Preparations will be saved before the first encounter begins.'}</p>{expeditionState.automationFeedback.map((message, index) => <p className="automation-feedback" role="status" key={`${message}-${index}`}>{message}</p>)}</div><div className="automation-preparation-actions">{expeditionState.automationArmed ? <button className="automation-stop-button" disabled={expeditionState.automationTransitionInFlight} onClick={expeditionState.stopAutomation}><AlertCircle size={16} />Stop Automation</button> : <button className="combat-button" disabled={expeditionState.automationTransitionInFlight} onClick={expeditionState.startPreparedCombatManually}><Swords size={16} />Start First Combat Manually</button>}<button className="secondary-button" disabled={expeditionState.automationTransitionInFlight} onClick={() => expeditionState.returnToTown()}><ArrowLeft size={16} />Return to Town</button></div></section>}
    {expedition.phase === 'decision' && <RoomIntermission expedition={expedition} xpRemainder={expeditionState.xpRemainder} automationArmed={expeditionState.automationArmed} automationSettings={expeditionState.automationSettings} automationNotice={expeditionState.automationNotice} automationFeedback={expeditionState.automationFeedback} automationTransitionInFlight={expeditionState.automationTransitionInFlight} automationPrediction={expeditionState.automationPrediction} automationTransitionDueAt={expeditionState.automationTransitionDueAt} canArmAutomation={expeditionState.unlockedTalents.includes('auto-advance') && expeditionState.automationSettings.autoAdvance && expeditionState.completedDungeonIds.includes(expedition.dungeonId)} onStopAutomation={expeditionState.stopAutomation} onEnableAutomation={() => expeditionState.armAutomation()} onContinue={() => { resolvedCombatId.current = null; expeditionState.continueExpedition(); }} onReturn={() => expeditionState.returnToTown()} />}
    {expedition.phase === 'room' && expedition.rooms[expedition.currentRoomIndex]?.type === 'treasure' && <section className="room-decision"><Gem size={32} /><h2>Treasure Found</h2><p>{getTreasureReward(expedition.dungeonId).goldReward} Gold added to expedition rewards.</p><button className="combat-button" onClick={() => expeditionState.collectTreasure()}>Continue</button><button className="secondary-button" onClick={() => { expeditionState.collectTreasure(); expeditionState.returnToTown(); }}>Return to Town</button></section>}
    {expedition.phase === 'room' && expedition.rooms[expedition.currentRoomIndex]?.type !== 'treasure' && <>
    <main className="arena"><CombatantCard title="Explorer" subtitle={`Level ${expeditionState.level}`} portraitIcon={UserRound} variant="player" health={playerState.currentHp} maxHealth={playerState.stats.maxHp} attack={playerState.stats.attack + (currentRoom?.type === 'boss' ? talentBonuses.bossAttack : 0)} defense={playerState.stats.defense} interval={playerState.stats.attackIntervalMs} progress={getAttackProgress(playerState)} remainingMs={getAttackRemainingMs(playerState)} effect={playerEffect} defeated={status === 'defeat'} combatSpeed={combatSpeed}>
      <p><Sword size={17} />{weapon ? formatEquipmentName(weapon, expeditionState.equipmentUpgradeRanks) : 'Unknown Weapon'}</p><p><Shirt size={17} />{armor ? formatEquipmentName(armor, expeditionState.equipmentUpgradeRanks) : 'Unknown Armor'}</p>
    </CombatantCard><div className="clash" aria-hidden="true"><Swords size={30} /></div>
    {currentMonster && <CombatantCard title={currentMonster.name} category={getMonsterCategory(currentMonster)} portraitIcon={getMonsterVisual(currentMonster.id).icon} portraitColor={getMonsterVisual(currentMonster.id).color} variant="enemy" health={enemyState.currentHp} maxHealth={enemyState.stats.maxHp} attack={enemyState.stats.attack} defense={enemyState.stats.defense} interval={enemyState.stats.attackIntervalMs} progress={getAttackProgress(enemyState)} remainingMs={getAttackRemainingMs(enemyState)} effect={enemyEffect} defeated={status === 'victory'} combatSpeed={combatSpeed} attackTone={enrageActive ? 'tone-enrage passive-stat-highlight' : undefined} intervalTone={frenzyActive ? 'tone-frenzy passive-stat-highlight' : undefined} passive={currentMonsterPassives.length > 0 ? <>{currentMonsterPassives.map((ability) => <MonsterPassiveView key={ability.id} ability={ability} state={getMonsterPassiveState(passiveStates, ability.id)} />)}</> : undefined}>
      <p><Coins className="tone-gold" size={17} />{adjustedMonsterGold(currentMonster.goldReward, talentBonuses.goldRewardIncrease, expedition?.goldRemainder ?? 0)} Gold</p><p><Sparkles className="tone-xp" size={17} />{adjustedMonsterXp(currentMonster.xpReward, talentBonuses.xpRewardIncrease, expeditionState.xpRemainder)} XP</p>
    </CombatantCard>}</main>
    <ActiveEffects attack={expedition.temporaryAttackBonus} defense={expedition.temporaryDefenseBonus} />
    <section className="combat-controls">{status === 'victory' ? <p className="combat-result victory"><Trophy size={20} /> Room Victory</p> : status === 'defeat' ? <p className="combat-result defeat"><Skull size={20} /> Expedition Failed</p> : <p className="combat-result">Combat in progress</p>}<span className={`automation-mode ${expeditionState.automationArmed ? 'auto' : ''}`}>{expeditionState.automationArmed ? 'AUTO' : 'MANUAL'}</span>{expeditionState.automationArmed && <><button className="automation-stop-button" onClick={expeditionState.stopAutomation}><AlertCircle size={16} />Stop Automation</button><div className="automation-active-settings"><span>Auto Advance</span>{expeditionState.automationSettings.autoRetreatHp && <span>Retreat ≤ {expeditionState.automationSettings.hpRetreatThreshold}% HP</span>}{expeditionState.automationSettings.avoidPredictedDefeat && <span>Avoid Predicted Defeat</span>}</div></>}{expeditionState.automationFeedback.map((message, index) => <p className="automation-feedback" role="status" key={`${message}-${index}`}><FlaskRound size={15} />{message}</p>)}{expeditionState.automationPrediction?.roomIndex === expedition.currentRoomIndex && <p className={`prediction-label prediction-${expeditionState.automationPrediction.prediction.status}`}>{expeditionState.automationPrediction.prediction.status === 'victory' ? 'Predicted Victory' : expeditionState.automationPrediction.prediction.status === 'defeat' ? 'Predicted Defeat' : 'Prediction Unavailable'}</p>}</section>
    <section className="combat-log"><h2>Combat Log</h2>{events.length === 0 ? <p className="log-empty">Combat events will appear here.</p> : <ol>{events.map((event) => <li className={`log-${event.type} ${event.attackerId === currentMonster?.id ? 'log-enemy' : ''}`} key={event.id}>{event.message}</li>)}</ol>}</section>
    </>}
    </>}
    </div>
    <NavigationDrawer open={navigationOpen} active={screen} lockedReason={isResultScreen ? 'Return to Town to restore normal navigation.' : null} expeditionActive={navigationBlocked} blacksmithUnlocked={blacksmithUnlocked} blacksmithRequirement={blacksmithRequirement} guildUnlocked={guildUnlocked} guildRequirement={guildRequirement} talentPoints={expeditionState.availableTalentPoints} pendingGuildRewards={pendingGuildRewards} onClose={() => setNavigationOpen(false)} onNavigate={navigateTo} />
  </div>;
}

function EncounterPreview({ room, dungeonId, talentBonuses, goldRemainder, xpRemainder }: { room: import('./game/models/dungeon').RoomDefinition; dungeonId: string; talentBonuses: ReturnType<typeof getTalentBonuses>; goldRemainder: number; xpRemainder: number }) {
  const target = getRoomMonster(room, MONSTERS);
  if (room.type === 'treasure') {
    const reward = getTreasureReward(dungeonId);
    const guaranteedItems = [...reward.guaranteed, ...talentBonuses.treasureItems].reduce<Record<string, number>>((items, entry) => { items[entry.itemId] = (items[entry.itemId] ?? 0) + entry.quantity; return items; }, {});
    return <div className="encounter-preview treasure-preview"><Gem size={22} /><div><h3>Treasure Room</h3><span><Coins />{reward.goldReward} Gold</span>{Object.entries(guaranteedItems).map(([itemId, quantity]) => <span key={itemId}><Sparkles />{LOOT_ITEMS.find((item) => item.id === itemId)?.name ?? itemId} x{quantity}</span>)}</div></div>;
  }
  if (!target) return null;
  const visual = getMonsterVisual(target.id);
  const category = getMonsterCategory(target);
  return <div className={`encounter-preview ${category === 'boss' ? 'boss-preview' : category === 'miniboss' ? 'miniboss-preview' : ''}`}><div className="encounter-portrait" style={{ color: visual.color, background: `${visual.color}20` }}><visual.icon size={40} /></div><div className="encounter-info"><h3>{target.name}{category === 'miniboss' && <b className="monster-category-badge miniboss"><Swords size={13} />Miniboss</b>}{category === 'boss' && <b className="monster-category-badge boss"><Crown size={13} />Boss</b>}</h3><div className="encounter-stats"><span><Heart />{target.stats.maxHp} HP</span><span><Swords />{target.stats.attack} Attack</span><span><Shield />{target.stats.defense} Defense</span><span><Timer />{(target.stats.attackIntervalMs * (1 + talentBonuses.enemyAttackIntervalIncrease) / 1000).toFixed(1)}s</span><span><Coins />{adjustedMonsterGold(target.goldReward, talentBonuses.goldRewardIncrease, goldRemainder)} Gold</span><span><Sparkles />{adjustedMonsterXp(target.xpReward, talentBonuses.xpRewardIncrease, xpRemainder)} XP</span></div><div className="encounter-passives">{target.passiveIds.map((id) => <MonsterPassiveView compact key={id} ability={MONSTER_PASSIVE_ABILITIES[id]} />)}</div></div></div>;
}

function DungeonProgress({ expedition }: { expedition: import('./game/models/dungeon').ExpeditionState }) {
  const current = expedition.currentRoomIndex;
  const visibleThrough = Math.min(expedition.rooms.length - 1, current + 1);
  const dungeon = DUNGEONS.find((entry) => entry.id === expedition.dungeonId);
  const visual = getDungeonVisual(expedition.dungeonId);
  const DungeonIcon = visual.icon;
  return <section className="dungeon-progress"><header><span className="dungeon-progress-heading-icon" style={{ color: visual.accent, background: visual.background }}><DungeonIcon size={20} /></span><strong>{dungeon?.name ?? expedition.dungeonId}</strong><span>Room {current + 1} / {expedition.rooms.length}</span></header><div className="room-cards" style={{ gridTemplateColumns: `repeat(${expedition.rooms.length}, minmax(72px, 1fr))` }}>{expedition.rooms.map((room, index) => {
    const cleared = index < expedition.completedRooms;
    const isCurrent = index === current && expedition.phase !== 'decision';
    const revealed = index <= visibleThrough;
    const bossRoom = room.type === 'boss';
    const minibossRoom = room.type === 'miniboss';
    const actualRoom = revealed ? room : undefined;
    const Icon = bossRoom ? Crown : minibossRoom ? Swords : cleared ? CheckCircle : !revealed ? HelpCircle : actualRoom?.type === 'treasure' ? Gem : Swords;
    const label = cleared ? 'Cleared' : isCurrent ? 'In Progress' : minibossRoom ? 'Miniboss' : bossRoom ? 'Boss' : revealed ? 'Next' : 'Unknown';
    const encounterName = actualRoom?.type === 'treasure' ? 'Treasure' : actualRoom ? getRoomMonster(actualRoom, MONSTERS)?.name : undefined;
    const tone = cleared ? 'cleared' : isCurrent ? 'current' : minibossRoom ? 'miniboss' : bossRoom ? 'boss' : revealed ? 'next' : 'unknown';
    return <article className={`room-card room-${tone}`} key={room.index}><Icon size={20} /><strong>Room {index + 1}</strong><span>{encounterName ?? label}</span><small>{label}</small></article>;
  })}</div></section>;
}

function ActiveEffects({ attack, defense }: { attack: number; defense: number }) {
  if (attack <= 0 && defense <= 0) return null;
  return <section className="active-expedition-effects" aria-label="Active Effects"><h2>Active Effects</h2>{attack > 0 && <span className="active-effect attack-effect"><Swords size={17} /><strong>Attack Boost +{attack} ATK</strong><small>Until expedition ends</small></span>}{defense > 0 && <span className="active-effect defense-effect"><Shield size={17} /><strong>Defense Boost +{defense} DEF</strong><small>Until expedition ends</small></span>}</section>;
}

function RoomIntermission({ expedition, xpRemainder, automationArmed, automationSettings, automationNotice, automationFeedback, automationTransitionInFlight, automationPrediction, automationTransitionDueAt, canArmAutomation, onStopAutomation, onEnableAutomation, onContinue, onReturn }: { expedition: import('./game/models/dungeon').ExpeditionState; xpRemainder: number; automationArmed: boolean; automationSettings: import('./game/models/automation').AutomationSettings; automationNotice: string | null; automationFeedback: string[]; automationTransitionInFlight: boolean; automationPrediction: { roomIndex: number; prediction: CombatPrediction } | null; automationTransitionDueAt: number | null; canArmAutomation: boolean; onStopAutomation: () => void; onEnableAutomation: () => boolean; onContinue: () => void; onReturn: () => void }) {
  const gearState = useExpeditionStore();
  const [useMessage, setUseMessage] = useState<string | null>(null);
  const playerTalents = getTalentBonuses(gearState.unlockedTalents, TALENTS);
  const playerStats = calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId: gearState.equippedWeaponId, equippedArmorId: gearState.equippedArmorId }, EQUIPMENT, playerTalents, { attack: expedition.temporaryAttackBonus, defense: expedition.temporaryDefenseBonus }, gearState.equipmentUpgradeRanks);
  const previous = expedition.rooms[expedition.currentRoomIndex];
  const next = expedition.rooms[expedition.currentRoomIndex + 1];
  const previousMonster = getRoomMonster(previous, MONSTERS);
  const hpPercent = playerStats.maxHp > 0 ? expedition.currentHp / playerStats.maxHp : 0;
  const hpTone = hpPercent > .6 ? 'hp-high' : hpPercent >= .3 ? 'hp-mid' : 'hp-low';
  const nextPrediction = automationPrediction?.roomIndex === expedition.currentRoomIndex + 1 ? automationPrediction.prediction : null;
  const secondsUntilAction = automationTransitionDueAt === null ? 0 : Math.max(0, (automationTransitionDueAt - performance.now()) / 1000);
  return <section className="intermission">
    <div className="automation-run-state"><span className={`automation-mode ${automationArmed ? 'auto' : ''}`}>{automationArmed ? 'AUTO' : 'MANUAL'}</span>{automationArmed ? <><span><Clock size={16} />Next action in {secondsUntilAction.toFixed(1)}s</span><button className="automation-stop-button" onClick={onStopAutomation}><AlertCircle size={16} />Stop Automation</button><div className="automation-active-settings"><span>Auto Advance</span>{automationSettings.autoRetreatHp && <span>Retreat ≤ {automationSettings.hpRetreatThreshold}% HP</span>}{automationSettings.avoidPredictedDefeat && <span>Avoid Predicted Defeat</span>}</div></> : canArmAutomation ? <button className="automation-enable-button" onClick={onEnableAutomation}><Sparkles size={16} />Enable Automation</button> : null}</div>
    {automationNotice && <p className="automation-notice" role="status">{automationNotice}</p>}
    {automationFeedback.length > 0 && <div className="automation-feedback-list" aria-live="polite">{automationFeedback.map((message, index) => <p className="automation-feedback" key={`${message}-${index}`}><FlaskRound size={15} />{message}</p>)}</div>}
    {nextPrediction && <p className={`prediction-label prediction-${nextPrediction.status}`}>{nextPrediction.status === 'victory' ? 'Predicted Victory' : nextPrediction.status === 'defeat' ? 'Predicted Defeat' : 'Prediction Unavailable'}{nextPrediction.status === 'unavailable' ? `: ${nextPrediction.reason}` : ''}</p>}
    <div className="summary-cards"><article><Heart /><label>Health</label><strong>{expedition.currentHp} / {playerStats.maxHp}</strong><div className="summary-health"><i className={hpTone} style={{ width: `${hpPercent * 100}%` }} /></div></article><article><Coins /><label>Unsecured Gold</label><strong className="summary-gold">{expedition.temporaryGold}</strong></article><article><Sparkles /><label>XP Earned</label><strong className="summary-xp">{expedition.earnedXp}</strong></article><article><Coins /><label>Unsecured Loot Value</label><strong>{adjustedLootSale(inventoryValue(expedition.loot, LOOT_ITEMS), playerTalents.lootSaleIncrease)}</strong></article></div>
    <div className={`room-cleared ${previous.type === 'miniboss' ? 'miniboss-cleared' : ''}`}><CheckCircle /><div>{previous.type === 'miniboss' && <span className="intermission-category-badge"><Swords size={14} />Miniboss</span>}<h2>{previous.type === 'treasure' ? 'Treasure Found' : previous.type === 'miniboss' ? 'Miniboss Defeated' : 'Room Cleared!'}</h2><p>{previous.type === 'treasure' ? `Treasure Room · +${expedition.currentRoomGoldReward} Gold` : `${previousMonster?.name ?? 'Monster'} defeated · +${expedition.currentRoomGoldReward} Gold · +${expedition.currentRoomXpReward} XP`}</p><LootList title="Loot Found" items={expedition.currentRoomLoot} />{expedition.roomHealingMessages.map((message) => <p className="room-healing-message" key={message}><HeartPlus size={16} />{message}</p>)}</div></div><LootList title="Expedition Loot" items={expedition.loot} />
    {next && <section className="next-encounter"><h2>Next Encounter</h2><EncounterPreview room={next} dungeonId={expedition.dungeonId} talentBonuses={playerTalents} goldRemainder={expedition.goldRemainder} xpRemainder={xpRemainder} /></section>}
    <ActiveEffects attack={expedition.temporaryAttackBonus} defense={expedition.temporaryDefenseBonus} />
    <ExpeditionConsumableGroups owned={gearState.consumables} currentHp={expedition.currentHp} maxHp={playerStats.maxHp} attackBonus={expedition.temporaryAttackBonus} defenseBonus={expedition.temporaryDefenseBonus} potionHealing={playerTalents.potionHealing} disabled={automationTransitionInFlight || expedition.currentHp <= 0} message={useMessage} onUse={(itemId) => { const result = gearState.useConsumable(itemId); setUseMessage(result.ok ? result.kind === 'healed' ? `Restored ${result.amount} HP` : `${result.stat === 'attack' ? 'Attack' : 'Defense'} Boost active: +${result.amount}` : result.reason === 'full-health' ? 'Health is already full.' : result.reason === 'already-active' ? 'This effect is already active.' : 'You do not own this consumable.'); }} />
    <div className="decision-actions"><button onClick={onReturn}><DoorOpen />Return to Town</button><button onClick={onContinue}><Swords />Continue Expedition</button></div>
  </section>;
}

function ExpeditionConsumableGroups({ owned, currentHp, maxHp, attackBonus, defenseBonus, potionHealing, disabled, message, onUse }: { owned: import('./game/models/item').Inventory; currentHp: number; maxHp: number; attackBonus: number; defenseBonus: number; potionHealing: number; disabled: boolean; message: string | null; onUse: (itemId: string) => void }) {
  const groups = [
    { key: 'heal', title: 'Healing', tone: 'health', active: 0 },
    { key: 'attack-boost', title: 'Attack Buff', tone: 'attack', active: attackBonus },
    { key: 'defense-boost', title: 'Defense Buff', tone: 'defense', active: defenseBonus },
  ] as const;
  return <section className="expedition-consumables"><h2><FlaskRound size={19} />Consumables</h2><div className="expedition-consumable-groups">{groups.map((group) => { const entries = owned.flatMap((entry) => { const item = CONSUMABLES.find((definition) => definition.id === entry.itemId); return item && item.effect === group.key && entry.quantity > 0 ? [{ item, quantity: entry.quantity }] : []; }); if (!entries.length) return null; return <section className={`expedition-consumable-category ${group.tone}`} key={group.key}><h3>{group.title}{group.active > 0 && <span className="active-buff-badge"><CheckCircle size={13} />Active {CONSUMABLES.find((item) => item.effect !== 'heal' && item.effect === group.key && item.amount === group.active)?.name} · +{group.active}</span>}</h3><div>{entries.map(({ item, quantity }) => { const isActive = group.key === 'attack-boost' ? attackBonus > 0 : group.key === 'defense-boost' ? defenseBonus > 0 : false; const fullHealth = item.effect === 'heal' && currentHp >= maxHp; const effect = item.effect === 'heal' ? `Restore up to ${item.healing + potionHealing} HP` : item.effect === 'attack-boost' ? `+${item.amount} ATK · Until expedition ends` : `+${item.amount} DEF · Until expedition ends`; const ItemIcon = item.effect === 'heal' ? HeartPlus : item.effect === 'attack-boost' ? Swords : Shield; return <article className="expedition-consumable-card" key={item.id}><ItemIcon size={19} /><div><strong>{item.name}</strong><p>{effect}</p><small>{isActive ? group.key === 'attack-boost' ? 'Attack buff already active' : 'Defense buff already active' : fullHealth ? 'Full Health' : `Owned: ${quantity}`}</small></div><button disabled={disabled || isActive || fullHealth} onClick={() => onUse(item.id)}>{isActive ? 'Active' : <><CheckCircle size={15} />Use · {quantity}</>}</button></article>; })}</div>{group.active > 0 && <small className="buff-category-note">Only one buff of this category can be active.</small>}</section>; })}</div>{message && <p className="consumable-use-feedback">{message}</p>}</section>;
}

function LootList({ title, items }: { title: string; items: import('./game/models/item').Inventory }) {
  if (!items.length) return null;
  return <section className={`loot-list ${title === 'Expedition Loot' ? 'expedition-loot' : ''}`}><h3>{title === 'Expedition Loot' && <Backpack size={18} />}{title}</h3><div className="loot-card-row">{items.map((entry) => { const item = LOOT_ITEMS.find((loot) => loot.id === entry.itemId); return item ? <LootItemCard key={entry.itemId} item={item} quantity={entry.quantity} variant="compact" /> : null; })}</div></section>;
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







