import { useMemo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Anvil, Backpack, Compass, Coins, Sparkles, Store, Users } from 'lucide-react';
import { BLACKSMITH_MAX_RANK, BLACKSMITH_UNLOCK_DUNGEON_ID } from '../data/blacksmith';
import { DUNGEONS } from '../data/dungeons';
import { EQUIPMENT } from '../data/equipment';
import { GUILD_CREATION_COST, GUILD_CREATION_DUNGEON_ID } from '../data/guild';
import { LOOT_ITEMS } from '../data/loot';
import { TALENTS } from '../data/talents';
import type { GuildState } from '../game/models/guild';
import type { Inventory } from '../game/models/item';
import type { OwnedEquipment } from '../game/models/player';
import type { TalentBonuses } from '../game/formulas/stats';
import { adjustedLootSale } from '../game/formulas/stats';
import { isDungeonUnlocked } from '../game/models/dungeon';
import { getEffectiveEquipmentStat, getEquipmentTrophyRequirement, getEquipmentUpgradeCost, getEquipmentUpgradeRank, isUpgradeableEquipment } from '../game/systems/blacksmith/blacksmith';
import { getOpenGuildCapacity } from '../game/systems/guild/guild';
import { inventoryValue } from '../game/systems/inventory/inventory';
import { TownNavigationCard } from './TownNavigationCard';
import { formatCompactNumber, formatExactNumber } from '../utils/formatNumber';
import { ArtImage, PageContainer, ProgressBar, Tooltip } from './ui';

export type TownDestination = 'town' | 'exploration' | 'inventory' | 'merchant' | 'talents' | 'guild' | 'blacksmith';

function TownResource({ label, value, icon: Icon, tone, tooltipContent }: { label: string; value: number; icon: LucideIcon; tone: 'gold' | 'experience' | 'success'; tooltipContent?: string }) {
  const exact = `${formatExactNumber(value)} ${label}`;
  return <Tooltip content={tooltipContent ? <span style={{ whiteSpace: 'pre-line' }}>{tooltipContent}</span> : exact} label={exact} className={`town-resource-tooltip town-resource-${tone}`}><span className={`town-resource town-resource-${tone}`} aria-label={exact}><Icon size={16} aria-hidden="true" /><strong>{formatCompactNumber(value)}</strong><span>{label}</span></span></Tooltip>;
}

export function TownView({ completedDungeonIds, talentPoints, gold, inventory, ownedEquipment, equipmentUpgradeRanks, equippedWeaponId, equippedArmorId, unlockedTalents, guild, talentBonuses, blacksmithUnlocked, blacksmithCanUse, onNavigate }: {
  completedDungeonIds: readonly string[];
  talentPoints: number;
  gold: number;
  inventory: Inventory;
  ownedEquipment: OwnedEquipment[];
  equipmentUpgradeRanks: Readonly<Record<string, number>>;
  equippedWeaponId: string;
  equippedArmorId: string;
  unlockedTalents: readonly string[];
  guild: GuildState;
  talentBonuses: TalentBonuses;
  blacksmithUnlocked: boolean;
  blacksmithCanUse: boolean;
  onNavigate: (destination: TownDestination) => void;
}) {
  const completedCount = DUNGEONS.filter((dungeon) => completedDungeonIds.includes(dungeon.id)).length;
  const nextDungeon = DUNGEONS.find((dungeon) => !completedDungeonIds.includes(dungeon.id) && isDungeonUnlocked(dungeon, completedDungeonIds));
  const guildUnlocked = guild.founded || completedDungeonIds.includes(GUILD_CREATION_DUNGEON_ID);
  const guildRequirement = DUNGEONS.find((dungeon) => dungeon.id === GUILD_CREATION_DUNGEON_ID)?.name ?? GUILD_CREATION_DUNGEON_ID;
  const blacksmithRequirement = DUNGEONS.find((dungeon) => dungeon.id === BLACKSMITH_UNLOCK_DUNGEON_ID)?.name ?? BLACKSMITH_UNLOCK_DUNGEON_ID;
  const lootQuantity = inventory.reduce((total, entry) => total + entry.quantity, 0);
  const baseLootValue = inventoryValue(inventory, LOOT_ITEMS);
  const lootValue = adjustedLootSale(baseLootValue, talentBonuses.lootSaleIncrease);
  const unlockedAndUnowned = useMemo(() => {
    const ownedIds = new Set(ownedEquipment.map((entry) => entry.itemId));
    const currentStatBySlot = {
      weapon: EQUIPMENT.find((item) => item.id === equippedWeaponId),
      armor: EQUIPMENT.find((item) => item.id === equippedArmorId),
    };
    return EQUIPMENT.filter((item) => {
      if (item.purchasePrice === null || ownedIds.has(item.id) || (item.unlockDungeonId && !completedDungeonIds.includes(item.unlockDungeonId))) return false;
      if (gold < item.purchasePrice) return false;
      const currentItem = currentStatBySlot[item.slot];
      const currentStat = currentItem ? getEffectiveEquipmentStat(currentItem.statBonus, getEquipmentUpgradeRank(equipmentUpgradeRanks, currentItem.id)) : 0;
      return getEffectiveEquipmentStat(item.statBonus, getEquipmentUpgradeRank(equipmentUpgradeRanks, item.id)) > currentStat;
    }).length;
  }, [completedDungeonIds, equippedArmorId, equippedWeaponId, equipmentUpgradeRanks, gold, ownedEquipment]);
  const upgradeableCount = useMemo(() => {
    if (!blacksmithCanUse || !blacksmithUnlocked) return 0;
    return ownedEquipment.reduce((count, owned) => {
      const item = EQUIPMENT.find((definition) => definition.id === owned.itemId);
      if (!isUpgradeableEquipment(item)) return count;
      const rank = getEquipmentUpgradeRank(equipmentUpgradeRanks, item.id);
      if (rank >= BLACKSMITH_MAX_RANK) return count;
      const next = getEquipmentUpgradeCost(item, rank + 1);
      const trophy = getEquipmentTrophyRequirement(item.id);
      const trophyQuantity = trophy ? inventory.find((entry) => entry.itemId === trophy.trophyId)?.quantity ?? 0 : 0;
      return next && trophy && gold >= next.gold && trophyQuantity >= next.trophyCount ? count + 1 : count;
    }, 0);
  }, [blacksmithCanUse, blacksmithUnlocked, equipmentUpgradeRanks, gold, inventory, ownedEquipment]);
  const activeExplorers = guild.explorers.filter((explorer) => explorer.status === 'exploring').length;
  const guildCapacity = getOpenGuildCapacity(completedDungeonIds, guild.openRecruitmentSlots);
  const pendingGold = guild.explorers.reduce((total, explorer) => total + explorer.pending.netGold, 0);
  const pendingXp = guild.explorers.reduce((total, explorer) => total + explorer.pending.xp, 0);
  const pendingLoot = guild.explorers.flatMap((explorer) => explorer.pending.loot);
  const pendingBaseLootValue = inventoryValue(pendingLoot, LOOT_ITEMS);
  const pendingLootValue = adjustedLootSale(pendingBaseLootValue, talentBonuses.lootSaleIncrease);
  const saleBreakdown = (base: number, estimated: number) => `Base total value: ${formatExactNumber(base)} Gold${talentBonuses.lootSaleIncrease > 0 ? `\nSale value bonus: +${formatExactNumber(talentBonuses.lootSaleIncrease * 100)}%\nBonus value: ${formatExactNumber(estimated - base)} Gold` : ''}\nEstimated sale value: ${formatExactNumber(estimated)} Gold`;
  const pendingLootQuantity = pendingLoot.reduce((total, entry) => total + entry.quantity, 0);
  const guildHasRewards = pendingGold > 0 || pendingXp > 0 || pendingLootQuantity > 0;
  const openGuildSeats = Math.max(0, guildCapacity - guild.explorers.length);
  const purchasedTalentCount = unlockedTalents.filter((id) => TALENTS.some((talent) => talent.id === id)).length;
  return <PageContainer size="wide" className="town-dashboard">
    <header className="town-overview-banner"><ArtImage className="town-overview-art" category="town" assetId="overview" icon={Compass} alt="" objectFit="cover" loading="eager" fetchPriority="high" /><span className="town-overview-shade" aria-hidden="true" /><h1>Town</h1></header>
    <section className="town-dashboard-grid" aria-label="Town dashboard">
      <TownNavigationCard icon={Compass} title="Exploration" tone="gold" artAssetId="exploration" onClick={() => onNavigate('exploration')}>
        <span className="town-detail-line"><strong>{completedCount} / {DUNGEONS.length}</strong> dungeons completed</span>
        <ProgressBar value={completedCount} max={DUNGEONS.length} variant="generic" label="Dungeon completion" />
        <span className="town-detail-muted">{nextDungeon ? `Next: ${nextDungeon.name}` : 'All dungeons completed'}</span>
      </TownNavigationCard>

      <TownNavigationCard icon={Backpack} title="Inventory" tone="blue" artAssetId="inventory" onClick={() => onNavigate('inventory')}>
        <span className="town-detail-line"><strong>{lootQuantity}</strong> loot items</span>
        <TownResource label="estimated Gold value" value={lootValue} icon={Coins} tone="gold" tooltipContent={saleBreakdown(baseLootValue, lootValue)} />
      </TownNavigationCard>

      <TownNavigationCard icon={Store} title="Merchant" tone="gold" artAssetId="merchant" onClick={() => onNavigate('merchant')}>
        <span className="town-detail-line">{unlockedAndUnowned > 0 ? <><strong>{unlockedAndUnowned}</strong> affordable upgrades</> : 'No affordable upgrades'}</span>
      </TownNavigationCard>

      <TownNavigationCard icon={Sparkles} title="Talents" tone="purple" artAssetId="talents" onClick={() => onNavigate('talents')}>
        {purchasedTalentCount === TALENTS.length ? <span className="town-detail-line town-talents-completed">All talents unlocked</span> : <span className={`town-detail-line town-talent-points${talentPoints > 0 ? ' has-points' : ''}`}><strong>{talentPoints}</strong> talent point{talentPoints === 1 ? '' : 's'} available</span>}
        <span className="town-detail-muted">{purchasedTalentCount} / {TALENTS.length} talents unlocked</span>
        <ProgressBar value={purchasedTalentCount} max={TALENTS.length} variant="experience" label="Talent unlock progress" />
      </TownNavigationCard>

      <TownNavigationCard icon={Users} title="Explorer's Guild" tone="green" artAssetId="guild" locked={!guildUnlocked} lockMessage={!guildUnlocked ? `Requires ${guildRequirement}` : undefined} onClick={() => onNavigate('guild')}>
        {!guildUnlocked ? <><span className="town-detail-line">Foundation cost: <strong>{formatExactNumber(GUILD_CREATION_COST)} Gold</strong></span><span className="town-detail-muted">{gold >= GUILD_CREATION_COST ? 'You have enough Gold to found the Guild.' : 'Earn more Gold to found the Guild.'}</span></> : !guild.founded ? <><span className="town-detail-line">Guild available · Foundation <strong>{formatExactNumber(GUILD_CREATION_COST)} Gold</strong></span><span className={`town-detail-muted${gold >= GUILD_CREATION_COST ? ' is-ready' : ''}`}>{gold >= GUILD_CREATION_COST ? 'Ready to found' : 'Not enough Gold yet'}</span></> : <>
          <span className="town-detail-line"><strong>{activeExplorers} / {guild.explorers.length}</strong> active / recruited{openGuildSeats > 0 ? ` · ${openGuildSeats} seats open` : ''}</span>
          {guildHasRewards && <span className="town-guild-rewards-ready">Rewards Ready</span>}
          <span className="town-guild-pending"><TownResource label="Gold ready" value={pendingGold} icon={Coins} tone="gold" /><TownResource label="XP ready" value={pendingXp} icon={Sparkles} tone="experience" /><TownResource label="Loot value" value={pendingLootValue} icon={Backpack} tone="success" tooltipContent={saleBreakdown(pendingBaseLootValue, pendingLootValue)} /></span>
        </>}
      </TownNavigationCard>

      <TownNavigationCard icon={Anvil} title="Blacksmith" tone="orange" artAssetId="blacksmith" locked={!blacksmithUnlocked} disabled={!blacksmithUnlocked} lockMessage={`Requires ${blacksmithRequirement}`} onClick={() => onNavigate('blacksmith')}>
        {blacksmithUnlocked && <span className="town-detail-line">{upgradeableCount > 0 ? <><strong>{upgradeableCount}</strong> upgrade{upgradeableCount === 1 ? '' : 's'} available</> : 'No upgrades available'}</span>}
      </TownNavigationCard>
    </section>
  </PageContainer>;
}
