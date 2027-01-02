import { useState } from 'react';
import { Coins, Compass, LockKeyhole, Plus, RefreshCw, Shield, Swords, Timer, UserPlus, UserRound, Users } from 'lucide-react';
import { GUILD_DUNGEONS, RECRUITMENT_REFRESH_COST_PER_RANK, getRecruitmentSlotPrice } from '../../../data/guild';
import { DUNGEONS } from '../../../data/dungeons';
import { getExplorerProgression, getExplorerRank, getGuildCapacity, getOpenGuildCapacity } from '../../../game/systems/guild/guild';
import type { RecruitmentCandidate } from '../../../game/models/guild';
import { formatExactNumber } from '../../../utils/formatNumber';
import { Button, EmptyState, Modal } from '../../ui';
import { RANK_COLORS } from '../guildPresentation';
import { getGuildPortraitId } from '../../../data/artAssets';
import { ArtImage } from '../../ui/ArtImage';
import type { GuildViewProps } from '../types';

export function GuildRecruitmentTab(props: GuildViewProps) {
  const { guild, completedDungeonIds, gold, guildWriterActive } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const maxCapacity = getGuildCapacity(completedDungeonIds);
  const capacity = getOpenGuildCapacity(completedDungeonIds, guild.openRecruitmentSlots);
  const occupied = guild.explorers.length;
  const full = occupied >= capacity;
  const atSlotLimit = guild.openRecruitmentSlots >= maxCapacity;
  const nextSlot = guild.openRecruitmentSlots + 1;
  const nextPrice = getRecruitmentSlotPrice(nextSlot);
  const currentRank = Math.max(0, ...GUILD_DUNGEONS.filter((dungeon) => completedDungeonIds.includes(dungeon.id)).map((dungeon) => dungeon.rank));
  const nextUnlock = GUILD_DUNGEONS.find((dungeon) => dungeon.rank > currentRank);
  const nextUnlockName = nextUnlock ? DUNGEONS.find((dungeon) => dungeon.id === nextUnlock.id)?.name ?? nextUnlock.id : undefined;
  const selection = guild.recruitmentSelection;
  const refreshCost = selection ? RECRUITMENT_REFRESH_COST_PER_RANK * selection.dungeonRank : 0;
  const bestPower = selection ? Math.max(...selection.candidates.map((candidate) => candidate.explorationPower)) : 0;
  const bestSpeed = selection ? Math.max(...selection.candidates.map((candidate) => candidate.speed)) : 0;
  const lowestCost = selection ? Math.min(...selection.candidates.map((candidate) => candidate.recruitmentCost)) : 0;

  return <div className="guild-v165-section-stack">
    <header className="guild-v165-section-heading"><div><h2>Recruitment</h2><p>Manage open positions and compare available explorers.</p></div></header>
    <section className="guild-v165-capacity-panel">
      <header><span className="guild-v165-feature-icon gold"><Users size={23} /></span><div><h3>Recruitment Capacity</h3><p>Recruitment slots and explorer hiring have separate costs.</p></div></header>
      <div className="guild-v165-capacity-numbers"><strong>{occupied} / {capacity}</strong><span>recruited / open slots</span><small>{maxCapacity} total slots currently unlockable</small></div>
      <div className="guild-v165-capacity-track" role="progressbar" aria-label="Recruitment capacity" aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={occupied}><span style={{ width: `${capacity > 0 ? Math.min(100, occupied / capacity * 100) : 0}%` }} /></div>
      <div className="guild-v165-recruitment-actions">
        <article className="guild-v165-action-card"><div className="guild-v165-action-icon gold"><Plus size={20} /></div><div><h4>Unlock Next Slot</h4>{atSlotLimit ? <><strong>Maximum Slots Unlocked</strong><small>{nextUnlockName ? `Complete ${nextUnlockName} to raise the maximum capacity.` : 'No further dungeons are available in this version.'}</small></> : <><strong>Slot {nextSlot} · {formatExactNumber(nextPrice)} Gold</strong><small>{guild.openRecruitmentSlots} recruitment positions are currently open.</small></>}</div>{!atSlotLimit && <Button disabled={!guildWriterActive || gold < nextPrice || props.recruitmentSlotUnlockInFlight} loading={props.recruitmentSlotUnlockInFlight} onClick={props.onUnlockSlot}><Plus size={17} />{gold < nextPrice ? 'Not Enough Gold' : 'Unlock Slot'}</Button>}</article>
        <article className="guild-v165-action-card"><div className="guild-v165-action-icon success"><UserPlus size={20} /></div><div><h4>Recruit Explorer</h4><strong>{Math.max(0, capacity - occupied)} places available</strong><small>Candidate costs are shown before hiring.</small></div><Button disabled={!guildWriterActive || full} title={full ? 'Unlock another slot or dismiss an explorer first.' : undefined} onClick={() => { if (props.onEnsureOffers()) setModalOpen(true); }}><UserPlus size={17} />Recruit Explorer</Button></article>
      </div>
      {full && <p className="guild-v165-inline-notice"><LockKeyhole size={15} />All open positions are occupied. Unlock another slot or dismiss an explorer to recruit.</p>}
    </section>
    {!selection && <EmptyState icon={Users} title="No candidates to compare yet" description="Open the recruitment office to generate the current candidate selection." action={<Button disabled={!guildWriterActive || full} onClick={() => { if (props.onEnsureOffers()) setModalOpen(true); }}><UserPlus size={16} />Recruit Explorer</Button>} />}
    {modalOpen && selection && <Modal open title={<><Users size={21} />Recruit Explorer</>} className="guild-v165-recruitment-modal" onClose={() => setModalOpen(false)}>
      <div className="guild-v165-modal-meta"><span><Users size={16} />{occupied} / {capacity} slots occupied</span><span><Coins size={16} />{formatExactNumber(gold)} Gold available</span><span><Compass size={16} />Offers: Dungeon Rank {selection.dungeonRank}</span></div>
      {full && <p className="guild-v165-inline-notice"><LockKeyhole size={15} />Guild capacity reached. Unlock another slot or dismiss an explorer first.</p>}
      <div className="guild-v165-candidate-grid">{selection.candidates.map((candidate) => <CandidateCard key={candidate.id} candidate={candidate} gold={gold} canRecruit={guildWriterActive && !full} highlights={{ power: candidate.explorationPower === bestPower, speed: candidate.speed === bestSpeed, cost: candidate.recruitmentCost === lowestCost }} onRecruit={(id) => { if (props.onRecruit(id)) setModalOpen(false); }} />)}</div>
      <footer className="guild-v165-modal-actions"><Button variant="secondary" disabled={!guildWriterActive || full || gold < refreshCost} title={full ? 'Guild capacity reached.' : gold < refreshCost ? `Need ${formatExactNumber(refreshCost)} Gold.` : undefined} onClick={props.onRefreshOffers}><RefreshCw size={16} />Refresh Candidates · {formatExactNumber(refreshCost)} Gold</Button><Button variant="ghost" onClick={() => setModalOpen(false)}>Close</Button></footer>
    </Modal>}
  </div>;
}

function CandidateCard({ candidate, gold, canRecruit, highlights, onRecruit }: { candidate: RecruitmentCandidate; gold: number; canRecruit: boolean; highlights: { power: boolean; speed: boolean; cost: boolean }; onRecruit: (id: string) => void }) {
  const rank = getExplorerRank(candidate.explorationPower);
  const rankIcon = rank === 'Veteran' ? Shield : rank === 'Trained' ? Swords : Compass;
  const RankIcon = rankIcon;
  const canAfford = gold >= candidate.recruitmentCost;
  const progression = getExplorerProgression({ ...candidate, explorerXp: 0 });
  return <article className="guild-v165-candidate-card" style={{ '--rank-color': RANK_COLORS[rank] } as React.CSSProperties}>
    <div className="guild-v165-candidate-portrait"><ArtImage category="portraits" assetId={getGuildPortraitId(candidate.id)} icon={UserRound} alt={`${candidate.name} portrait`} iconSize={52} /><span><RankIcon size={17} />{rank}</span></div>
    <div className="guild-v165-candidate-identity"><span>Level {progression.level}</span><h3>{candidate.name}</h3></div>
    <div className="guild-v165-candidate-stats"><div className={highlights.power ? 'is-highlighted' : ''}><Swords size={16} /><span>Power</span><strong>{candidate.explorationPower}</strong>{highlights.power && <small>Highest Power</small>}</div><div className={highlights.speed ? 'is-highlighted' : ''}><Timer size={16} /><span>Speed</span><strong>×{candidate.speed.toFixed(2)}</strong>{highlights.speed && <small>Fastest</small>}</div></div>
    <div className={`guild-v165-candidate-cost${highlights.cost ? ' is-highlighted' : ''}`}><Coins size={16} /><span>{highlights.cost ? 'Lowest Cost' : 'Recruitment cost'}</span><strong>{formatExactNumber(candidate.recruitmentCost)} Gold</strong></div>
    <Button className="guild-v165-full-button" disabled={!canRecruit || !canAfford} title={!canRecruit ? 'Guild capacity reached or this tab is read-only.' : !canAfford ? 'Not enough Gold.' : undefined} onClick={() => onRecruit(candidate.id)}><UserPlus size={16} />{!canRecruit ? 'Unavailable' : !canAfford ? 'Not Enough Gold' : 'Recruit'}</Button>
  </article>;
}
