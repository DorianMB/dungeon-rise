import { useEffect, useState, type ReactNode } from 'react';
import { ChevronDown, Heart, Shield, Swords, Timer, Crown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CombatSpeed } from '../../game/models/combat';
import type { MonsterCategory } from '../../game/models/monster';
import type { ArtAssetCategory } from '../../data/artAssets';
import { CombatantPortrait, type CombatVisualEffect } from './CombatantPortrait';
import { useCombatStore } from '../../stores/combatStore';

function CombatStat({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: string }) {
  return <article className="combat-stat"><Icon className={tone} size={17} strokeWidth={1.8} aria-hidden="true" /><strong>{value}</strong><span>{label}</span></article>;
}

export function CombatantCard({ title, subtitle, category, icon, artCategory, artAssetId, portraitColor, variant, health, maxHealth, attack, defense, interval, progress, remainingMs, effect, defeated, speed, passive, children, attackTone, intervalTone, expanded = false, onToggleExpanded, liveCombat = false, displayAttackBonus = 0 }: {
  title: string; subtitle?: string; category?: MonsterCategory; icon: LucideIcon; artCategory: ArtAssetCategory; artAssetId: string; portraitColor?: string; variant: 'player' | 'enemy'; health: number; maxHealth: number;
  attack: number; defense: number; interval: number; progress: number; remainingMs: number; effect: CombatVisualEffect | null; defeated: boolean; speed: CombatSpeed;
  passive?: ReactNode; children: ReactNode; attackTone?: string; intervalTone?: string; expanded?: boolean; onToggleExpanded?: () => void; liveCombat?: boolean; displayAttackBonus?: number;
}) {
  const liveCombatant = useCombatStore((state) => variant === 'player' ? state.player : state.enemy);
  const useLiveState = liveCombat && liveCombatant.id === artAssetId;
  const shownHealth = useLiveState ? liveCombatant.currentHp : health;
  const shownMaxHealth = useLiveState ? liveCombatant.stats.maxHp : maxHealth;
  const shownAttack = useLiveState ? liveCombatant.stats.attack + (variant === 'player' ? displayAttackBonus : 0) : attack;
  const shownDefense = useLiveState ? liveCombatant.stats.defense : defense;
  const shownInterval = useLiveState ? liveCombatant.stats.attackIntervalMs : interval;
  const shownProgress = useLiveState ? liveCombatant.attackProgressMs / Math.max(1, liveCombatant.stats.attackIntervalMs) : progress;
  const shownRemainingMs = useLiveState ? Math.max(0, liveCombatant.stats.attackIntervalMs - liveCombatant.attackProgressMs) : remainingMs;
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 680px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 680px)');
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const detailsVisible = !mobile || expanded;
  const healthRatio = shownMaxHealth > 0 ? shownHealth / shownMaxHealth : 0;
  const healthTone = variant === 'enemy' ? 'enemy' : healthRatio <= .3 ? 'critical' : healthRatio <= .6 ? 'low' : 'player';
  const hpPercent = Math.min(100, Math.max(0, healthRatio * 100));
  const attackPercent = Math.min(100, Math.max(0, shownProgress * 100));
  const intervalLabel = `${(shownInterval / speed / 1000).toFixed(1)}s`;
  return <article className={`combatant-card combatant-${variant}${expanded ? ' is-expanded' : ''}`}>
    <div className="combatant-summary">
      <CombatantPortrait icon={icon} artCategory={artCategory} artAssetId={artAssetId} variant={variant} color={portraitColor} effect={effect} defeated={defeated} speed={speed} />
      <div className="combatant-summary-main">
        <header className="combatant-identity"><h2>{title}{category === 'miniboss' && <b className="combat-category miniboss"><Swords size={13} />Miniboss</b>}{category === 'boss' && <b className="combat-category boss"><Crown size={13} />Boss</b>}</h2><p>{subtitle ?? (category ? 'Monster' : '')}</p></header>
        <section className="combat-health" aria-label={`${title} health`}><div><span><Heart size={14} aria-hidden="true" />Health</span><strong>{shownHealth} / {shownMaxHealth} HP</strong></div><div className="combat-health-track" role="progressbar" aria-label={`${title} health`} aria-valuemin={0} aria-valuemax={shownMaxHealth} aria-valuenow={Math.max(0, Math.min(shownMaxHealth, shownHealth))}><span className={`combat-health-fill health-${healthTone}`} style={{ width: `${hpPercent}%` }} /></div></section>
        <section className="combat-next-attack"><div><span>Next Attack</span><strong>{(shownRemainingMs / speed / 1000).toFixed(1)}s</strong></div><div className="combat-attack-track" role="progressbar" aria-label={`${title} next attack progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(attackPercent)}><span style={{ width: `${attackPercent}%` }} /></div></section>
        <div className="combat-stats-grid"><CombatStat icon={Swords} label="Attack" value={`${shownAttack}`} tone={attackTone ?? 'tone-attack'} /><CombatStat icon={Shield} label="Defense" value={`${shownDefense}`} tone="tone-defense" /><CombatStat icon={Timer} label="Attack Interval" value={intervalLabel} tone={intervalTone ?? 'tone-speed'} /></div>
        {passive && <div className="combatant-passives">{passive}</div>}
        <button type="button" className="combatant-disclosure" aria-expanded={expanded} onClick={onToggleExpanded}><span>{variant === 'player' ? 'Equipment & Effects' : 'Rewards & Abilities'}</span><ChevronDown size={16} /></button>
      </div>
    </div>
    {detailsVisible && <section className="combatant-details"><h3>{variant === 'player' ? 'Equipment & Effects' : 'Rewards'}</h3>{children}</section>}
  </article>;
}
