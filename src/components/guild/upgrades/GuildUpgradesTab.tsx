import type { CSSProperties } from 'react';
import { BookOpen, Coins, Package, Sparkles, Timer } from 'lucide-react';
import { GUILD_UPGRADES } from '../../../data/guild';
import type { GuildUpgradeId } from '../../../game/models/guild';
import { formatExactNumber } from '../../../utils/formatNumber';
import { Button, EmptyState } from '../../ui';
import { getGuildUpgradeBonusPercent } from '../guildPresentation';
import type { GuildViewProps } from '../types';

const UPGRADE_PRESENTATION = {
  'expedition-logistics': { icon: Timer, color: '#83ADDB', background: '#203246', bonus: 'Mission speed' },
  'trade-network': { icon: Coins, color: '#D4B46A', background: '#352D1B', bonus: 'Guild Gold' },
  'research-archives': { icon: BookOpen, color: '#B399ED', background: '#2D2545', bonus: 'Player XP' },
  'loot-specialists': { icon: Package, color: '#72BD96', background: '#1B352C', bonus: 'Loot quantity' },
} as const;

export function GuildUpgradesTab(props: GuildViewProps) {
  return <div className="guild-v165-section-stack">
    <header className="guild-v165-section-heading"><div><h2>Guild Upgrades</h2><p>Collective bonuses applied to explorer missions and their rewards.</p></div><span className="guild-v165-feature-icon xp"><Sparkles size={22} /></span></header>
    <div className="guild-v165-upgrade-grid">{GUILD_UPGRADES.map((upgrade) => <GuildUpgradeCard key={upgrade.id} id={upgrade.id} {...props} />)}</div>
    {GUILD_UPGRADES.length === 0 && <EmptyState icon={Sparkles} title="No guild upgrades available" description="Guild upgrades will appear here when available." />}
  </div>;
}

function GuildUpgradeCard({ id, guild, gold, guildWriterActive, onUpgrade }: GuildViewProps & { id: GuildUpgradeId }) {
  const definition = GUILD_UPGRADES.find((upgrade) => upgrade.id === id);
  if (!definition) return null;
  const presentation = UPGRADE_PRESENTATION[id];
  const Icon = presentation.icon;
  const rank = guild.upgrades[id];
  const maxRank = definition.prices.length;
  const price = definition.prices[rank];
  const maxed = price === undefined || rank >= maxRank;
  const canAfford = !maxed && gold >= price;
  const reason = !guildWriterActive ? 'Another tab is managing guild missions.' : !canAfford && !maxed ? `Need ${formatExactNumber(price)} Gold.` : undefined;
  const currentBonus = getGuildUpgradeBonusPercent(id, guild.upgrades);
  const nextBonus = maxed ? currentBonus : getGuildUpgradeBonusPercent(id, { ...guild.upgrades, [id]: rank + 1 });
  return <article className="guild-v165-upgrade-card" style={{ '--upgrade-color': presentation.color, '--upgrade-background': presentation.background } as CSSProperties}>
    <header><span className="guild-v165-upgrade-icon"><Icon size={28} strokeWidth={1.7} /></span><div><h3>{definition.name}</h3><p>{definition.description}</p></div></header>
    <div className="guild-v165-upgrade-rank"><strong>Rank {rank} / {maxRank}</strong><div aria-label={`${rank} of ${maxRank} ranks`} className="guild-v165-upgrade-segments">{Array.from({ length: maxRank }, (_, index) => <i className={index < rank ? 'filled' : ''} key={index} />)}</div></div>
    <div className={`guild-v165-upgrade-bonus-grid${maxed ? ' is-maxed' : ''}`}>{maxed ? <div><span>Total bonus</span><strong>+{currentBonus}%</strong></div> : <><div><span>Current bonus</span><strong>+{currentBonus}%</strong></div><div><span>After upgrade</span><strong>+{nextBonus}%</strong></div><div><span>Gain</span><strong>+{nextBonus - currentBonus}%</strong></div></>}</div>
    <div className="guild-v165-upgrade-purchase">{maxed ? <span className="guild-v165-max-rank"><Sparkles size={15} />Max Rank</span> : <><span><Coins size={15} />Cost <strong>{formatExactNumber(price)} Gold</strong></span><Button disabled={!guildWriterActive || !canAfford} title={reason} onClick={() => onUpgrade(id)}>{canAfford ? 'Upgrade' : 'Not Enough Gold'}</Button></>}</div>
    {!maxed && !canAfford && <small className="guild-v165-action-reason">{reason}</small>}
    <span className="guild-v165-upgrade-type">{presentation.bonus}</span>
  </article>;
}
