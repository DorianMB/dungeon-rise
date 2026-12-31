import { Coins, DoorOpen, FlaskConical, Skull, Sparkles, Trophy, Users } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { getRoomMonster, type ExpeditionState } from '../game/models/dungeon';
import type { Inventory } from '../game/models/item';
import { isDungeonUnlocked } from '../game/models/dungeon';
import { LootItemCard } from './LootItemCardView';
import { LOOT_ITEMS } from '../data/loot';
import { CONSUMABLES } from '../data/equipment';
import type { EconomySettlementReport } from '../game/models/economyAutomation';
import { getDungeonVisual } from './dungeonVisuals';
import { MONSTERS } from '../data/monsters';

export function ExpeditionSummaryView({ expedition, completedDungeonIds, loot, lootValue, economyReport, automationNotice, onReturn }: {
  expedition: ExpeditionState;
  completedDungeonIds: readonly string[];
  loot: Inventory;
  lootValue: number;
  economyReport: EconomySettlementReport | null;
  automationNotice: string | null;
  onReturn: () => void;
}) {
  const dungeon = DUNGEONS.find((entry) => entry.id === expedition.dungeonId);
  const title = expedition.result === 'completed' ? 'Dungeon Completed' : expedition.result === 'failed' ? 'Expedition Failed' : 'Expedition Retreated';
  const newUnlocks = expedition.result === 'completed' ? DUNGEONS.filter((entry) => entry.id !== expedition.dungeonId && entry.unlockRequirements.includes(expedition.dungeonId) && isDungeonUnlocked(entry, completedDungeonIds)) : [];
  const ResultIcon = expedition.result === 'completed' ? Trophy : expedition.result === 'failed' ? Skull : DoorOpen;
  const bossRoom = expedition.rooms.at(-1);
  const boss = bossRoom ? getRoomMonster(bossRoom, MONSTERS) : undefined;
  return <main className="expedition-summary-page">
    <section className={`expedition-summary expedition-summary-${expedition.result}`}>
      <div className="summary-result-icon"><ResultIcon size={30} /></div>
      <span className="summary-eyebrow">EXPEDITION REPORT</span>
      <h2>{title}</h2>
      <h3 className="summary-dungeon-name">{dungeon?.name ?? expedition.dungeonId}</h3>
      {expedition.result === 'completed' && <p className="summary-boss-victory"><Trophy size={17} />{boss?.name ?? 'Boss'} defeated. Dungeon completed.</p>}
      {automationNotice?.startsWith('Automatic retreat:') && <p className="automation-notice summary-automation-notice">{automationNotice}</p>}
      <div className="summary-stat-grid"><article><span>Rooms cleared</span><strong>{expedition.completedRooms}</strong></article><article><span>Monsters defeated</span><strong>{expedition.defeatedMonsters}</strong></article><article><span>Gold secured</span><strong>{expedition.securedGold}</strong></article><article><span>Gold lost</span><strong>{expedition.lostGold}</strong></article><article><span>XP earned</span><strong>{expedition.earnedXp}</strong></article><article><span>Active duration</span><strong>{(expedition.activeElapsedMs / 1000).toFixed(1)}s</strong></article></div>
      {newUnlocks.length > 0 && <div className="summary-unlocks"><strong>New Dungeon Unlocked</strong>{newUnlocks.map((entry) => { const visual = getDungeonVisual(entry.id); const Icon = visual.icon; return <article className="summary-unlock-card" key={entry.id}><span style={{ color: visual.accent, background: visual.background }}><Icon size={22} /></span><strong>{entry.name}</strong></article>; })}</div>}
      {loot.length > 0 && <section className="loot-list"><h3>{expedition.result === 'failed' ? 'Loot Lost' : 'Loot Secured'}</h3><div className="loot-card-row">{loot.map((entry) => { const item = LOOT_ITEMS.find((definition) => definition.id === entry.itemId); return item ? <LootItemCard key={entry.itemId} item={item} quantity={entry.quantity} variant="compact" /> : null; })}</div></section>}
      {loot.length === 0 && <p className="summary-empty-loot">No loot {expedition.result === 'failed' ? 'recovered' : 'collected'}.</p>}
      <p className="summary-loot-value">Total loot value: <strong>{lootValue} Gold</strong></p>
      {economyReport?.id === expedition.id && <AutomaticTransactions report={economyReport} />}
      <button className="summary-return-button" onClick={onReturn}><DoorOpen size={18} />Return to Town</button>
    </section>
  </main>;
}

function AutomaticTransactions({ report }: { report: EconomySettlementReport }) {
  const hasTransactions = report.guildClaimed || report.lootSold.length > 0 || report.potionsBought.length > 0;
  if (!hasTransactions) return null;
  return <section className="automatic-transactions" aria-labelledby="automatic-transactions-title">
    <h3 id="automatic-transactions-title"><Sparkles size={17} />Automatic Transactions</h3>
    {report.guildClaimed && <p><Users size={16} /><span>Guild rewards claimed: <strong>+{report.guildGold} Gold</strong>, <strong>+{report.guildXp} XP</strong>{report.guildLoot.length > 0 ? `, ${report.guildLoot.reduce((total, entry) => total + entry.quantity, 0)} loot` : ''}.</span></p>}
    {report.lootSold.length > 0 && <p><Coins size={16} /><span>Loot sold: {report.lootSold.map((entry) => `${LOOT_ITEMS.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×${entry.quantity}`).join(', ')} — <strong>+{report.lootSaleGold} Gold</strong>.</span></p>}
    {report.potionsBought.map((entry) => {
      const item = CONSUMABLES.find((definition) => definition.id === entry.itemId);
      return <p key={entry.itemId}><FlaskConical size={16} /><span>{item?.name ?? entry.itemId} purchased: <strong>×{entry.quantity}</strong>.</span></p>;
    })}
    {report.potionsBought.length > 0 && <p><Coins size={16} /><span>Total restock cost: <strong>{report.restockCost} Gold</strong>. Remaining Gold: <strong>{report.remainingGold}</strong>.</span></p>}
  </section>;
}
