import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { ArrowDownUp, CheckCircle, ChevronDown, Coins, Compass, Package, Pencil, Search, Sparkles, Swords, Timer, TrendingUp, UserMinus, UserRound, Users, X } from 'lucide-react';
import { GUILD_DUNGEONS } from '../../../data/guild';
import { DUNGEONS } from '../../../data/dungeons';
import { LOOT_ITEMS } from '../../../data/loot';
import type { ExplorerState } from '../../../game/models/guild';
import { canAssignExplorer, getExpectedGuildHourlyIncome, getExplorerProgression, getMissionDurationMs } from '../../../game/systems/guild/guild';
import { getDungeonVisual } from '../../dungeonVisuals';
import { formatCompactNumber, formatExactNumber } from '../../../utils/formatNumber';
import { Button, ConfirmDialog, EmptyState, Modal, ProgressBar, Select, Tooltip } from '../../ui';
import { formatGuildDuration, getExplorerMission, getPendingLootValue, RANK_COLORS } from '../guildPresentation';
import type { GuildViewProps } from '../types';
import { getGuildPortraitId } from '../../../data/artAssets';
import { ArtImage } from '../../ui/ArtImage';
import { adjustedLootSale } from '../../../game/formulas/stats';
import { getTalentBonuses } from '../../../game/systems/progression/progression';
import { TALENTS } from '../../../data/talents';
import { useExpeditionStore } from '../../../stores/expeditionStore';
import { CompactValue } from '../../ui';

type ExplorerFilter = 'all' | 'exploring' | 'idle';
type ExplorerSort = 'name' | 'level' | 'power' | 'speed' | 'remaining' | 'gold' | 'gold-rate' | 'xp-rate' | 'loot-rate' | 'total-rate';
type ConfirmAction = { title: string; message: string; label: string; danger?: boolean; run: () => void } | null;

export function GuildExplorersTab(props: GuildViewProps & { onOpenRecruitment: () => void }) {
  const uiPreferences = useExpeditionStore((state) => state.uiPreferences.guild);
  const updateUiPreferences = useExpeditionStore((state) => state.updateUiPreferences);
  const unlockedTalents = useExpeditionStore((state) => state.unlockedTalents);
  const lootSaleIncrease = getTalentBonuses(unlockedTalents, TALENTS).lootSaleIncrease;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ExplorerFilter>(uiPreferences.filter as ExplorerFilter);
  const [sort, setSort] = useState<ExplorerSort>(uiPreferences.sort as ExplorerSort);
  const [descending, setDescending] = useState(uiPreferences.descending);
  const incomes = new Map(props.guild.explorers.map((explorer) => [explorer.id, explorer.status === 'exploring' ? getExpectedGuildHourlyIncome(explorer, props.guild.upgrades) : null]));
  const globalIncome = props.guild.explorers.reduce((total, explorer) => { const income = incomes.get(explorer.id); if (!income) return total; const loot = adjustedLootSale(income.lootValue, lootSaleIncrease); return { gold: total.gold + income.gold, xp: total.xp + income.playerXp, loot: total.loot + loot, sale: total.sale + income.gold + loot }; }, { gold: 0, xp: 0, loot: 0, sale: 0 });
  const [selectedId, setSelectedId] = useState(props.guild.explorers[0]?.id ?? '');
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const [confirm, setConfirm] = useState<ConfirmAction>(null);
  const visible = useMemo(() => {
    const list = props.guild.explorers.filter((explorer) => (filter === 'all' || explorer.status === filter) && explorer.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
    const compare = (left: ExplorerState, right: ExplorerState) => {
      const leftProgress = getExplorerProgression(left, props.guild.upgrades);
      const rightProgress = getExplorerProgression(right, props.guild.upgrades);
      if (sort === 'name') return left.name.localeCompare(right.name) || left.id.localeCompare(right.id);
      if (sort === 'level') return leftProgress.level - rightProgress.level || left.name.localeCompare(right.name);
      if (sort === 'power') return leftProgress.effectivePower - rightProgress.effectivePower || left.name.localeCompare(right.name);
      if (sort === 'speed') return leftProgress.effectiveSpeed - rightProgress.effectiveSpeed || left.name.localeCompare(right.name);
      if (sort === 'gold') return left.pending.netGold - right.pending.netGold || left.name.localeCompare(right.name);
      if (sort.endsWith('-rate')) { const rate = (explorer: ExplorerState) => { const income = incomes.get(explorer.id); if (!income) return 0; const loot = adjustedLootSale(income.lootValue, lootSaleIncrease); return sort === 'gold-rate' ? income.gold : sort === 'xp-rate' ? income.playerXp : sort === 'loot-rate' ? loot : income.gold + loot; }; return rate(left) - rate(right) || left.name.localeCompare(right.name) || left.id.localeCompare(right.id); }
      const leftRemaining = getExplorerMission(left, props.guild.upgrades).remaining;
      const rightRemaining = getExplorerMission(right, props.guild.upgrades).remaining;
      return leftRemaining - rightRemaining || left.name.localeCompare(right.name);
    };
    const direction = descending ? -1 : 1;
    return list.sort((left, right) => direction * compare(left, right));
  }, [props.guild.explorers, props.guild.upgrades, filter, query, sort, descending, lootSaleIncrease]);
  useEffect(() => {
    if (selectedId && visible.some((explorer) => explorer.id === selectedId)) return;
    if (mobileDetailsOpen) setMobileDetailsOpen(false);
    setSelectedId(visible[0]?.id ?? '');
  }, [visible, selectedId, mobileDetailsOpen]);
  const selected = visible.find((explorer) => explorer.id === selectedId) ?? null;

  return <div className="guild-v165-explorers-layout">
    <section className="guild-v165-explorer-roster"><header className="guild-v165-roster-heading"><div><h2>Your Explorers</h2><p>{props.guild.explorers.length} recruited · {props.guild.explorers.filter((explorer) => explorer.status === 'exploring').length} currently exploring</p></div><span className="guild-v165-roster-count"><Users size={15} />{props.guild.explorers.length}</span></header>
      <section className="guild-estimated-income"><header><div><h3>Estimated Guild Income</h3><small>Based on currently active explorers; loot uses estimated sale value.</small></div></header><div><span><Coins size={15} />Gold / h<b>{formatCompactNumber(globalIncome.gold)}</b></span><span><Sparkles size={15} />Player XP / h<b>{formatCompactNumber(globalIncome.xp)}</b></span><span><Package size={15} />Loot Value / h<b>{formatCompactNumber(globalIncome.loot)}</b></span><span className="income-total"><TrendingUp size={15} />Estimated Total Sale Income / h<b>{formatCompactNumber(globalIncome.sale)}</b></span></div></section>
      <div className="guild-v165-explorer-controls"><label className="guild-v165-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search explorers" aria-label="Search explorers" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={14} /></button>}</label><Select compact className="guild-v165-filter-select" aria-label="Filter explorers" value={filter} onChange={(event) => { const value = event.target.value as ExplorerFilter; setFilter(value); updateUiPreferences((current) => ({ ...current, guild: { ...current.guild, filter: value } })); }}><option value="all">All explorers</option><option value="exploring">Exploring</option><option value="idle">Idle</option></Select><Select compact className="guild-v165-sort-select" leadingIcon={ArrowDownUp} aria-label="Sort explorers" value={sort} onChange={(event) => { const value = event.target.value as ExplorerSort; setSort(value); updateUiPreferences((current) => ({ ...current, guild: { ...current.guild, sort: value } })); }}><option value="name">Name</option><option value="level">Level</option><option value="power">Power</option><option value="speed">Speed</option><option value="remaining">Remaining Mission Time</option><option value="gold">Pending Gold</option><option value="gold-rate">Gold / h</option><option value="xp-rate">Player XP / h</option><option value="loot-rate">Loot Value / h</option><option value="total-rate">Total Income / h</option></Select><button type="button" className="guild-sort-direction" aria-label={descending ? 'Sort ascending' : 'Sort descending'} onClick={() => { const next = !descending; setDescending(next); updateUiPreferences((current) => ({ ...current, guild: { ...current.guild, descending: next } })); }}><ArrowDownUp size={15} />{descending ? 'Descending' : 'Ascending'}</button></div>
      {props.guild.explorers.length === 0 ? <EmptyState icon={Users} title="No explorers recruited" description="Open Recruitment to hire your first explorer." action={<Button onClick={props.onOpenRecruitment}>View Recruitment</Button>} /> : visible.length === 0 ? <EmptyState icon={Search} title="No matching explorers" description="Try another name or filter." /> : <div className="guild-v165-explorer-list">{visible.map((explorer) => <ExplorerListItem key={explorer.id} explorer={explorer} upgrades={props.guild.upgrades} income={incomes.get(explorer.id) ?? null} sort={sort} saleBonus={lootSaleIncrease} selected={selectedId === explorer.id} onSelect={() => { setSelectedId(explorer.id); if (isMobile) setMobileDetailsOpen(true); }} />)}</div>}
    </section>
    {selected && !isMobile && <ExplorerDetails key={selected.id} explorer={selected} {...props} onRequestConfirm={setConfirm} />}
    {selected && isMobile && mobileDetailsOpen && <Modal open title="Explorer Details" className="guild-v174-explorer-sheet" onClose={() => setMobileDetailsOpen(false)}><ExplorerDetails key={selected.id} explorer={selected} {...props} onRequestConfirm={setConfirm} /></Modal>}
    {confirm && <ConfirmDialog open title={confirm.title} message={confirm.message} confirmLabel={confirm.label} danger={confirm.danger} onCancel={() => setConfirm(null)} onConfirm={() => { confirm.run(); setConfirm(null); }} />}
  </div>;
}

function ExplorerListItem({ explorer, upgrades, income, sort, saleBonus, selected, onSelect }: { explorer: ExplorerState; upgrades: GuildViewProps['guild']['upgrades']; income: ReturnType<typeof getExpectedGuildHourlyIncome>; sort: ExplorerSort; saleBonus: number; selected: boolean; onSelect: () => void }) {
  const progression = getExplorerProgression(explorer, upgrades);
  const mission = getExplorerMission(explorer, upgrades);
  const hasPending = explorer.pending.netGold > 0 || explorer.pending.xp > 0 || explorer.pending.loot.length > 0;
  return <button type="button" className={`guild-v165-explorer-row${selected ? ' selected' : ''}`} onClick={onSelect} aria-pressed={selected} style={{ '--rank-color': RANK_COLORS[explorer.rank] } as CSSProperties}>
    <span className="guild-v165-row-portrait"><ArtImage category="portraits" assetId={getGuildPortraitId(explorer.id)} icon={UserRound} alt={`${explorer.name} portrait`} iconSize={25} /></span><span className="guild-v165-row-main"><span className="guild-v165-row-identity"><strong>{explorer.name}</strong><small>Level {progression.level} · {explorer.rank}</small></span><span className={`guild-v165-status ${explorer.status}`}>{explorer.status === 'exploring' ? 'Exploring' : 'Idle'}</span>
      {explorer.status === 'exploring' && mission.definition ? <><span className="guild-v165-row-mission">{mission.definition.name}<small>{formatGuildDuration(mission.remaining)} left</small></span><span className="guild-v165-row-progress"><i style={{ width: `${mission.progress * 100}%` }} /></span></> : <span className="guild-v165-row-mission idle">No active expedition</span>}
      <span className="guild-v165-row-rewards">{sort.endsWith('-rate') ? income ? `Estimated ${sort === 'gold-rate' ? 'Gold' : sort === 'xp-rate' ? 'Player XP' : sort === 'loot-rate' ? 'Loot Value' : 'Total Income'} / h: ${formatCompactNumber(sort === 'gold-rate' ? income.gold : sort === 'xp-rate' ? income.playerXp : sort === 'loot-rate' ? adjustedLootSale(income.lootValue, saleBonus) : income.gold + adjustedLootSale(income.lootValue, saleBonus))}` : 'Estimated income / h: 0' : hasPending ? <>Pending: <CompactValue value={explorer.pending.netGold} unit="Gold" /> · <CompactValue value={explorer.pending.xp} unit="Player XP" />{explorer.pending.loot.length > 0 && ` · ${explorer.pending.loot.reduce((sum, item) => sum + item.quantity, 0)} loot`}</> : 'No pending rewards'}</span>
    </span>
  </button>;
}

function ExplorerDetails({ explorer, guild, completedDungeonIds, guildWriterActive, onAssign, onRecall, onRename, onDismiss, onClaim, onRequestConfirm }: GuildViewProps & { explorer: ExplorerState; onRequestConfirm: (action: ConfirmAction) => void }) {
  const unlockedTalents = useExpeditionStore((state) => state.unlockedTalents);
  const lootSaleIncrease = getTalentBonuses(unlockedTalents, TALENTS).lootSaleIncrease;
  const progression = getExplorerProgression(explorer, guild.upgrades);
  const mission = getExplorerMission(explorer, guild.upgrades);
  // missionElapsedMs changes on the guild clock but is intentionally irrelevant to hourly averages.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const hourlyIncome = useMemo(() => getExpectedGuildHourlyIncome(explorer, guild.upgrades), [explorer.id, explorer.status, explorer.dungeonId, explorer.explorationPower, explorer.speed, explorer.explorerXp, guild.upgrades]);
  const [dungeonId, setDungeonId] = useState(explorer.dungeonId ?? '');
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameValue, setRenameValue] = useState(explorer.name);
  const [renameError, setRenameError] = useState('');
  const hasPending = explorer.pending.netGold > 0 || explorer.pending.xp > 0 || explorer.pending.loot.length > 0;
  const canChange = dungeonId !== '' && dungeonId !== explorer.dungeonId;
  const selectedDungeon = GUILD_DUNGEONS.find((dungeon) => dungeon.id === dungeonId);
  const selectedEligibility = selectedDungeon ? canAssignExplorer({ explorationPower: progression.effectivePower }, dungeonId, completedDungeonIds) : null;
  const submitRename = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (onRename(explorer.id, renameValue)) { setRenameOpen(false); setRenameError(''); } else setRenameError('Enter a name from 1 to 30 characters without control characters.'); };
  const assign = () => {
    const changing = explorer.status === 'exploring';
    const run = () => { onAssign(explorer.id, dungeonId); };
    if (changing) onRequestConfirm({ title: 'Change Dungeon?', message: 'The unfinished mission will be stopped with no partial reward. Rewards from completed missions will be kept.', label: 'Change Dungeon', run });
    else run();
  };
  const recall = () => onRequestConfirm({ title: 'Recall Explorer?', message: 'The unfinished mission will end without partial rewards. Rewards from completed missions will be kept.', label: 'Recall Explorer', run: () => { onRecall(explorer.id); } });
  const dismiss = () => onRequestConfirm({ title: `Dismiss ${explorer.name}?`, message: `This permanently removes ${explorer.name} and their explorer progression. Any unfinished mission is lost. Completed rewards will be claimed and kept. The recruitment cost will not be refunded.`, label: 'Dismiss Explorer', danger: true, run: () => { onDismiss(explorer.id); } });
  const baseLootValue = getPendingLootValue(explorer.pending.loot);
  const lootValue = adjustedLootSale(baseLootValue, lootSaleIncrease);
  const lootSaleBreakdown = `Base total value: ${formatExactNumber(baseLootValue)} Gold${lootSaleIncrease > 0 ? `\nSale value bonus: +${formatExactNumber(lootSaleIncrease * 100)}%\nBonus value: ${formatExactNumber(lootValue - baseLootValue)} Gold` : ''}\nEstimated sale value: ${formatExactNumber(lootValue)} Gold`;

  return <aside className="guild-v165-explorer-details"><header className="guild-v165-detail-identity"><span className="guild-v165-detail-portrait" style={{ '--rank-color': RANK_COLORS[explorer.rank] } as CSSProperties}><ArtImage category="portraits" assetId={getGuildPortraitId(explorer.id)} icon={UserRound} alt={`${explorer.name} portrait`} iconSize={42} /></span><div><h2>{explorer.name}</h2><p>Level {progression.level} · {explorer.rank}</p><span className={`guild-v165-status ${explorer.status}`}>{explorer.status === 'exploring' ? 'Exploring' : 'Idle'}</span></div><Button variant="ghost" className="guild-v165-icon-action" aria-label="Rename explorer" onClick={() => { setRenameValue(explorer.name); setRenameError(''); setRenameOpen(true); }}><Pencil size={16} /></Button></header>
    <section className="guild-v165-detail-section guild-v165-xp-section"><div className="guild-v165-detail-section-heading"><h3><Sparkles size={16} />Explorer XP</h3><strong>{progression.maxLevel ? `${formatExactNumber(progression.explorerXp)} XP` : `${formatExactNumber(progression.xpIntoLevel)} / ${formatExactNumber(progression.xpToNextLevel)} XP`}</strong></div><ProgressBar value={progression.maxLevel ? 1 : progression.xpIntoLevel} max={progression.maxLevel ? 1 : progression.xpToNextLevel || 1} variant="experience" label="Explorer XP progress" /><div className="guild-v165-xp-foot"><span>Total {formatExactNumber(progression.explorerXp)} XP</span><strong>{progression.maxLevel ? 'Max Level' : `${formatExactNumber(progression.xpToNextLevel - progression.xpIntoLevel)} XP to Level ${progression.level + 1}`}</strong></div>{explorer.lastLevelUpMissionCycle === explorer.missionCycle && <span className="guild-v165-level-up">Level up this mission</span>}</section>
    <section className="guild-v165-detail-section"><div className="guild-v165-detail-section-heading"><h3>Effective Statistics</h3><span>Current mission bonuses included</span></div><div className="guild-v165-detail-stats"><Stat icon={Swords} label="Power" value={formatExactNumber(progression.effectivePower)} tone="gold" /><Stat icon={Timer} label="Speed" value={`×${progression.effectiveSpeed.toFixed(2)}`} tone="defense" /><Stat icon={Sparkles} label="Rewards" value={`+${progression.rewardsBonusPercent}%`} tone="xp" /></div><details className="guild-v165-stat-details"><summary>View bonus breakdown <ChevronDown size={14} /></summary><div><span>Base Power <b>{explorer.explorationPower}</b></span><span>Level Power <b>+{progression.powerBonus}</b></span><span>Base Speed <b>×{explorer.speed.toFixed(2)}</b></span><span>Level Speed <b>+{progression.speedBonusPercent}%</b></span><span>Guild Speed <b>+{progression.guildSpeedBonusPercent}%</b></span><span>Effective Speed <b>×{progression.effectiveSpeed.toFixed(2)}</b></span><span>Gold bonus <b>+{progression.goldBonusPercent}%</b></span><span>Player XP bonus <b>+{progression.playerXpBonusPercent}%</b></span><span>Loot bonus <b>+{progression.lootBonusPercent}%</b></span></div></details></section>
    <MissionPanel explorer={explorer} mission={mission} />
    <HourlyIncomePanel income={hourlyIncome} />
    <section className="guild-v165-detail-section guild-v165-pending-section"><div className="guild-v165-detail-section-heading"><h3>Pending Rewards</h3><span>{explorer.pending.completedMissions} missions completed</span></div><div className="guild-v165-pending-metrics"><span><Coins size={15} />Gold<b><CompactValue value={explorer.pending.netGold} unit="Gold" /></b></span><span><Sparkles size={15} />Player XP<b><CompactValue value={explorer.pending.xp} unit="XP" /></b></span><span><Package size={15} />Loot Value<b><CompactValue value={lootValue} unit="Gold" label="Estimated loot sale value" tooltipContent={<span style={{ whiteSpace: 'pre-line' }}>{lootSaleBreakdown}</span>} /></b></span></div>{explorer.pending.loot.length > 0 && <details className="guild-v165-stat-details"><summary>Loot details <ChevronDown size={14} /></summary><div className="guild-v165-pending-loot">{explorer.pending.loot.map((entry) => <span key={entry.itemId}>{LOOT_ITEMS.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×{entry.quantity}</span>)}</div><div className="guild-v165-pending-loot-value"><span>Base loot value <b>{formatExactNumber(baseLootValue)} Gold</b></span>{lootSaleIncrease > 0 && <span>Sale bonus <b>+{Math.round(lootSaleIncrease * 100)}% · {formatExactNumber(lootValue - baseLootValue)} Gold</b></span>}<span>Estimated sale value <b>{formatExactNumber(lootValue)} Gold</b></span></div></details>}<Button variant="success" className="guild-v165-full-button" disabled={!guildWriterActive || !hasPending} onClick={() => onClaim(explorer.id)}><CheckCircle size={16} />Claim Rewards</Button></section>
    <section className="guild-v165-detail-section guild-v165-mission-selector"><label htmlFor={`guild-dungeon-${explorer.id}`}>Assign Dungeon</label><Select id={`guild-dungeon-${explorer.id}`} compact className="guild-v165-mission-select" value={dungeonId} onChange={(event) => setDungeonId(event.target.value)}><option value="">Choose a dungeon</option>{GUILD_DUNGEONS.map((dungeon) => { const name = DUNGEONS.find((entry) => entry.id === dungeon.id)?.name ?? dungeon.id; const eligible = canAssignExplorer({ explorationPower: progression.effectivePower }, dungeon.id, completedDungeonIds); const reason = eligible.ok ? 'Available' : eligible.reason === 'complete-dungeon-first' ? 'Dungeon not completed' : 'Insufficient Exploration Power'; const duration = getMissionDurationMs({ speed: progression.effectiveSpeed }, dungeon); return <option key={dungeon.id} value={dungeon.id} disabled={!eligible.ok}>{name} · Rank {dungeon.rank} · {formatGuildDuration(duration)} · {reason}</option>; })}</Select><small>{selectedEligibility && !selectedEligibility.ok ? selectedEligibility.reason === 'complete-dungeon-first' ? 'Complete this dungeon personally before assigning an explorer.' : 'This explorer needs more effective Exploration Power.' : 'Only personally completed dungeons with sufficient power are available.'}</small><div className="guild-v165-assignment-actions"><Button disabled={!guildWriterActive || !canChange || !selectedEligibility?.ok} onClick={assign}>{explorer.status === 'exploring' ? 'Change Dungeon' : 'Assign Dungeon'}</Button>{explorer.status === 'exploring' && <Button variant="secondary" disabled={!guildWriterActive} onClick={recall}><Compass size={15} />Recall</Button>}</div></section>
    <footer className="guild-v165-detail-danger"><span>Explorer management</span><Button variant="danger" disabled={!guildWriterActive} onClick={dismiss}><UserMinus size={15} />Dismiss Explorer</Button></footer>
    {renameOpen && <Modal open title="Rename Explorer" onClose={() => setRenameOpen(false)} className="guild-v165-rename-modal"><form onSubmit={submitRename}><label htmlFor={`rename-${explorer.id}`}>Displayed name</label><input id={`rename-${explorer.id}`} autoFocus maxLength={30} value={renameValue} onChange={(event) => setRenameValue(event.target.value)} />{renameError && <p role="alert">{renameError}</p>}<footer><Button variant="secondary" onClick={() => setRenameOpen(false)}>Cancel</Button><Button type="submit" disabled={!guildWriterActive}>Save Name</Button></footer></form></Modal>}
  </aside>;
}

function HourlyIncomePanel({ income }: { income: ReturnType<typeof getExpectedGuildHourlyIncome> }) {
  if (!income) return <section className="guild-v165-detail-section guild-v174-hourly-income"><div className="guild-v165-detail-section-heading"><h3><Timer size={16} />Estimated Hourly Income</h3></div><p className="guild-v174-income-idle">No Active Mission</p><div className="guild-v174-income-grid"><span><Coins size={15} />Gold / h <b>0</b></span><span><Sparkles size={15} />Player XP / h <b>0</b></span><span><Package size={15} />Loot Value / h <b>0</b></span></div></section>;
  const detail = `Estimated average income based on current explorer stats, mission rewards and guild upgrades. Actual rewards may vary. Average mission: ${formatGuildDuration(income.durationMs)} · ${income.missionsPerHour.toFixed(2)} theoretical missions per hour.`;
  return <section className="guild-v165-detail-section guild-v174-hourly-income"><div className="guild-v165-detail-section-heading"><h3><Timer size={16} />Estimated Hourly Income</h3><Tooltip content={detail} label="About estimated hourly income"><span className="guild-v174-income-help">?</span></Tooltip></div><div className="guild-v174-income-grid"><IncomeMetric icon={Coins} label="Gold / h" value={income.gold} /><IncomeMetric icon={Sparkles} label="Player XP / h" value={income.playerXp} /><IncomeMetric icon={Package} label="Loot Value / h" value={income.lootValue} /></div><p className="guild-v174-income-foot">Average mission: {formatGuildDuration(income.durationMs)} · {income.missionsPerHour.toFixed(2)} theoretical missions / h</p></section>;
}

function IncomeMetric({ icon: Icon, label, value }: { icon: typeof Coins; label: string; value: number }) {
  return <Tooltip content={formatExactNumber(value)} label={`${label}: ${formatExactNumber(value)}`}><span><Icon size={15} />{label}<b>{formatCompactNumber(value)}</b></span></Tooltip>;
}

function Stat({ icon: Icon, label, value, tone }: { icon: typeof Swords; label: string; value: string; tone: string }) { return <article className={`guild-v165-stat tone-${tone}`}><Icon size={16} /><span>{label}</span><strong>{value}</strong></article>; }

function MissionPanel({ explorer, mission }: { explorer: ExplorerState; mission: ReturnType<typeof getExplorerMission> }) {
  const dungeonVisual = mission.dungeon ? getDungeonVisual(mission.dungeon.id) : null;
  const visual = dungeonVisual ? { icon: dungeonVisual.icon, background: dungeonVisual.background, color: dungeonVisual.accent } : null;
  const Icon = visual?.icon ?? Compass;
  if (!mission.dungeon || !mission.definition) return <section className="guild-v165-detail-section guild-v165-mission-card idle"><div className="guild-v165-detail-section-heading"><h3><Compass size={16} />Current Mission</h3><span className="guild-v165-status idle">Idle</span></div><div className="guild-v165-idle-mission"><span><Compass size={21} /></span><div><strong>No active expedition</strong><small>Assign a dungeon to begin exploring.</small></div></div></section>;
  return <section className="guild-v165-detail-section guild-v165-mission-card"><div className="guild-v165-detail-section-heading"><h3><Compass size={16} />Current Mission</h3><span className="guild-v165-status exploring">Exploring</span></div><div className="guild-v165-mission-heading"><span style={{ color: visual?.color, background: visual?.background }}><Icon size={22} /></span><div><strong>{mission.definition.name}</strong><small>Mission {explorer.missionCycle + 1} · {explorer.missionCycle} completed</small></div><b>{formatGuildDuration(mission.remaining)} left</b></div><div className="guild-v165-row-progress large"><i style={{ width: `${mission.progress * 100}%` }} /></div><small className="guild-v165-mission-percent">{Math.round(mission.progress * 100)}% complete</small></section>;
}
