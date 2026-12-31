import { useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowDown, ArrowLeft, BookOpen, Castle, ChartColumn, Check, CheckCircle, Clock, Coins, Compass, Crown, Lock, Package, PackageCheck, PackageOpen, Pencil, Plus, Shield, Sparkles, Swords, Timer, UserMinus, UserRound, UserPlus, Users, X, Zap } from 'lucide-react';
import { GUILD_CREATION_COST, GUILD_CREATION_DUNGEON_ID, GUILD_DUNGEONS, GUILD_PLAYER_GOLD_SHARE, GUILD_PLAYER_LOOT_SHARE, GUILD_PLAYER_XP_SHARE, GUILD_UPGRADES, RECRUITMENT_REFRESH_COST_PER_RANK, getRecruitmentSlotPrice } from '../data/guild';
import { DUNGEONS } from '../data/dungeons';
import { LOOT_ITEMS } from '../data/loot';
import type { ExplorerState, GuildState, GuildUpgradeId, GuildUpgradeRanks, RecruitmentCandidate } from '../game/models/guild';
import { canAssignExplorer, getExplorerProgression, getExplorerRank, getGuildCapacity, getOpenGuildCapacity, getMissionDurationMs, getDungeonProgression } from '../game/systems/guild/guild';
import { getDungeonVisual } from './dungeonVisuals';

const RANK_COLORS = { Recruit: '#72BD96', Trained: '#83ADDB', Veteran: '#D4B46A' } as const;
const RANK_ICONS = { Recruit: Compass, Trained: Shield, Veteran: Crown } as const;
const UPGRADE_PRESENTATION = {
  'expedition-logistics': { icon: Timer, color: '#83ADDB', background: '#203246' },
  'trade-network': { icon: Coins, color: '#D4B46A', background: '#352D1B' },
  'research-archives': { icon: BookOpen, color: '#B399ED', background: '#2D2545' },
  'loot-specialists': { icon: Package, color: '#72BD96', background: '#1B352C' },
} as const;
function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0 ? `${hours}h ${String(minutes).padStart(2, '0')}m` : `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}
function poolLootValue(loot: ExplorerState['pending']['loot']): number {
  return loot.reduce((sum, entry) => sum + (LOOT_ITEMS.find((item) => item.id === entry.itemId)?.sellPrice ?? 0) * entry.quantity, 0);
}

function ShareCard({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: number; tone: 'gold' | 'loot' | 'xp' }) {
  return <article className={`guild-share-card ${tone}`}><Icon size={22} /><strong>{Math.round(value * 100)}%</strong><span>{label}</span></article>;
}

export function GuildView({ guild, guildWriterActive, gold, completedDungeonIds, recruitmentSlotUnlockInFlight, onIncomeStatistics, onUnlockSlot, onFound, onEnsureOffers, onRecruit, onRefreshOffers, onAssign, onRecall, onRename, onDismiss, onClaim, onUpgrade, onBack }: {
  guild: GuildState; guildWriterActive: boolean; gold: number; completedDungeonIds: readonly string[]; recruitmentSlotUnlockInFlight: boolean;
  onIncomeStatistics: () => void; onUnlockSlot: () => boolean;
  onFound: () => boolean; onEnsureOffers: () => boolean; onRecruit: (candidateId: string) => boolean; onRefreshOffers: () => boolean;
  onAssign: (explorerId: string, dungeonId: string) => boolean; onRecall: (explorerId: string) => boolean;
  onRename: (explorerId: string, name: string) => boolean; onDismiss: (explorerId: string) => boolean;
  onClaim: (explorerId?: string) => boolean; onUpgrade: (upgradeId: GuildUpgradeId) => boolean; onBack: () => void;
}) {
  const [recruitmentOpen, setRecruitmentOpen] = useState(false);
  const capacity = getOpenGuildCapacity(completedDungeonIds, guild.openRecruitmentSlots);
  const unlockableCapacity = getGuildCapacity(completedDungeonIds);
  const progression = getDungeonProgression(completedDungeonIds);
  const nextUnlockDungeon = GUILD_DUNGEONS.find((dungeon) => dungeon.rank > progression.highestRank);
  const nextUnlockDungeonName = nextUnlockDungeon ? DUNGEONS.find((dungeon) => dungeon.id === nextUnlockDungeon.id)?.name : undefined;
  const totalPendingGold = guild.explorers.reduce((sum, explorer) => sum + explorer.pending.netGold, 0);
  const totalPendingXp = guild.explorers.reduce((sum, explorer) => sum + explorer.pending.xp, 0);
  const totalLoot = guild.explorers.reduce((items, explorer) => {
    for (const entry of explorer.pending.loot) {
      const current = items.find((item) => item.itemId === entry.itemId);
      if (current) current.quantity += entry.quantity;
      else items.push({ ...entry });
    }
    return items;
  }, [] as Array<{ itemId: string; quantity: number }>);
  const pendingLootValue = poolLootValue(totalLoot);
  const activeCount = guild.explorers.filter((explorer) => explorer.status === 'exploring').length;
  const full = guild.explorers.length >= capacity;
  const claimAllDisabled = !guildWriterActive || (totalPendingGold === 0 && totalPendingXp === 0 && totalLoot.length === 0);

  const nextSlot = guild.openRecruitmentSlots + 1;
  const nextSlotPrice = getRecruitmentSlotPrice(nextSlot);
  const atSlotLimit = guild.openRecruitmentSlots >= unlockableCapacity;
  const pendingLootRows = totalLoot.map((entry) => {
    const item = LOOT_ITEMS.find((definition) => definition.id === entry.itemId);
    return { ...entry, name: item?.name ?? entry.itemId, unitValue: item?.sellPrice ?? 0, totalValue: (item?.sellPrice ?? 0) * entry.quantity };
  });
  return <main className="guild-view">
    <header className="guild-page-header"><div><h2><Castle size={28} />Explorer's Guild</h2></div><button className="guild-income-button" onClick={onIncomeStatistics}><ChartColumn size={17} />Income Statistics</button></header>
    {!guildWriterActive && <p className="guild-writer-notice">Another open game tab is managing guild missions. Close it to make guild changes here.</p>}
    {!guild.founded && !completedDungeonIds.includes(GUILD_CREATION_DUNGEON_ID) ? <section className="guild-gate-card locked"><div className="guild-gate-icon"><Castle size={30} /></div><h3>Guild Locked</h3><p>Complete {DUNGEONS.find((dungeon) => dungeon.id === GUILD_CREATION_DUNGEON_ID)?.name ?? GUILD_CREATION_DUNGEON_ID} to unlock.</p><button disabled><Lock size={17} />Locked</button></section> : !guild.founded ? <section className="guild-gate-card available"><div className="guild-gate-icon"><Castle size={30} /></div><h3>Found Your Guild</h3><p>Recruit explorers and send them on missions while you continue your own adventures.</p><div className="guild-found-cost"><Coins size={19} /><strong>{GUILD_CREATION_COST} Gold</strong><span>Your balance: {gold} Gold</span></div><button className="guild-found-button" disabled={!guildWriterActive || gold < GUILD_CREATION_COST} onClick={onFound}><Check size={18} />{gold < GUILD_CREATION_COST ? 'Not Enough Gold' : 'Found Guild'}</button></section> : <>
      <section className="guild-overview-grid">
        <article className="guild-overview-card capacity"><div><Users size={24} /><span>Recruitment Capacity</span></div><strong>{guild.explorers.length} / {guild.openRecruitmentSlots}</strong><div className="guild-capacity-track"><i style={{ width: `${guild.openRecruitmentSlots > 0 ? Math.min(100, guild.explorers.length / guild.openRecruitmentSlots * 100) : 0}%` }} /></div><small>{unlockableCapacity} maximum slots unlockable</small></article>
        <article className="guild-overview-card active"><div><Compass size={24} /><span>Active Explorers</span></div><strong>{activeCount}</strong><small>{guild.explorers.length - activeCount} available</small></article>
        <article className="guild-overview-card pending"><div><Package size={24} /><span>Pending Rewards</span></div><strong className="pending-gold-value">{totalPendingGold} Gold</strong><small><Sparkles size={14} />{totalPendingXp} Player XP <span>·</span> Loot Value {pendingLootValue}</small></article>
      </section>
      <section className="guild-recruitment-panel">
        <h3>Recruitment</h3><div className="guild-recruitment-actions">
          <article className="guild-slot-unlock"><div className="recruitment-action-icon"><Plus size={20} /></div><div className="recruitment-action-copy"><h4>Unlock Next Slot</h4>{atSlotLimit ? <><strong>Maximum Slots Unlocked</strong><small>{nextUnlockDungeonName ? `Complete ${nextUnlockDungeonName} to raise the maximum capacity.` : 'No further dungeons are available in this version.'}</small></> : <><strong>Slot {nextSlot} of {unlockableCapacity} · {nextSlotPrice} Gold</strong><small>{guild.openRecruitmentSlots} recruitment positions are currently open.</small></>}</div>{!atSlotLimit && <button className="guild-unlock-slot-button" disabled={!guildWriterActive || gold < nextSlotPrice || recruitmentSlotUnlockInFlight} onClick={onUnlockSlot}><Plus size={18} />{gold < nextSlotPrice ? 'Not Enough Gold' : recruitmentSlotUnlockInFlight ? 'Unlocking...' : 'Unlock Next Slot'}</button>}</article>
          <article className="guild-recruit-action"><div className="recruitment-action-icon"><UserPlus size={20} /></div><div className="recruitment-action-copy"><h4>Recruit Explorer</h4><strong>{Math.max(0, capacity - guild.explorers.length)} places available</strong><small>Candidate recruitment has a separate Gold cost.</small></div><button className="guild-open-recruitment-button" disabled={!guildWriterActive || full} title={full ? 'Unlock another slot or dismiss an explorer first.' : undefined} onClick={() => { if (onEnsureOffers()) setRecruitmentOpen(true); }}><UserPlus size={18} />Recruit Explorer</button></article>
        </div>
      </section>
      <section className="guild-roster-section"><header className="guild-roster-heading"><div><h3>Your Explorers</h3><p>{guild.explorers.length} recruited · {capacity} open slots · Dungeon rank {progression.highestRank}</p></div></header>
        {full && <p className="guild-capacity-notice">All open recruitment slots are occupied. Unlock another slot or dismiss an explorer to recruit.</p>}
        {guild.explorers.length === 0 ? <p className="guild-empty"><Users size={24} />You have no recruited explorers yet. Recruit your first explorer to begin.</p> : <div className="guild-explorer-grid">{guild.explorers.map((explorer) => <ExplorerCard key={explorer.id} explorer={explorer} upgrades={guild.upgrades} completedDungeonIds={completedDungeonIds} guildWriterActive={guildWriterActive} onAssign={onAssign} onRecall={onRecall} onRename={onRename} onDismiss={onDismiss} onClaim={onClaim} />)}</div>}
      </section>
      <section className="guild-pending-rewards"><header><div><h3><Package size={20} />Pending Rewards</h3><p>Only rewards available to claim are shown.</p></div></header><div className="guild-pending-total-grid"><article><Coins size={24} /><strong>{totalPendingGold}</strong><span>Gold</span></article><article><Sparkles size={24} /><strong>{totalPendingXp}</strong><span>Player XP</span></article><article><Package size={24} /><strong>{pendingLootValue}</strong><span>Loot Value</span></article></div>
        {pendingLootRows.length > 0 ? <div className="guild-pending-reward-list">{pendingLootRows.map((entry) => <article className="guild-pending-reward-row" key={entry.itemId}><span className="guild-pending-reward-icon"><Package size={20} /></span><strong>{entry.name}</strong><span className="guild-quantity-badge">×{entry.quantity}</span><small>{entry.unitValue} Gold each</small><b>{entry.totalValue} Gold</b></article>)}</div> : <div className="guild-no-pending"><PackageOpen size={23} /><span>No rewards available yet.</span></div>}
        <button className="guild-claim-all-button" disabled={claimAllDisabled} onClick={() => onClaim()}>{claimAllDisabled ? <PackageOpen size={18} /> : <PackageCheck size={18} />}Claim All Rewards</button>
      </section>
      <section className="guild-upgrades-section"><header><h3><Sparkles size={20} />Guild Upgrades</h3><p>Collective mission bonuses</p></header><div className="guild-upgrade-grid">{GUILD_UPGRADES.map((upgrade) => <GuildUpgradeCard key={upgrade.id} upgradeId={upgrade.id} ranks={guild.upgrades} gold={gold} guildWriterActive={guildWriterActive} onUpgrade={onUpgrade} />)}</div></section>
      <section className="guild-player-share"><header><h3>Player Reward Share</h3><p>Player shares are calculated from each mission's results.</p></header><div className="guild-share-grid"><ShareCard icon={Coins} label="Gold" value={GUILD_PLAYER_GOLD_SHARE} tone="gold" /><ShareCard icon={Package} label="Loot" value={GUILD_PLAYER_LOOT_SHARE} tone="loot" /><ShareCard icon={Sparkles} label="Player XP" value={GUILD_PLAYER_XP_SHARE} tone="xp" /></div><small><Clock size={14} />Offline progression is capped at 24 hours.</small></section>
    </>}
    {recruitmentOpen && guild.recruitmentSelection && <RecruitmentModal selection={guild.recruitmentSelection} gold={gold} capacity={capacity} occupied={guild.explorers.length} guildWriterActive={guildWriterActive} onRecruit={(candidateId) => { if (onRecruit(candidateId)) setRecruitmentOpen(false); }} onRefresh={onRefreshOffers} onCancel={() => setRecruitmentOpen(false)} />}
    <button className="secondary-button guild-return-bottom" onClick={onBack}><ArrowLeft size={17} />Back to Town</button>
  </main>;
}

function RecruitmentModal({ selection, gold, capacity, occupied, guildWriterActive, onRecruit, onRefresh, onCancel }: {
  selection: NonNullable<GuildState['recruitmentSelection']>; gold: number; capacity: number; occupied: number; guildWriterActive: boolean;
  onRecruit: (candidateId: string) => void; onRefresh: () => boolean; onCancel: () => void;
}) {
  const full = occupied >= capacity;
  const refreshCost = RECRUITMENT_REFRESH_COST_PER_RANK * selection.dungeonRank;
  return <div className="guild-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
    <section className="guild-recruitment-modal" role="dialog" aria-modal="true" aria-labelledby="guild-recruitment-title">
      <header><div><span>RECRUITMENT OFFICE</span><h2 id="guild-recruitment-title"><Users size={23} />Recruit Explorer</h2></div><button className="guild-modal-close" aria-label="Cancel recruitment" onClick={onCancel}><X size={20} /></button></header>
      <div className="guild-modal-meta"><span><Users size={17} />{occupied} / {capacity} slots occupied</span><span><Coins size={17} />{gold} Gold available</span><span>Offers: Dungeon Rank {selection.dungeonRank}</span></div>
      {full && <p className="guild-capacity-notice">Guild capacity reached. Dismiss an explorer to recruit again.</p>}
      <div className="guild-candidate-grid">{selection.candidates.map((candidate) => <CandidateCard key={candidate.id} candidate={candidate} gold={gold} canRecruit={guildWriterActive && !full} onRecruit={onRecruit} />)}</div>
      <footer><button className="guild-refresh-button" disabled={!guildWriterActive || full || gold < refreshCost} title={full ? 'Guild capacity reached.' : gold < refreshCost ? 'Not enough Gold.' : undefined} onClick={onRefresh}><Sparkles size={17} />Refresh · {refreshCost} Gold</button><button className="guild-cancel-button" onClick={onCancel}>Cancel</button></footer>
    </section>
  </div>;
}

function CandidateCard({ candidate, gold, canRecruit, onRecruit }: { candidate: RecruitmentCandidate; gold: number; canRecruit: boolean; onRecruit: (candidateId: string) => void }) {
  const rank = getExplorerRank(candidate.explorationPower);
  const RankIcon = RANK_ICONS[rank];
  const canAfford = gold >= candidate.recruitmentCost;
  const disabledReason = !canRecruit ? 'Guild capacity reached' : !canAfford ? 'Not enough Gold' : undefined;
  return <article className={`guild-candidate-card rank-${rank.toLowerCase()}`} style={{ '--rank-color': RANK_COLORS[rank] } as CSSProperties}>
    <div className="guild-candidate-portrait"><UserRound size={46} strokeWidth={1.5} /><RankIcon className="guild-candidate-rank-icon" size={19} /></div>
    <span className="guild-candidate-rank">{rank} · Level 1</span><h3>{candidate.name}</h3>
    <div className="guild-candidate-stats"><span><Swords size={19} /><strong>{candidate.explorationPower}</strong><small>Power</small></span><span><Timer size={19} /><strong>×{candidate.speed.toFixed(2)}</strong><small>Speed</small></span></div>
    <p className="guild-candidate-cost"><Coins size={17} />{candidate.recruitmentCost} Gold</p>
    <button disabled={!canRecruit || !canAfford} title={disabledReason} onClick={() => onRecruit(candidate.id)}><Users size={17} />{!canRecruit ? 'Capacity Reached' : !canAfford ? 'Not Enough Gold' : 'Recruit'}</button>
  </article>;
}

function GuildUpgradeCard({ upgradeId, ranks, gold, guildWriterActive, onUpgrade }: { upgradeId: GuildUpgradeId; ranks: GuildUpgradeRanks; gold: number; guildWriterActive: boolean; onUpgrade: (upgradeId: GuildUpgradeId) => boolean }) {
  const definition = GUILD_UPGRADES.find((upgrade) => upgrade.id === upgradeId);
  if (!definition) return null;
  const presentation = UPGRADE_PRESENTATION[upgradeId];
  const Icon = presentation.icon;
  const rank = ranks[upgradeId];
  const price = definition.prices[rank];
  const maxed = price === undefined;
  const canAfford = !maxed && gold >= price;
  return <article className="guild-upgrade-card" style={{ '--upgrade-color': presentation.color, '--upgrade-background': presentation.background } as CSSProperties}>
    <div className="guild-upgrade-icon"><Icon size={34} strokeWidth={1.7} /></div>
    <div className="guild-upgrade-copy"><h3>{definition.name}</h3><p>{definition.description}</p></div>
    <div className="guild-upgrade-rank"><strong>Rank {rank} / 5</strong><div aria-label={`${rank} of 5 ranks`} className="guild-upgrade-segments">{Array.from({ length: 5 }, (_, index) => <i className={index < rank ? 'filled' : ''} key={index} />)}</div></div>
    <div className="guild-upgrade-bonuses"><span>Current bonus<strong>+{rank * 10}%</strong></span>{!maxed && <span>Next rank<strong>+{(rank + 1) * 10}%</strong></span>}</div>
    {maxed ? <div className="guild-upgrade-button maxed">Max Rank</div> : <button className="guild-upgrade-button" disabled={!guildWriterActive || !canAfford} title={!guildWriterActive ? 'Another tab is managing guild missions.' : !canAfford ? `Need ${price} Gold.` : undefined} onClick={() => onUpgrade(upgradeId)}>{canAfford ? `Upgrade · ${price} Gold` : 'Not Enough Gold'}{!canAfford && <small>{price} Gold</small>}</button>}
  </article>;
}

function ExplorerCard({ explorer, upgrades, completedDungeonIds, guildWriterActive, onAssign, onRecall, onRename, onDismiss, onClaim }: {
  explorer: ExplorerState; upgrades: GuildUpgradeRanks; completedDungeonIds: readonly string[]; guildWriterActive: boolean;
  onAssign: (explorerId: string, dungeonId: string) => boolean; onRecall: (explorerId: string) => boolean;
  onRename: (explorerId: string, name: string) => boolean; onDismiss: (explorerId: string) => boolean; onClaim: (explorerId?: string) => boolean;
}) {
  const [selectedDungeonId, setSelectedDungeonId] = useState(explorer.dungeonId ?? '');
  const [missionPickerOpen, setMissionPickerOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameValue, setRenameValue] = useState(explorer.name);
  const [renameError, setRenameError] = useState('');
  const rank = explorer.rank;
  const explorerProgression = getExplorerProgression(explorer, upgrades);
  const assignedDungeon = GUILD_DUNGEONS.find((dungeon) => dungeon.id === explorer.dungeonId);
  const assignedDungeonVisual = assignedDungeon ? getDungeonVisual(assignedDungeon.id) : undefined;
  const AssignedDungeonIcon = assignedDungeonVisual?.icon;
  const selectedDungeon = GUILD_DUNGEONS.find((dungeon) => dungeon.id === selectedDungeonId);
  const selectedDungeonName = selectedDungeon ? DUNGEONS.find((dungeon) => dungeon.id === selectedDungeon.id)?.name ?? selectedDungeon.id : undefined;
  const selectedDungeonVisual = selectedDungeon ? getDungeonVisual(selectedDungeon.id) : undefined;
  const SelectedDungeonIcon = selectedDungeonVisual?.icon;
  const duration = assignedDungeon ? getMissionDurationMs({ speed: explorerProgression.effectiveSpeed }, assignedDungeon) : 0;
  const remaining = Math.max(0, duration - explorer.missionElapsedMs);
  const progress = duration > 0 ? Math.min(1, explorer.missionElapsedMs / duration) : 0;
  const hasPending = explorer.pending.netGold > 0 || explorer.pending.xp > 0 || explorer.pending.loot.length > 0;
  const canChange = selectedDungeonId !== '' && selectedDungeonId !== explorer.dungeonId;
  const submitRename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (onRename(explorer.id, renameValue)) { setRenameOpen(false); setRenameError(''); }
    else setRenameError('Enter a name from 1 to 30 characters without control characters.');
  };
  return <article className={`guild-explorer-card rank-${rank.toLowerCase()}`} style={{ '--rank-color': RANK_COLORS[rank] } as CSSProperties}>
    <header className="guild-explorer-heading"><div className="guild-rank-icon"><UserRound size={32} /></div><div><h3>{explorer.name}</h3><span>Level {explorerProgression.level} · {rank} · Power {explorer.explorationPower}</span></div><b className={`guild-explorer-status ${explorer.status}`}>{explorer.status === 'exploring' ? 'Exploring' : 'Idle'}</b></header>
    <section className="guild-explorer-progression" aria-label={`${explorer.name} progression`}>
      <div className="guild-progression-stats"><span><Swords size={14} />Power <strong>{explorerProgression.effectivePower}</strong>{explorerProgression.powerBonus > 0 && <small>(Base {explorer.explorationPower} +{explorerProgression.powerBonus})</small>}</span><span><Zap size={14} />Speed <strong>×{explorerProgression.effectiveSpeed.toFixed(2)}</strong><small>Base ×{explorer.speed.toFixed(2)} · Level +{explorerProgression.speedBonusPercent}% · Guild +{explorerProgression.guildSpeedBonusPercent}%</small></span><span><Sparkles size={14} />Level Reward <strong>+{explorerProgression.rewardsBonusPercent}%</strong></span></div>
      <div className="guild-effective-rewards"><span><Coins size={13} />Gold <strong>+{explorerProgression.goldBonusPercent}%</strong><small>Level +{explorerProgression.rewardsBonusPercent}% · Guild +{upgrades['trade-network'] * 10}%</small></span><span><Sparkles size={13} />Player XP <strong>+{explorerProgression.playerXpBonusPercent}%</strong><small>Level +{explorerProgression.rewardsBonusPercent}% · Guild +{upgrades['research-archives'] * 10}%</small></span><span><Package size={13} />Loot <strong>+{explorerProgression.lootBonusPercent}%</strong><small>Level +{explorerProgression.rewardsBonusPercent}% · Guild +{upgrades['loot-specialists'] * 10}%</small></span></div>
      <div className="guild-explorer-xp-heading"><span><Sparkles size={14} />Explorer XP</span><strong>{explorerProgression.maxLevel ? `${explorerProgression.explorerXp} / ${explorerProgression.explorerXp} XP` : `${explorerProgression.xpIntoLevel} / ${explorerProgression.xpToNextLevel} XP`}</strong></div>
      <div className="guild-explorer-xp-track" role="progressbar" aria-label="Explorer XP progress" aria-valuemin={0} aria-valuemax={explorerProgression.xpToNextLevel || 1} aria-valuenow={explorerProgression.maxLevel ? 1 : explorerProgression.xpIntoLevel}><i style={{ width: `${explorerProgression.maxLevel ? 100 : explorerProgression.xpIntoLevel / explorerProgression.xpToNextLevel * 100}%` }} /></div>
      <div className="guild-explorer-xp-footer"><span>Total {explorerProgression.explorerXp} XP</span>{explorerProgression.maxLevel ? <strong>Max Level</strong> : <span>{explorerProgression.xpToNextLevel - explorerProgression.xpIntoLevel} XP to Level {explorerProgression.level + 1}</span>}{explorer.lastLevelUpMissionCycle === explorer.missionCycle && <strong className="guild-level-gained">LEVEL UP!</strong>}</div>
    </section>
    {explorer.status === 'exploring' && assignedDungeon && assignedDungeonVisual && AssignedDungeonIcon ? <div className="guild-mission-progress"><div><span className="guild-mission-icon" style={{ color: assignedDungeonVisual.accent, background: assignedDungeonVisual.background }}><AssignedDungeonIcon size={18} /></span><strong>{DUNGEONS.find((dungeon) => dungeon.id === assignedDungeon.id)?.name}</strong><span>{formatDuration(remaining)} remaining</span></div><div className="guild-progress-track"><i style={{ width: `${progress * 100}%` }} /></div><small>Mission {explorer.missionCycle + 1} · {Math.round(progress * 100)}% complete</small></div> : <p className="guild-idle-label">No active mission. Assign a completed dungeon to begin exploring.</p>}
    <div className="guild-pending"><div><span>Player Gold Share</span><strong>{explorer.pending.netGold}</strong></div><div><span>Player XP</span><strong>{explorer.pending.xp}</strong></div><div><span>Completed Missions</span><strong>{explorer.pending.completedMissions}</strong></div><div><span>Loot Value</span><strong>{poolLootValue(explorer.pending.loot)}</strong></div></div>
    {explorer.pending.loot.length > 0 && <div className="guild-pending-loot">{explorer.pending.loot.map((entry) => <span key={entry.itemId}>{LOOT_ITEMS.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×{entry.quantity}</span>)}</div>}
    <footer className="guild-explorer-footer">
    <div className="guild-assignment"><label>Assign Dungeon</label><div className="guild-mission-picker"><button type="button" className="guild-mission-picker-trigger" aria-expanded={missionPickerOpen} onClick={() => setMissionPickerOpen(!missionPickerOpen)}>{SelectedDungeonIcon && selectedDungeonVisual ? <span style={{ color: selectedDungeonVisual.accent, background: selectedDungeonVisual.background }}><SelectedDungeonIcon size={18} /></span> : <Compass size={18} />}<strong>{selectedDungeonName ?? 'Choose a dungeon'}</strong><ArrowDown size={16} /></button>{missionPickerOpen && <div className="guild-mission-picker-menu" role="listbox" aria-label="Available guild missions">{GUILD_DUNGEONS.map((dungeon) => {
      const name = DUNGEONS.find((entry) => entry.id === dungeon.id)?.name ?? dungeon.id;
      const visual = getDungeonVisual(dungeon.id);
      const DungeonIcon = visual.icon;
      const eligibility = canAssignExplorer({ explorationPower: explorerProgression.effectivePower }, dungeon.id, completedDungeonIds);
      const reason = eligibility.ok ? 'Available' : eligibility.reason === 'complete-dungeon-first' ? 'Dungeon not completed' : 'Insufficient Exploration Power';
      const durationLabel = formatDuration(getMissionDurationMs({ speed: explorerProgression.effectiveSpeed }, dungeon));
      return <button type="button" role="option" aria-selected={selectedDungeonId === dungeon.id} disabled={!eligibility.ok} key={dungeon.id} onClick={() => { setSelectedDungeonId(dungeon.id); setMissionPickerOpen(false); }}><span style={{ color: visual.accent, background: visual.background }}><DungeonIcon size={18} /></span><span><strong>{name}</strong><small>Rank {dungeon.rank} · {durationLabel} · {reason}</small></span></button>;
    })}</div>}</div><button disabled={!guildWriterActive || !canChange || !canAssignExplorer({ explorationPower: explorerProgression.effectivePower }, selectedDungeonId, completedDungeonIds).ok} onClick={() => {
      const changing = explorer.status === 'exploring';
      if (changing && !window.confirm('Change Dungeon? The unfinished mission will be stopped with no partial reward. Accumulated rewards will be kept.')) return;
      if (onAssign(explorer.id, selectedDungeonId)) setSelectedDungeonId(selectedDungeonId);
    }}>{explorer.status === 'exploring' ? 'Change Dungeon' : 'Assign Dungeon'}</button>{explorer.status === 'exploring' && <button className="guild-recall-button" disabled={!guildWriterActive} onClick={() => { if (window.confirm('Recall this explorer? The unfinished mission will end without partial rewards. Accumulated rewards will be kept.')) onRecall(explorer.id); }}>Recall</button>}</div>
    <p className="guild-assignment-note">Changing or recalling stops the unfinished mission. Pending rewards are kept.</p>
    <div className="guild-explorer-actions"><button disabled={!guildWriterActive} onClick={() => { setRenameValue(explorer.name); setRenameError(''); setRenameOpen(true); }}><Pencil size={15} />Rename</button><button className="guild-claim-button" disabled={!guildWriterActive || !hasPending} onClick={() => onClaim(explorer.id)}><CheckCircle size={16} />Claim Rewards</button><button className="guild-dismiss-button" disabled={!guildWriterActive} onClick={() => { if (window.confirm(`Dismiss ${explorer.name}? Completed rewards will be claimed. Current expedition progress and this explorer will be permanently lost. Recruitment cost will not be refunded.`)) onDismiss(explorer.id); }}><UserMinus size={16} />Dismiss</button></div>
    </footer>
    {renameOpen && <div className="guild-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setRenameOpen(false); }}><form className="guild-rename-modal" role="dialog" aria-modal="true" aria-labelledby={`rename-title-${explorer.id}`} onSubmit={submitRename}><h3 id={`rename-title-${explorer.id}`}>Rename Explorer</h3><label htmlFor={`rename-input-${explorer.id}`}>Displayed name</label><input id={`rename-input-${explorer.id}`} autoFocus maxLength={30} value={renameValue} onChange={(event) => setRenameValue(event.target.value)} />{renameError && <p role="alert">{renameError}</p>}<footer><button type="button" className="guild-cancel-button" onClick={() => setRenameOpen(false)}>Cancel</button><button type="submit"><Check size={16} />Save Name</button></footer></form></div>}
  </article>;
}
