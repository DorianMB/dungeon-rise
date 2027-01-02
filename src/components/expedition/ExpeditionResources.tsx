import { Coins, Heart, Sparkles, PackageOpen } from 'lucide-react';
import { CompactValue, ProgressBar } from '../ui';

export function ExpeditionResources({ health, maxHealth, gold, xp, lootValue }: { health: number; maxHealth: number; gold: number; xp: number; lootValue: number }) {
  const hp = maxHealth > 0 ? Math.max(0, Math.min(100, health / maxHealth * 100)) : 0;
  return <section className="expedition-resources" aria-label="Expedition resources">
    <article className="expedition-resource health"><span><Heart size={18} />Health</span><strong>{health} / {maxHealth}</strong><ProgressBar value={hp} max={100} variant="health" label="Current health" /></article>
    <article className="expedition-resource gold"><span><Coins size={18} />Unsecured Gold</span><strong><CompactValue value={gold} unit="Gold" /></strong><small>Secured only when you retreat.</small></article>
    <article className="expedition-resource xp"><span><Sparkles size={18} />XP Earned</span><strong><CompactValue value={xp} unit="XP" /></strong></article>
    <article className="expedition-resource loot"><span><PackageOpen size={18} />Unsecured Loot Value</span><strong><CompactValue value={lootValue} unit="Gold" label="Estimated resale value" /></strong><small>Estimated resale value.</small></article>
  </section>;
}
