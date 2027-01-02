import { useMemo, useState } from 'react';
import { CheckCircle, HeartPlus, PackageOpen } from 'lucide-react';
import type { CombatPrediction } from '../../game/models/automation';
import type { ExpeditionState } from '../../game/models/dungeon';
import { getRoomMonster } from '../../game/models/dungeon';
import { MONSTERS } from '../../data/monsters';
import { EQUIPMENT } from '../../data/equipment';
import { PLAYER } from '../../data/player';
import { LOOT_ITEMS } from '../../data/loot';
import { TALENTS } from '../../data/talents';
import { adjustedLootSale, calculatePlayerStats } from '../../game/formulas/stats';
import { getTalentBonuses } from '../../game/systems/progression/progression';
import { inventoryValue } from '../../game/systems/inventory/inventory';
import { useExpeditionStore } from '../../stores/expeditionStore';
import { ExpeditionResources } from './ExpeditionResources';
import { ExpeditionLootPanel } from './ExpeditionLootPanel';
import { NextEncounterCard } from './NextEncounterCard';
import { ExpeditionConsumables } from './ExpeditionConsumables';
import { ExpeditionActionBar } from './ExpeditionActionBar';
import { LootItemCard } from '../LootItemCardView';
import type { CombatLogSnapshot } from '../../game/models/combat';
import { CombatLog } from '../combat/CombatLog';

export function ExpeditionIntermission({ expedition, automationArmed, automationNotice, automationFeedback, automationTransitionInFlight, automationPrediction, automationTransitionDueAt, lastCombatLog, onContinue, onReturn }: {
  expedition: ExpeditionState; automationArmed: boolean; automationNotice: string | null; automationFeedback: string[];
  automationTransitionInFlight: boolean; automationPrediction: { roomIndex: number; prediction: CombatPrediction } | null; automationTransitionDueAt: number | null; lastCombatLog: CombatLogSnapshot | null;
  onContinue: () => void; onReturn: () => void;
}) {
  const unlockedTalents = useExpeditionStore((state) => state.unlockedTalents);
  const equippedWeaponId = useExpeditionStore((state) => state.equippedWeaponId);
  const equippedArmorId = useExpeditionStore((state) => state.equippedArmorId);
  const equipmentUpgradeRanks = useExpeditionStore((state) => state.equipmentUpgradeRanks);
  const consumables = useExpeditionStore((state) => state.consumables);
  const xpRemainder = useExpeditionStore((state) => state.xpRemainder);
  const useConsumable = useExpeditionStore((state) => state.useConsumable);
  const [useMessage, setUseMessage] = useState<string | null>(null);
  const bonuses = useMemo(() => getTalentBonuses(unlockedTalents, TALENTS), [unlockedTalents]);
  const stats = calculatePlayerStats(PLAYER.baseStats, { ...PLAYER.initialState, equippedWeaponId, equippedArmorId }, EQUIPMENT, bonuses, { attack: expedition.temporaryAttackBonus, defense: expedition.temporaryDefenseBonus }, equipmentUpgradeRanks, expedition.talismanBonuses);
  const previous = expedition.rooms[expedition.currentRoomIndex];
  const next = expedition.rooms[expedition.currentRoomIndex + 1];
  const previousMonster = getRoomMonster(previous, MONSTERS);
  const nextPrediction = automationPrediction?.roomIndex === expedition.currentRoomIndex + 1 ? automationPrediction.prediction : null;
  const secondsUntilAction = automationTransitionDueAt === null ? 0 : Math.max(0, (automationTransitionDueAt - performance.now()) / 1000);
  const lootValue = adjustedLootSale(inventoryValue(expedition.loot, LOOT_ITEMS), bonuses.lootSaleIncrease);
  const treasure = previous.type === 'treasure';
  const handleUse = (itemId: string) => {
    const result = useConsumable(itemId);
    if (result.ok) setUseMessage(result.kind === 'healed' ? `Restored ${result.amount} HP` : `${result.stat === 'attack' ? 'Attack' : 'Defense'} Boost active: +${result.amount}`);
    else setUseMessage(result.reason === 'full-health' ? 'Health is already full.' : result.reason === 'already-active' ? 'This effect is already active.' : 'This consumable is unavailable.');
  };
  return <section className="expedition-intermission">
    <section className={`intermission-result ${treasure ? 'is-treasure' : previous.type === 'miniboss' ? 'is-miniboss' : ''}`}>
      <CheckCircle className="intermission-result-icon" size={28} aria-hidden="true" />
      <div className="intermission-result-body"><h2>{treasure ? 'Treasure Found' : previous.type === 'miniboss' ? 'Miniboss Defeated' : 'Room Cleared!'}</h2><p>{treasure ? `Treasure Room · +${expedition.currentRoomGoldReward} Gold` : `${previousMonster?.name ?? 'Monster'} defeated · +${expedition.currentRoomGoldReward} Gold · +${expedition.currentRoomXpReward} XP`}</p>{expedition.roomHealingMessages.map((message) => <p className="room-healing-message" key={message}><HeartPlus size={15} />{message}</p>)}</div>
    </section>

    <ExpeditionResources health={expedition.currentHp} maxHealth={stats.maxHp} gold={expedition.temporaryGold} xp={expedition.earnedXp} lootValue={lootValue} />

    {lastCombatLog && lastCombatLog.expeditionId === expedition.id && lastCombatLog.roomIndex === expedition.currentRoomIndex && !treasure && <CombatLog key={`${expedition.id}-${expedition.currentRoomIndex}`} title="Last Combat Log" subtitle={lastCombatLog.enemyName} events={lastCombatLog.events} enemyId={lastCombatLog.enemyId} truncated={lastCombatLog.truncated} />}

    {next && <NextEncounterCard room={next} dungeonId={expedition.dungeonId} monster={getRoomMonster(next, MONSTERS)} bonuses={bonuses} talismanBonuses={expedition.talismanBonuses} goldRemainder={expedition.goldRemainder} xpRemainder={xpRemainder} />}

    {expedition.currentRoomLoot.length > 0 && <section className="intermission-loot-found"><header><PackageOpen size={19} /><h2>Loot Found</h2></header><div>{expedition.currentRoomLoot.map((entry) => { const item = LOOT_ITEMS.find((definition) => definition.id === entry.itemId); return item ? <LootItemCard key={entry.itemId} item={item} quantity={entry.quantity} /> : null; })}</div></section>}

    <ExpeditionLootPanel items={expedition.loot} value={lootValue} baseValue={inventoryValue(expedition.loot, LOOT_ITEMS)} />

    <ExpeditionConsumables owned={consumables} currentHp={expedition.currentHp} maxHp={stats.maxHp} attackBonus={expedition.temporaryAttackBonus} defenseBonus={expedition.temporaryDefenseBonus} potionHealing={bonuses.potionHealing} potionHealingRatio={expedition.talismanBonuses.potionHealing} disabled={automationTransitionInFlight || expedition.currentHp <= 0} message={useMessage} onUse={handleUse} secondsUntilAction={automationArmed ? secondsUntilAction : null} />
    {automationNotice && <p className="automation-notice" role="status">{automationNotice}</p>}
    {automationFeedback.length > 0 && <div className="automation-feedback-list" aria-live="polite">{automationFeedback.map((message, index) => <p className="automation-feedback" key={`${message}-${index}`}>{message}</p>)}</div>}
    {nextPrediction && <p className={`prediction-label prediction-${nextPrediction.status}`}>{nextPrediction.status === 'victory' ? 'Predicted Victory' : nextPrediction.status === 'defeat' ? 'Predicted Defeat' : `Prediction Unavailable: ${nextPrediction.reason}`}</p>}
    <ExpeditionActionBar key={`${expedition.id}-${expedition.currentRoomIndex}`} disabled={automationTransitionInFlight} onReturn={onReturn} onContinue={onContinue} />
  </section>;
}
