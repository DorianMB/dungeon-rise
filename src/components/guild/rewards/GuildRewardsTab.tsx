import { useState } from 'react';
import { Coins, Package, PackageOpen, Sparkles } from 'lucide-react';
import { GUILD_PLAYER_GOLD_SHARE, GUILD_PLAYER_LOOT_SHARE, GUILD_PLAYER_XP_SHARE } from '../../../data/guild';
import { formatExactNumber } from '../../../utils/formatNumber';
import { Button, EmptyState } from '../../ui';
import { ItemDetailsPanel } from '../../items/ItemComponents';
import { getPendingLootCount, getPendingLootValue, groupPendingLoot } from '../guildPresentation';
import { LOOT_ITEMS } from '../../../data/loot';
import { LootItemCard } from '../../LootItemCardView';
import type { GuildViewProps } from '../types';
import { adjustedLootSale } from '../../../game/formulas/stats';
import { getTalentBonuses } from '../../../game/systems/progression/progression';
import { TALENTS } from '../../../data/talents';
import { useExpeditionStore } from '../../../stores/expeditionStore';
import { CompactValue } from '../../ui';

export function GuildRewardsTab({ guild, guildWriterActive, onClaim }: GuildViewProps) {
  const unlockedTalents = useExpeditionStore((state) => state.unlockedTalents);
  const lootSaleIncrease = getTalentBonuses(unlockedTalents, TALENTS).lootSaleIncrease;
  const [selectedLootId, setSelectedLootId] = useState<string | null>(null);
  const explorersWithRewards = guild.explorers.filter((explorer) => explorer.pending.netGold > 0 || explorer.pending.xp > 0 || explorer.pending.loot.length > 0);
  const loot = groupPendingLoot(explorersWithRewards);
  const gold = explorersWithRewards.reduce((sum, explorer) => sum + explorer.pending.netGold, 0);
  const xp = explorersWithRewards.reduce((sum, explorer) => sum + explorer.pending.xp, 0);
  const baseLootValue = getPendingLootValue(loot);
  const lootValue = adjustedLootSale(baseLootValue, lootSaleIncrease);
  const lootSaleBreakdown = `Base total value: ${formatExactNumber(baseLootValue)} Gold${lootSaleIncrease > 0 ? `\nSale value bonus: +${formatExactNumber(lootSaleIncrease * 100)}%\nBonus value: ${formatExactNumber(lootValue - baseLootValue)} Gold` : ''}\nEstimated sale value: ${formatExactNumber(lootValue)} Gold`;
  const lootCount = getPendingLootCount(loot);
  const missions = explorersWithRewards.reduce((sum, explorer) => sum + explorer.pending.completedMissions, 0);
  const selectedLoot = loot.find((entry) => entry.itemId === selectedLootId) ?? null;
  return <div className="guild-v165-section-stack">
    <header className="guild-v165-section-heading"><div><h2>Pending Rewards</h2><p>Claimable rewards already earned by completed guild missions.</p></div></header>
    <section className="guild-v165-reward-summary">
      <RewardTotal icon={Coins} label="Pending Gold" value={gold} tone="gold" suffix="Gold" />
      <RewardTotal icon={Sparkles} label="Pending Player XP" value={xp} tone="xp" suffix="Player XP" />
      <RewardTotal icon={Package} label="Pending Loot Value" value={lootValue} tone="success" suffix="Gold loot value" tooltipContent={lootSaleBreakdown} />
      <RewardTotal icon={PackageOpen} label="Completed Missions" value={missions} tone="neutral" suffix="completed missions" />
    </section>
    <section className="guild-v165-reward-panel"><header><div><h3><Package size={18} />Grouped Loot</h3><p>{formatExactNumber(lootCount)} items · <CompactValue value={lootValue} unit="Gold" label="Estimated loot sale value" tooltipContent={<span style={{ whiteSpace: 'pre-line' }}>{lootSaleBreakdown}</span>} /></p></div></header>
      {loot.length ? <><div className="guild-v165-loot-list">{loot.map((entry) => { const item = LOOT_ITEMS.find((definition) => definition.id === entry.itemId); return item ? <LootItemCard key={entry.itemId} item={item} quantity={entry.quantity} totalValue={entry.totalValue} selected={selectedLootId === entry.itemId} onSelect={() => setSelectedLootId(selectedLootId === entry.itemId ? null : entry.itemId)} className="guild-v165-loot-card" /> : null; })}</div>{selectedLoot && <ItemDetailsPanel title={selectedLoot.name} className="guild-v165-loot-details"><p>Pending quantity: <strong>×{formatExactNumber(selectedLoot.quantity)}</strong></p><p>Base value per item: <strong>{formatExactNumber(selectedLoot.unitValue)} Gold</strong></p><p>Base total value: <strong>{formatExactNumber(selectedLoot.totalValue)} Gold</strong></p>{lootSaleIncrease > 0 && <p>Sale bonus: <strong>+{Math.round(lootSaleIncrease * 100)}% · {formatExactNumber(adjustedLootSale(selectedLoot.totalValue, lootSaleIncrease) - selectedLoot.totalValue)} Gold</strong></p>}<p>Estimated sale value: <strong>{formatExactNumber(adjustedLootSale(selectedLoot.totalValue, lootSaleIncrease))} Gold</strong></p></ItemDetailsPanel>}</> : <p className="guild-v165-reward-empty"><PackageOpen size={18} />No loot is waiting to be claimed.</p>}
    </section>
    <section className="guild-v165-reward-panel"><header><div><h3>Rewards by Explorer</h3><p>Rewards are grouped by explorer and claimed through the existing guild transaction.</p></div></header>
      {explorersWithRewards.length ? <div className="guild-v165-explorer-reward-list">{explorersWithRewards.map((explorer) => {
        const individualLoot = groupPendingLoot([explorer]);
        const individualCount = getPendingLootCount(explorer.pending.loot);
        const individualValue = adjustedLootSale(getPendingLootValue(explorer.pending.loot), lootSaleIncrease);
        return <details className="guild-v165-explorer-reward" key={explorer.id}><summary className="guild-v165-explorer-summary"><span className="guild-v165-reward-name">{explorer.name}<small>{explorer.pending.completedMissions} missions completed</small></span><span className="guild-v165-reward-inline"><b><CompactValue value={explorer.pending.netGold} unit="Gold" /></b><b><CompactValue value={explorer.pending.xp} unit="Player XP" /></b><small>{formatExactNumber(individualCount)} loot · <CompactValue value={individualValue} unit="Gold" label="Estimated loot sale value" /></small></span></summary><Button variant="success" className="guild-v165-explorer-claim" disabled={!guildWriterActive} onClick={() => onClaim(explorer.id)}><Package size={15} />Claim Rewards</Button>
          {individualLoot.length > 0 && <div className="guild-v165-explorer-loot">{individualLoot.map((entry) => { const item = LOOT_ITEMS.find((definition) => definition.id === entry.itemId); return item ? <LootItemCard key={entry.itemId} item={item} quantity={entry.quantity} totalValue={entry.totalValue} variant="compact" /> : null; })}</div>}
        </details>;
      })}</div> : <EmptyState icon={PackageOpen} title="No Rewards Pending" description="Completed guild mission rewards will appear here." />}
    </section>
    <section className="guild-v165-share-panel"><header><div><h3>Player Reward Shares</h3><p>Current player shares from each completed mission.</p></div></header><div className="guild-v165-share-grid"><div><Coins size={18} /><span>Gold share</span><strong>{Math.round(GUILD_PLAYER_GOLD_SHARE * 100)}%</strong></div><div><Package size={18} /><span>Loot share</span><strong>{Math.round(GUILD_PLAYER_LOOT_SHARE * 100)}%</strong></div><div><Sparkles size={18} /><span>Player XP share</span><strong>{Math.round(GUILD_PLAYER_XP_SHARE * 100)}%</strong></div></div><small>Offline progression is capped at 24 hours.</small></section>
  </div>;
}

function RewardTotal({ icon: Icon, label, value, tone, suffix, tooltipContent }: { icon: typeof Coins; label: string; value: number; tone: string; suffix: string; tooltipContent?: string }) {
  return <article className={`guild-v165-reward-total tone-${tone}`}><div><Icon size={20} /><span>{label}</span></div><strong><CompactValue value={value} label={`${formatExactNumber(value)} ${suffix}`} tooltipContent={tooltipContent ? <span style={{ whiteSpace: 'pre-line' }}>{tooltipContent}</span> : undefined} /></strong></article>;
}
