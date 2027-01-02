import { AlertCircle, FlaskRound, Shield, Skull, Sparkles, Swords, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CombatEvent, CombatSpeed, CombatantState, MonsterPassiveState } from '../../game/models/combat';
import type { MonsterCategory, MonsterPassiveDefinition } from '../../game/models/monster';
import type { CombatPrediction } from '../../game/models/automation';
import { CombatSpeedSelector } from '../CombatSpeedSelector';
import { MonsterPassiveView } from '../MonsterPassiveView';
import { CombatLog } from './CombatLog';
import { CombatantCard } from './CombatantCard';
import type { CombatVisualEffect } from './CombatantPortrait';

export function CombatView({ player, enemy, playerLevel, weaponName, armorName, monsterId, monsterName, monsterCategory, playerIcon, monsterIcon, monsterColor, monsterGoldReward, monsterXpReward, playerAttack, enemyAttackTone, enemyIntervalTone, speed, availableSpeeds, playerEffect, enemyEffect, enemyPassives, status, events, attackBonus, defenseBonus, automationArmed, repeatSessionActive, autoRetreatHp, hpRetreatThreshold, avoidPredictedDefeat, automationFeedback, prediction, onSpeedChange, onStopAutomation }: {
  player: CombatantState; enemy: CombatantState; playerLevel: number; weaponName: string; armorName: string; monsterId: string; monsterName: string; monsterCategory?: MonsterCategory; playerIcon: LucideIcon; monsterIcon: LucideIcon; monsterColor?: string; monsterGoldReward: number; monsterXpReward: number; playerAttack?: number; enemyAttackTone?: string; enemyIntervalTone?: string;
  speed: CombatSpeed; availableSpeeds: readonly CombatSpeed[]; playerEffect: CombatVisualEffect | null; enemyEffect: CombatVisualEffect | null;
  enemyPassives: readonly { ability: MonsterPassiveDefinition; state?: MonsterPassiveState }[];
  status: 'idle' | 'running' | 'victory' | 'defeat'; events: readonly CombatEvent[]; attackBonus: number; defenseBonus: number;
  automationArmed: boolean; repeatSessionActive: boolean; autoRetreatHp: boolean; hpRetreatThreshold: number; avoidPredictedDefeat: boolean;
  automationFeedback: readonly string[]; prediction: { roomIndex: number; value: CombatPrediction } | null;
  onSpeedChange: (speed: CombatSpeed) => void; onStopAutomation: () => void;
}) {
  const mode = repeatSessionActive ? 'Repeat Session' : automationArmed ? 'Automated' : 'Manual';
  return <div className="combat-view">
    <CombatSpeedSelector speed={speed} availableSpeeds={availableSpeeds} onSelect={onSpeedChange} />
    <main className="combat-arena">
      <CombatantCard title="Explorer" subtitle={`Level ${playerLevel}`} variant="player" icon={playerIcon} artCategory="portraits" artAssetId="player" health={player.currentHp} maxHealth={player.stats.maxHp} attack={playerAttack ?? player.stats.attack} defense={player.stats.defense} interval={player.stats.attackIntervalMs} progress={player.attackProgressMs / player.stats.attackIntervalMs} remainingMs={Math.max(0, player.stats.attackIntervalMs - player.attackProgressMs)} effect={playerEffect} defeated={status === 'defeat'} speed={speed}>
        <p><Swords size={16} />{weaponName}</p><p><Shield size={16} />{armorName}</p>
      </CombatantCard>
      <div className="combat-clash" aria-hidden="true"><Swords size={30} /></div>
      <CombatantCard title={monsterName} category={monsterCategory} variant="enemy" icon={monsterIcon} artCategory="monsters" artAssetId={monsterId} portraitColor={monsterColor} health={enemy.currentHp} maxHealth={enemy.stats.maxHp} attack={enemy.stats.attack} defense={enemy.stats.defense} interval={enemy.stats.attackIntervalMs} progress={enemy.attackProgressMs / enemy.stats.attackIntervalMs} remainingMs={Math.max(0, enemy.stats.attackIntervalMs - enemy.attackProgressMs)} effect={enemyEffect} defeated={status === 'victory'} speed={speed} attackTone={enemyAttackTone} intervalTone={enemyIntervalTone} passive={enemyPassives.map(({ ability, state }, index) => <MonsterPassiveView key={ability.id} ability={ability} state={state} showHeading={index === 0} />)}>
        <p><Swords size={16} className="tone-gold" />{monsterGoldReward} Gold</p><p><Sparkles size={16} className="tone-xp" />{monsterXpReward} XP</p>
      </CombatantCard>
    </main>
    {(attackBonus > 0 || defenseBonus > 0) && <section className="combat-active-effects" aria-label="Active effects">{attackBonus > 0 && <span><Swords size={15} />Attack Boost +{attackBonus} ATK</span>}{defenseBonus > 0 && <span><Shield size={15} />Defense Boost +{defenseBonus} DEF</span>}</section>}
    <section className={`combat-status-bar ${automationArmed ? 'is-automated' : ''}`}>
      <span className={`combat-mode-badge ${automationArmed ? 'is-automated' : ''}`}>{mode}</span>
      <p className={`combat-state combat-state-${status}`}>{status === 'victory' ? <><Trophy size={18} />Room Victory</> : status === 'defeat' ? <><Skull size={18} />Expedition Failed</> : <><Swords size={18} />Combat in progress</>}</p>
      {automationArmed && <><div className="combat-automation-rules">{autoRetreatHp && <span>Retreat at {hpRetreatThreshold}% HP</span>}{avoidPredictedDefeat && <span>Avoid predicted defeat</span>}</div><button type="button" className="combat-stop-button" onClick={onStopAutomation}><AlertCircle size={16} />Stop Automation</button></>}
    </section>
    {automationFeedback.length > 0 && <div className="combat-feedback" aria-live="polite">{automationFeedback.map((message, index) => <p key={`${message}-${index}`}><FlaskRound size={15} />{message}</p>)}</div>}
    {prediction && <p className={`combat-prediction prediction-${prediction.value.status}`}>{prediction.value.status === 'victory' ? 'Predicted Victory' : prediction.value.status === 'defeat' ? 'Predicted Defeat' : `Prediction Unavailable: ${prediction.value.reason}`}</p>}
    <CombatLog events={events} enemyId={enemy.id} />
  </div>;
}
