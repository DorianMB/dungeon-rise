import { useMemo, useSyncExternalStore } from 'react';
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
import { formatExactNumber } from '../utils/formatNumber';
import { getTownArtAsset, subscribeArtAssetChanges } from '../data/artAssets';
import { ArtImage, PageContainer, ProgressBar } from './ui';

export type TownDestination = 'town' | 'exploration' | 'inventory' | 'merchant' | 'talents' | 'guild' | 'blacksmith';

function TownResource({ label, value, icon: Icon, tone }: { label: string; value: number; icon: LucideIcon; tone: 'gold' | 'experience' | 'success' }) {
  return <span className={`town-resource town-resource-${tone}`}><Icon size={16} aria-hidden="true" /><strong>{formatExactNumber(value)}</strong><span>{label}</span></span>;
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
  const townOverview = useSyncExternalStore(subscribeArtAssetChanges, () => getTownArtAsset('overview'), () => undefined);
  const completedCount = DUNGEONS.filter((dungeon) => completedDungeonIds.includes(dungeon.id)).length;
  const nextDungeon = DUNGEONS.find((dungeon) => !completedDungeonIds.includes(dungeon.id) && isDungeonUnlocked(dungeon, completedDungeonIds));
  const guildUnlocked = guild.founded || completedDungeonIds.includes(GUILD_CREATION_DUNGEON_ID);
  const guildRequirement = DUNGEONS.find((dungeon) => dungeon.id === GUILD_CREATION_DUNGEON_ID)?.name ?? GUILD_CREATION_DUNGEON_ID;
  const blacksmithRequirement = DUNGEONS.find((dungeon) => dungeon.id === BLACKSMITH_UNLOCK_DUNGEON_ID)?.name ?? BLACKSMITH_UNLOCK_DUNGEON_ID;
  const lootQuantity = inventory.reduce((total, entry) => total + entry.quantity, 0);
  const lootValue = adjustedLootSale(inventoryValue(inventory, LOOT_ITEMS), talentBonuses.lootSaleIncrease);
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
  const idleExplorers = guild.explorers.filter((explorer) => explorer.status === 'idle').length;
  const guildCapacity = getOpenGuildCapacity(completedDungeonIds, guild.openRecruitmentSlots);
  const pendingGold = guild.explorers.reduce((total, explorer) => total + explorer.pending.netGold, 0);
  const pendingXp = guild.explorers.reduce((total, explorer) => total + explorer.pending.xp, 0);
  const pendingLoot = guild.explorers.flatMap((explorer) => explorer.pending.loot);
  const pendingLootValue = adjustedLootSale(inventoryValue(pendingLoot, LOOT_ITEMS), talentBonuses.lootSaleIncrease);
  const purchasedTalentCount = unlockedTalents.filter((id) => TALENTS.some((talent) => talent.id === id)).length;
  return <PageContainer size="wide" className="town-dashboard">
    <header className="town-dashboard-header"><span className="town-dashboard-eyebrow">WELCOME BACK</span><h1>Town</h1><p>Your guild, gear, and next expedition at a glance.</p></header>
    {townOverview && <ArtImage className="town-overview-banner" category="town" assetId="overview" icon={Compass} alt="Town overview" objectFit="cover" />}
    <section className="town-dashboard-grid" aria-label="Town dashboard">
      <TownNavigationCard wide icon={Compass} title="Exploration" tone="gold" artAssetId="exploration" onClick={() => onNavigate('exploration')}>
        <span className="town-detail-line"><strong>{completedCount} / {DUNGEONS.length}</strong> dungeons completed</span>
        <ProgressBar value={completedCount} max={DUNGEONS.length} variant="generic" label="Dungeon completion" />
        <span className="town-detail-muted">{nextDungeon ? `Next dungeon: ${nextDungeon.name}` : 'All dungeons completed'}</span>
      </TownNavigationCard>

      <TownNavigationCard icon={Backpack} title="Inventory" tone="blue" artAssetId="inventory" onClick={() => onNavigate('inventory')}>
        <span className="town-detail-line"><strong>{lootQuantity}</strong> loot items</span>
        <TownResource label="loot value" value={lootValue} icon={Coins} tone="gold" />
      </TownNavigationCard>

      <TownNavigationCard icon={Store} title="Merchant" tone="gold" artAssetId="merchant" onClick={() => onNavigate('merchant')}>
        <span className="town-detail-line"><strong>{unlockedAndUnowned}</strong> affordable upgrades</span>
        <span className="town-detail-muted">Compared with your equipped gear</span>
      </TownNavigationCard>

      <TownNavigationCard icon={Anvil} title="Blacksmith" tone="orange" artAssetId="blacksmith" locked={!blacksmithUnlocked} disabled={!blacksmithUnlocked} lockMessage={`Complete ${blacksmithRequirement}`} onClick={() => onNavigate('blacksmith')}>
        {blacksmithUnlocked ? <><span className="town-detail-line"><strong>{upgradeableCount}</strong> upgrade{upgradeableCount === 1 ? '' : 's'} available</span>{upgradeableCount === 0 && <span className="town-detail-muted">No upgrades available</span>}</> : <span className="town-detail-muted">Unlock equipment upgrades after your first major victory.</span>}
      </TownNavigationCard>

      <TownNavigationCard icon={Sparkles} title="Talents" tone="purple" artAssetId="talents" onClick={() => onNavigate('talents')}>
        <span className="town-detail-line town-talent-points"><strong>{talentPoints}</strong> talent point{talentPoints === 1 ? '' : 's'} available</span>
        <span className="town-detail-muted">{purchasedTalentCount} / {TALENTS.length} talents unlocked</span>
        <ProgressBar value={purchasedTalentCount} max={TALENTS.length} variant="experience" label="Talent unlock progress" />
      </TownNavigationCard>

      <TownNavigationCard wide icon={Users} title="Explorer's Guild" tone="green" artAssetId="guild" locked={!guildUnlocked} lockMessage={!guildUnlocked ? `Complete ${guildRequirement} · Foundation ${new Intl.NumberFormat('en-US').format(GUILD_CREATION_COST)} Gold` : undefined} onClick={() => onNavigate('guild')}>
        {!guildUnlocked ? <span className="town-detail-line">Foundation costs {new Intl.NumberFormat('en-US').format(GUILD_CREATION_COST)} Gold. {gold >= GUILD_CREATION_COST ? 'You have enough Gold.' : 'More Gold is required.'}</span> : !guild.founded ? <span className="town-detail-line">Guild available · Foundation {new Intl.NumberFormat('en-US').format(GUILD_CREATION_COST)} Gold · {gold >= GUILD_CREATION_COST ? 'Ready to found' : 'Not enough Gold yet'}</span> : <>
          <span className="town-detail-line"><strong>{activeExplorers} / {guild.explorers.length}</strong> explorers active{guildCapacity > guild.explorers.length ? ` · ${guildCapacity} seats open` : ''}</span>
          {idleExplorers > 0 && <span className="town-detail-muted">{idleExplorers} explorer{idleExplorers === 1 ? '' : 's'} idle</span>}
          <span className="town-guild-pending"><TownResource label="Gold ready" value={pendingGold} icon={Coins} tone="gold" /><TownResource label="XP ready" value={pendingXp} icon={Sparkles} tone="experience" /><TownResource label="Loot value" value={pendingLootValue} icon={Backpack} tone="success" /></span>
        </>}
      </TownNavigationCard>
    </section>
  </PageContainer>;
}
