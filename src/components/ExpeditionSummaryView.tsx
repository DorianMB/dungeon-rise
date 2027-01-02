import { Coins, Compass, DoorOpen, FlaskConical, PackageOpen, Skull, Sparkles, Trophy, Users } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { getRoomMonster, isDungeonUnlocked, type ExpeditionState } from '../game/models/dungeon';
import type { Inventory } from '../game/models/item';
import { LootItemCard } from './LootItemCardView';
import { LOOT_ITEMS } from '../data/loot';
import { CONSUMABLES } from '../data/equipment';
import type { EconomySettlementReport } from '../game/models/economyAutomation';
import { getDungeonVisual } from './dungeonVisuals';
import { MONSTERS } from '../data/monsters';
import { inventoryValue } from '../game/systems/inventory/inventory';
import { CompactValue } from './ui';

export function ExpeditionSummaryView({ expedition, previouslyCompletedDungeonIds, completedDungeonIds, loot, lootValue, economyReport, automationNotice, onReturnToExploration }: {
  expedition: ExpeditionState; previouslyCompletedDungeonIds: readonly string[]; completedDungeonIds: readonly string[]; loot: Inventory; lootValue: number;
  economyReport: EconomySettlementReport | null; automationNotice: string | null; onReturnToExploration: () => void;
}) {
  const dungeon = DUNGEONS.find((entry) => entry.id === expedition.dungeonId);
  const title = expedition.result === 'completed' ? 'Dungeon Completed' : expedition.result === 'failed' ? 'Expedition Failed' : 'Expedition Retreated';
  const ResultIcon = expedition.result === 'completed' ? Trophy : expedition.result === 'failed' ? Skull : DoorOpen;
  const newlyUnlocked = expedition.result === 'completed' ? DUNGEONS.filter((entry) => !isDungeonUnlocked(entry, previouslyCompletedDungeonIds) && isDungeonUnlocked(entry, completedDungeonIds)) : [];
  const baseLootValue = inventoryValue(loot, LOOT_ITEMS);
  const bossRoom = expedition.rooms.at(-1);
  const boss = bossRoom ? getRoomMonster(bossRoom, MONSTERS) : undefined;
  const transactionIncludesLootSale = economyReport?.id === expedition.id && economyReport.lootSold.length > 0;
  return <main className="expedition-summary-page"><section className={`expedition-summary expedition-summary-${expedition.result}`}>
    <header className="expedition-summary-heading"><span className="summary-result-icon"><ResultIcon size={36} /></span><h1>{title}</h1><p className="summary-dungeon-name">{dungeon?.name ?? expedition.dungeonId}</p><span className="summary-room-count">{expedition.completedRooms} / {expedition.rooms.length} rooms cleared</span></header>
    {expedition.result === 'completed' && <p className="summary-boss-victory"><Trophy size={17} />{boss?.name ?? 'Boss'} defeated. Dungeon completed.</p>}
    {automationNotice?.startsWith('Automatic retreat:') && <p className="automation-notice summary-automation-notice">{automationNotice}</p>}

    <section className="summary-rewards" aria-label="Expedition rewards"><article className="reward-gold"><Coins size={26} /><strong>{expedition.result === 'failed' ? expedition.lostGold : expedition.securedGold}</strong><span>{expedition.result === 'failed' ? 'Gold Lost' : 'Gold Secured'}</span></article><article className="reward-xp"><Sparkles size={26} /><strong>{expedition.earnedXp}</strong><span>XP Earned</span><small>XP is retained after defeat.</small></article><article className="reward-loot"><PackageOpen size={26} /><strong><CompactValue value={lootValue} unit="Gold" label="Estimated loot sale value" /></strong><span>Loot Value</span>{baseLootValue !== lootValue && <small>Talent-adjusted · base value {baseLootValue} Gold</small>}</article></section>
    <div className="summary-secondary-stats"><span><strong>{expedition.defeatedMonsters}</strong> monsters defeated</span><i aria-hidden="true" /><span><strong>{(expedition.activeElapsedMs / 1000).toFixed(1)}s</strong> expedition duration</span></div>

    {newlyUnlocked.length > 0 && <section className="summary-unlocks"><header><Sparkles size={18} /><h2>New Dungeon Unlocked</h2></header><div>{newlyUnlocked.map((entry) => { const visual = getDungeonVisual(entry.id); const Icon = visual.icon; return <article className="summary-unlock-card" key={entry.id}><span style={{ color: visual.accent, background: visual.background }}><Icon size={23} /></span><strong>{entry.name}</strong></article>; })}</div></section>}

    <section className="summary-loot-section"><header><div><h2>{expedition.result === 'failed' ? 'Loot Lost' : 'Loot Secured'}</h2><p>{transactionIncludesLootSale ? 'Expedition loot before the completed automatic sales listed below.' : expedition.result === 'failed' ? 'These rewards were lost when the expedition ended.' : 'Recovered during this expedition.'}</p></div><strong><CompactValue value={lootValue} unit="Gold" label="Estimated loot sale value" /> <small>{baseLootValue !== lootValue ? 'Talent-adjusted value' : 'Gold value'}</small></strong></header>
      {loot.length > 0 ? <div className="summary-loot-grid">{loot.map((entry) => { const item = LOOT_ITEMS.find((definition) => definition.id === entry.itemId); return item ? <LootItemCard key={entry.itemId} item={item} quantity={entry.quantity} /> : null; })}</div> : <p className="summary-empty-loot">No loot {expedition.result === 'failed' ? 'was recovered' : 'was collected'}.</p>}
    </section>
    {economyReport?.id === expedition.id && <AutomaticTransactions report={economyReport} />}
    <div className="summary-return-sticky"><button type="button" className="summary-return-button" onClick={onReturnToExploration}><Compass size={19} />Return to Exploration</button></div>
  </section></main>;
}

function AutomaticTransactions({ report }: { report: EconomySettlementReport }) {
  const hasTransactions = report.guildClaimed || report.lootSold.length > 0 || report.potionsBought.length > 0;
  if (!hasTransactions) return null;
  const summaryParts = [report.guildClaimed ? `+${report.guildGold} Gold · +${report.guildXp} XP from Guild` : null, report.lootSold.length > 0 ? `+${report.lootSaleGold} Gold from sales` : null, report.potionsBought.length > 0 ? `−${report.restockCost} Gold expenses` : null].filter((part): part is string => part !== null);
  return <details className="automatic-transactions"><summary><span><strong>Automatic Transactions</strong><small>{summaryParts.join(' · ')}</small></span><span className="transactions-toggle">View details</span></summary><div className="automatic-transactions-content">
    {report.guildClaimed && <article className="transaction-row transaction-guild"><span className="transaction-icon"><Users size={20} /></span><div className="transaction-copy"><strong>Guild rewards claimed</strong><small>{report.guildLoot.reduce((total, entry) => total + entry.quantity, 0)} loot items collected</small>{report.guildLoot.length > 0 && <details><summary>View guild loot</summary><span>{report.guildLoot.map((entry) => `${LOOT_ITEMS.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×${entry.quantity}`).join(', ')}</span></details>}</div><div className="transaction-values"><strong>+{report.guildGold} Gold</strong><strong>+{report.guildXp} XP</strong></div></article>}
    {report.lootSold.length > 0 && <article className="transaction-row transaction-sale"><span className="transaction-icon"><Coins size={20} /></span><div className="transaction-copy"><strong>Loot sold</strong><small>{report.lootSold.reduce((total, entry) => total + entry.quantity, 0)} items sold</small><details><summary>View sold items</summary><span>{report.lootSold.map((entry) => `${LOOT_ITEMS.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×${entry.quantity}`).join(', ')}</span></details></div><div className="transaction-values"><strong>+{report.lootSaleGold} Gold</strong></div></article>}
    {report.potionsBought.length > 0 && <article className="transaction-row transaction-purchase"><span className="transaction-icon"><FlaskConical size={20} /></span><div className="transaction-copy"><strong>Potions purchased</strong><small>{report.potionsBought.map((entry) => `${CONSUMABLES.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×${entry.quantity}`).join(', ')}</small><details><summary>View purchases</summary><span>{report.potionsBought.map((entry) => `${CONSUMABLES.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×${entry.quantity}`).join(', ')}</span></details></div><div className="transaction-values expense"><strong>−{report.restockCost} Gold</strong></div></article>}
  </div></details>;
}
