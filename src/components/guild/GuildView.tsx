import { useMemo, useState } from 'react';
import { Castle, ChartColumn, Coins, Compass, Lock, PackageCheck, Sparkles, Swords, Users } from 'lucide-react';
import { GUILD_CREATION_COST, GUILD_CREATION_DUNGEON_ID } from '../../data/guild';
import { DUNGEONS } from '../../data/dungeons';
import { formatCompactNumber, formatExactNumber } from '../../utils/formatNumber';
import { Button, CompactValue, PageContainer, PageHeader, Tabs, Tooltip } from '../ui';
import { getOpenGuildCapacity } from '../../game/systems/guild/guild';
import { GuildExplorersTab } from './explorers/GuildExplorersTab';
import { GuildRecruitmentTab } from './recruitment/GuildRecruitmentTab';
import { GuildUpgradesTab } from './upgrades/GuildUpgradesTab';
import { GuildRewardsTab } from './rewards/GuildRewardsTab';
import type { GuildViewProps } from './types';
import { getPendingLootCount, getPendingLootValue } from './guildPresentation';
import { adjustedLootSale } from '../../game/formulas/stats';
import { getTalentBonuses } from '../../game/systems/progression/progression';
import { TALENTS } from '../../data/talents';
import { useExpeditionStore } from '../../stores/expeditionStore';

type GuildTab = 'explorers' | 'recruitment' | 'upgrades' | 'rewards';
const guildTabs = [
  { id: 'explorers', label: 'Explorers', icon: Users },
  { id: 'recruitment', label: 'Recruitment', icon: Swords },
  { id: 'upgrades', label: 'Upgrades', icon: Sparkles },
  { id: 'rewards', label: 'Rewards', icon: PackageCheck },
];

function exact(value: number, label: string) { return `${formatExactNumber(value)} ${label}`; }

export function GuildView(props: GuildViewProps) {
  const { guild, guildWriterActive, gold, completedDungeonIds } = props;
  const unlockedTalents = useExpeditionStore((state) => state.unlockedTalents);
  const lootSaleIncrease = getTalentBonuses(unlockedTalents, TALENTS).lootSaleIncrease;
  const guildPreferences = useExpeditionStore((state) => state.uiPreferences.guild);
  const updateUiPreferences = useExpeditionStore((state) => state.updateUiPreferences);
  const savedGuildTab = guildTabs.some((entry) => entry.id === guildPreferences.tab) ? guildPreferences.tab as GuildTab : 'explorers';
  const [tab, setTab] = useState<GuildTab>(savedGuildTab);
  const capacity = getOpenGuildCapacity(completedDungeonIds, guild.openRecruitmentSlots);
  const active = guild.explorers.filter((explorer) => explorer.status === 'exploring').length;
  const pendingGold = guild.explorers.reduce((sum, explorer) => sum + explorer.pending.netGold, 0);
  const pendingXp = guild.explorers.reduce((sum, explorer) => sum + explorer.pending.xp, 0);
  const pendingLoot = useMemo(() => guild.explorers.flatMap((explorer) => explorer.pending.loot.map((entry) => ({ ...entry }))), [guild.explorers]);
  const baseLootValue = getPendingLootValue(pendingLoot);
  const lootValue = adjustedLootSale(baseLootValue, lootSaleIncrease);
  const lootSaleBreakdown = `Base total value: ${formatExactNumber(baseLootValue)} Gold${lootSaleIncrease > 0 ? `\nSale value bonus: +${formatExactNumber(lootSaleIncrease * 100)}%\nBonus value: ${formatExactNumber(lootValue - baseLootValue)} Gold` : ''}\nEstimated sale value: ${formatExactNumber(lootValue)} Gold`;
  const lootCount = getPendingLootCount(pendingLoot);
  const hasPending = pendingGold > 0 || pendingXp > 0 || lootCount > 0;
  const unlocked = completedDungeonIds.includes(GUILD_CREATION_DUNGEON_ID);
  const unlockDungeonName = DUNGEONS.find((dungeon) => dungeon.id === GUILD_CREATION_DUNGEON_ID)?.name ?? GUILD_CREATION_DUNGEON_ID;

  return <PageContainer size="wide" className="guild-view guild-v165">
    <PageHeader icon={Castle} title="Explorer's Guild" actions={<Button variant="secondary" onClick={props.onIncomeStatistics}><ChartColumn size={17} />Income Statistics</Button>} onBack={props.onBack} />
    {!guildWriterActive && <p className="guild-v165-writer-notice">Another open game tab is managing guild missions. Guild actions are read-only here.</p>}
    {!guild.founded ? <section className="guild-v165-gate">
      <span className="guild-v165-gate-icon">{unlocked ? <Castle size={34} /> : <Lock size={30} />}</span>
      <h2>{unlocked ? 'Found Your Explorer’s Guild' : 'Explorer’s Guild Locked'}</h2>
      <p>{unlocked ? 'Create a home for your explorers and send them on missions while you continue your own adventures.' : `Complete ${unlockDungeonName} to unlock the Explorer’s Guild.`}</p>
      {unlocked && <><div className="guild-v165-found-cost"><Coins size={19} /><strong>{formatExactNumber(GUILD_CREATION_COST)} Gold</strong><span>Available: {formatExactNumber(gold)} Gold</span></div><Button disabled={!guildWriterActive || gold < GUILD_CREATION_COST} onClick={props.onFound}>{gold < GUILD_CREATION_COST ? 'Not Enough Gold' : 'Found Guild'}</Button></>}
    </section> : <>
      <section className="guild-v165-overview" aria-label="Guild overview">
        <OverviewCard icon={Users} label="Recruitment Capacity" value={`${guild.explorers.length} / ${capacity}`} detail="Explorers / open slots" tone="gold" exactValue={`${guild.explorers.length} explorers / ${capacity} open slots`} />
        <OverviewCard icon={Compass} label="Active Explorers" value={`${active} / ${guild.explorers.length}`} detail="Currently on missions" tone="success" exactValue={`${active} active / ${guild.explorers.length} recruited`} />
        <OverviewCard icon={Coins} label="Pending Gold" value={formatCompactNumber(pendingGold)} detail="Ready to claim" tone="gold" exactValue={exact(pendingGold, 'Gold')} />
        <OverviewCard icon={Sparkles} label="Pending Player XP" value={formatCompactNumber(pendingXp)} detail="Ready to claim" tone="xp" exactValue={exact(pendingXp, 'Player XP')} />
      </section>
      <section className={`guild-v165-claimbar${hasPending ? ' has-rewards' : ''}`} aria-label="Claim guild rewards">
        <div className="guild-v165-claim-copy"><span className="guild-v165-claim-icon"><PackageCheck size={21} /></span><div><strong>{hasPending ? 'Rewards Ready' : 'No Rewards Pending'}</strong><p>{hasPending ? <><CompactValue value={pendingGold} unit="Gold" /> · <CompactValue value={pendingXp} unit="Player XP" /> · {formatExactNumber(lootCount)} loot items{lootValue > 0 && <> · <CompactValue value={lootValue} unit="loot value" label="Estimated loot sale value" tooltipContent={<span style={{ whiteSpace: 'pre-line' }}>{lootSaleBreakdown}</span>} /></>}</> : 'Completed mission rewards will appear here.'}</p></div></div>
        <Button variant={hasPending ? 'success' : 'secondary'} disabled={!guildWriterActive || !hasPending} onClick={() => props.onClaim()}><PackageCheck size={17} />Claim All</Button>
      </section>
      <Tabs items={guildTabs} value={tab} onChange={(value) => { const next = value as GuildTab; setTab(next); updateUiPreferences((current) => ({ ...current, guild: { ...current.guild, tab: next } })); }} label="Explorer's Guild sections" />
      <section className="guild-v165-tab-content" role="tabpanel" aria-label={guildTabs.find((item) => item.id === tab)?.label}>
        {tab === 'explorers' && <GuildExplorersTab {...props} onOpenRecruitment={() => { setTab('recruitment'); updateUiPreferences((current) => ({ ...current, guild: { ...current.guild, tab: 'recruitment' } })); }} />}
        {tab === 'recruitment' && <GuildRecruitmentTab {...props} />}
        {tab === 'upgrades' && <GuildUpgradesTab {...props} />}
        {tab === 'rewards' && <GuildRewardsTab {...props} />}
      </section>
    </>}
  </PageContainer>;
}

function OverviewCard({ icon: Icon, label, value, detail, tone, exactValue }: { icon: typeof Users; label: string; value: string; detail: string; tone: string; exactValue: string }) {
  return <article className={`guild-v165-overview-card tone-${tone}`}><div><Icon size={22} /><span>{label}</span></div><Tooltip content={exactValue}><strong>{value}</strong></Tooltip><small>{detail}</small></article>;
}
