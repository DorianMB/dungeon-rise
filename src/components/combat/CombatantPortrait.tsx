import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { CombatSpeed } from '../../game/models/combat';
import type { MonsterPassiveId } from '../../game/models/monster';
import type { ArtAssetCategory } from '../../data/artAssets';
import { MONSTER_PASSIVE_ABILITIES } from '../../data/monsterAbilities';
import { ArtImage } from '../ui/ArtImage';
import { useReduceAnimationsPreference } from '../../utils/appearancePreferences';

export interface CombatVisualEffect { key: number; attack: boolean; damage: number | null; healing?: number; passiveFlash?: MonsterPassiveId; heavyStrike?: boolean; }

export function CombatantPortrait({ icon, artCategory, artAssetId, variant, color, effect, defeated, speed }: {
  icon: LucideIcon; artCategory: ArtAssetCategory; artAssetId: string; variant: 'player' | 'enemy'; color?: string; effect: CombatVisualEffect | null; defeated: boolean; speed: CombatSpeed;
}) {
  const style = { '--attack-duration': `${180 / speed}ms`, '--hit-duration': `${200 / speed}ms`, '--float-duration': `${700 / speed}ms`, '--passive-flash-color': effect?.passiveFlash ? MONSTER_PASSIVE_ABILITIES[effect.passiveFlash].display.color : '#D4AF65' } as CSSProperties;
  const hasDamage = effect?.damage !== null && effect?.damage !== undefined;
  const motionRef = useRef<HTMLSpanElement>(null);
  const motionAnimationRef = useRef<Animation | null>(null);
  const reduceAnimations = useReduceAnimationsPreference();

  useEffect(() => {
    const node = motionRef.current;
    if (!node || !effect || (!effect.attack && !hasDamage)) return;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceAnimations || motionPreference.matches || document.documentElement.dataset.reduceAnimations === 'true') return;
    const horizontal = variant === 'enemy' ? -8 : 8;
    const verticalOnMobile = window.matchMedia('(max-width: 680px)').matches;
    const attackTransform = verticalOnMobile ? `translateY(${variant === 'enemy' ? -5 : 5}px)` : `translateX(${horizontal}px)`;
    const keyframes: Keyframe[] = effect.attack
      ? [{ transform: 'translate(0, 0)' }, { transform: attackTransform, offset: 0.45 }, { transform: 'translate(0, 0)' }]
      : [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)', offset: 0.25 }, { transform: 'translateX(4px)', offset: 0.5 }, { transform: 'translateX(-2px)', offset: 0.75 }, { transform: 'translateX(0)' }];
    const animation = node.animate(keyframes, { duration: (effect.attack ? 180 : 200) / speed, easing: 'ease-out' });
    motionAnimationRef.current = animation;
    const onMotionPreferenceChange = (event: MediaQueryListEvent) => { if (event.matches) animation.cancel(); };
    motionPreference.addEventListener('change', onMotionPreferenceChange);
    return () => { motionPreference.removeEventListener('change', onMotionPreferenceChange); animation.cancel(); if (motionAnimationRef.current === animation) motionAnimationRef.current = null; };
  }, [effect?.key, speed, variant]);

  useEffect(() => { if (reduceAnimations) motionAnimationRef.current?.cancel(); }, [reduceAnimations]);
  return <div className={`portrait portrait-${variant}${defeated ? ' portrait-defeated' : ''}`} style={{ ...style, color }} aria-hidden="true">
    <span ref={motionRef} className={`combatant-portrait-motion ${effect?.attack ? `is-attacking ${variant === 'enemy' ? 'attacks-left' : 'attacks-right'}` : ''} ${hasDamage ? 'is-hit' : ''}`}><ArtImage category={artCategory} assetId={artAssetId} icon={icon} iconSize={88} alt="" className="combatant-art-image" loading="eager" fetchPriority="high" /></span>
    {hasDamage && <><span className="combat-effect-flash is-damage" key={`hit-${effect.key}`} /><span className={`damage-number ${effect.heavyStrike ? 'damage-number-heavy' : ''}`} key={`damage-${effect.key}`}>-{effect.damage}</span></>}
    {effect?.healing !== undefined && effect.healing > 0 && <><span className="combat-effect-flash is-heal" key={`heal-flash-${effect.key}`} /><span className="heal-number" key={`heal-${effect.key}`}>+{effect.healing}</span></>}
    {effect?.passiveFlash && <span className={`combat-effect-flash is-passive passive-${effect.passiveFlash}`} key={`passive-${effect.key}`} />}
  </div>;
}
