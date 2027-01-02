import { AlertCircle, FlaskRound, Shield, Skull, Sparkles, Swords, Trophy } from 'lucide-react';
import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { CombatEvent, CombatSpeed, CombatantState, MonsterPassiveState } from '../../game/models/combat';
import type { EquipmentDefinition } from '../../game/models/item';
import { getEquipmentUpgradeRank, getEffectiveEquipmentStat } from '../../game/systems/blacksmith/blacksmith';
import type { MonsterCategory, MonsterPassiveDefinition } from '../../game/models/monster';
import type { CombatPrediction } from '../../game/models/automation';
import { MonsterPassiveView } from '../MonsterPassiveView';
import { CombatLog } from './CombatLog';
import { CombatantCard } from './CombatantCard';
import type { CombatVisualEffect } from './CombatantPortrait';
import { Tooltip } from '../ui/Tooltip';
import { ArtImage } from '../ui/ArtImage';

export function CombatView({ player, enemy, playerLevel, weaponName, armorName, weapon, armor, equipmentRanks, monsterId, monsterName, monsterCategory, showBossIntro = false, playerIcon, monsterIcon, monsterColor, monsterGoldReward, monsterXpReward, playerAttack, enemyAttackTone, enemyIntervalTone, speed, playerEffect, enemyEffect, enemyPassives, status, logEvents, logTruncated, attackBonus, defenseBonus, automationArmed, showAutomationControl = true, autoRetreatHp, hpRetreatThreshold, avoidPredictedDefeat, automationFeedback, prediction, onStopAutomation }: {
  player: CombatantState; enemy: CombatantState; playerLevel: number; weaponName: string; armorName: string; weapon?: EquipmentDefinition; armor?: EquipmentDefinition; equipmentRanks: Readonly<Record<string, number>>; monsterId: string; monsterName: string; monsterCategory?: MonsterCategory; showBossIntro?: boolean; playerIcon: LucideIcon; monsterIcon: LucideIcon; monsterColor?: string; monsterGoldReward: number; monsterXpReward: number; playerAttack?: number; enemyAttackTone?: string; enemyIntervalTone?: string;
  speed: CombatSpeed; playerEffect: CombatVisualEffect | null; enemyEffect: CombatVisualEffect | null;
  enemyPassives: readonly { ability: MonsterPassiveDefinition; state?: MonsterPassiveState }[];
  status: 'idle' | 'running' | 'victory' | 'defeat'; logEvents: readonly CombatEvent[]; logTruncated: boolean; attackBonus: number; defenseBonus: number;
  automationArmed: boolean; autoRetreatHp: boolean; hpRetreatThreshold: number; avoidPredictedDefeat: boolean;
  showAutomationControl?: boolean;
  automationFeedback: readonly string[]; prediction: { roomIndex: number; value: CombatPrediction } | null;
  onStopAutomation: () => void;
}) {
  const [expandedCombatant, setExpandedCombatant] = useState<'player' | 'enemy' | null>(null);
  return <div className="combat-view">
    {showBossIntro && monsterCategory === 'boss' && <div className="combat-boss-intro" aria-hidden="true"><Trophy size={18} />Boss Encounter · {monsterName}</div>}
    <main className="combat-arena">
      <CombatantCard title="Explorer" subtitle={`Level ${playerLevel}`} variant="player" icon={playerIcon} artCategory="portraits" artAssetId="player" health={player.currentHp} maxHealth={player.stats.maxHp} attack={playerAttack ?? player.stats.attack} displayAttackBonus={(playerAttack ?? player.stats.attack) - player.stats.attack} defense={player.stats.defense} interval={player.stats.attackIntervalMs} progress={player.attackProgressMs / player.stats.attackIntervalMs} remainingMs={Math.max(0, player.stats.attackIntervalMs - player.attackProgressMs)} effect={playerEffect} defeated={status === 'defeat'} speed={speed} liveCombat={status !== 'idle'} expanded={expandedCombatant === 'player'} onToggleExpanded={() => setExpandedCombatant((current) => current === 'player' ? null : 'player')}>
        {weapon && <Tooltip variant="item" label={`${weaponName}, ${getEffectiveEquipmentStat(weapon.statBonus, getEquipmentUpgradeRank(equipmentRanks, weapon.id))} Attack`} content={<div className="combat-equipment-tooltip"><ArtImage category="equipment" assetId={weapon.id} icon={Swords} alt="" iconSize={34} /><strong>{weaponName}</strong><span>Weapon · Base {weapon.statBonus} Attack</span><span>Forge Rank +{getEquipmentUpgradeRank(equipmentRanks, weapon.id)}</span><b>{getEffectiveEquipmentStat(weapon.statBonus, getEquipmentUpgradeRank(equipmentRanks, weapon.id))} effective Attack</b></div>}><p className="combat-equipped-item"><ArtImage category="equipment" assetId={weapon.id} icon={Swords} alt="" iconSize={22} />{weaponName}<small>{getEffectiveEquipmentStat(weapon.statBonus, getEquipmentUpgradeRank(equipmentRanks, weapon.id))} ATK</small></p></Tooltip>}
        {armor && <Tooltip variant="item" label={`${armorName}, ${getEffectiveEquipmentStat(armor.statBonus, getEquipmentUpgradeRank(equipmentRanks, armor.id))} Defense`} content={<div className="combat-equipment-tooltip"><ArtImage category="equipment" assetId={armor.id} icon={Shield} alt="" iconSize={34} /><strong>{armorName}</strong><span>Armor · Base {armor.statBonus} Defense</span><span>Forge Rank +{getEquipmentUpgradeRank(equipmentRanks, armor.id)}</span><b>{getEffectiveEquipmentStat(armor.statBonus, getEquipmentUpgradeRank(equipmentRanks, armor.id))} effective Defense</b></div>}><p className="combat-equipped-item"><ArtImage category="equipment" assetId={armor.id} icon={Shield} alt="" iconSize={22} />{armorName}<small>{getEffectiveEquipmentStat(armor.statBonus, getEquipmentUpgradeRank(equipmentRanks, armor.id))} DEF</small></p></Tooltip>}
        {(attackBonus > 0 || defenseBonus > 0) && <p>{attackBonus > 0 && <span><Swords size={15} />+{attackBonus} Attack</span>}{defenseBonus > 0 && <span><Shield size={15} />+{defenseBonus} Defense</span>}</p>}
      </CombatantCard>
      <div className="combat-clash" aria-hidden="true"><Swords size={30} /></div>
      <CombatantCard title={monsterName} category={monsterCategory} variant="enemy" icon={monsterIcon} artCategory="monsters" artAssetId={monsterId} portraitColor={monsterColor} health={enemy.currentHp} maxHealth={enemy.stats.maxHp} attack={enemy.stats.attack} defense={enemy.stats.defense} interval={enemy.stats.attackIntervalMs} progress={enemy.attackProgressMs / enemy.stats.attackIntervalMs} remainingMs={Math.max(0, enemy.stats.attackIntervalMs - enemy.attackProgressMs)} effect={enemyEffect} defeated={status === 'victory'} speed={speed} liveCombat={status !== 'idle'} attackTone={enemyAttackTone} intervalTone={enemyIntervalTone} expanded={expandedCombatant === 'enemy'} onToggleExpanded={() => setExpandedCombatant((current) => current === 'enemy' ? null : 'enemy')} passive={enemyPassives.map(({ ability, state }, index) => <MonsterPassiveView compact key={ability.id} ability={ability} state={state} showHeading={index === 0} />)}>
        <p><Swords size={16} className="tone-gold" />{monsterGoldReward} Gold</p><p><Sparkles size={16} className="tone-xp" />{monsterXpReward} XP</p>
      </CombatantCard>
    </main>
    <section className={`combat-status-bar ${automationArmed ? 'is-automated' : ''}`}>
      <p className={`combat-state combat-state-${status}`}>{status === 'victory' ? <><Trophy size={18} />Room Victory</> : status === 'defeat' ? <><Skull size={18} />Expedition Failed</> : <><Swords size={18} />Combat in progress</>}</p>
      {automationArmed && <><div className="combat-automation-rules">{autoRetreatHp && <span>Retreat at {hpRetreatThreshold}% HP</span>}{avoidPredictedDefeat && <span>Avoid predicted defeat</span>}</div>{showAutomationControl && <button type="button" className="combat-stop-button" onClick={onStopAutomation}><AlertCircle size={16} />Switch to manual</button>}</>}
    </section>
    {automationFeedback.length > 0 && <div className="combat-feedback" aria-live="polite">{automationFeedback.map((message, index) => <p key={`${message}-${index}`}><FlaskRound size={15} />{message}</p>)}</div>}
    {prediction && <p className={`combat-prediction prediction-${prediction.value.status}`}>{prediction.value.status === 'victory' ? 'Predicted Victory' : prediction.value.status === 'defeat' ? 'Predicted Defeat' : `Prediction Unavailable: ${prediction.value.reason}`}</p>}
    <CombatLog events={logEvents} enemyId={enemy.id} truncated={logTruncated} />
  </div>;
}
