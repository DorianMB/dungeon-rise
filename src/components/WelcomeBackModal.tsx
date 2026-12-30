import { Clock, Coins, Mountain, Package, Sparkles } from 'lucide-react';
import type { OfflineProgressSummary } from '../stores/expeditionStore';

function formatDuration(milliseconds: number): string {
  const totalMinutes = Math.floor(Math.max(0, milliseconds) / 60_000);
  const days = Math.floor(totalMinutes / 1_440);
  const hours = Math.floor((totalMinutes % 1_440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function WelcomeBackModal({ summary, onContinue }: { summary: OfflineProgressSummary; onContinue: () => void }) {
  return <div className="offline-modal-backdrop" role="presentation">
    <section className="offline-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-back-title">
      <div className="offline-modal-icon"><Clock size={30} /></div>
      <span className="offline-modal-eyebrow">GUILD REPORT</span>
      <h2 id="welcome-back-title">Welcome Back!</h2>
      <p className="offline-duration">You were away for <strong>{formatDuration(summary.realElapsedMs)}</strong></p>
      {summary.capped && <p className="offline-cap-notice">Offline progress is capped at 24 hours.</p>}
      <div className="offline-metrics">
        <article className="offline-time-card"><Clock /><span>Time Counted</span><strong>{formatDuration(summary.simulatedMs)}</strong></article>
        <article className="offline-missions-card"><Mountain /><span>Expeditions Completed</span><strong>{summary.completedMissions}</strong></article>
        <article className="offline-gold-card"><Coins /><span>Gold Earned</span><strong>{summary.netGold}</strong></article>
        <article className="offline-xp-card"><Sparkles /><span>Player XP Earned</span><strong>{summary.playerXp}</strong></article>
        <article className="offline-loot-card"><Package /><span>Loot Value</span><strong>{summary.lootValue}</strong></article>
        <article className="offline-commission-card"><Coins /><span>Commissions</span><strong>{summary.commissions}</strong></article>
      </div>
      {summary.levelUps.length > 0 && <section className="offline-level-ups"><h3>Explorer Level Ups</h3>{summary.levelUps.map((levelUp) => <p key={levelUp.explorerId}><strong>{levelUp.name}</strong><span>Level {levelUp.fromLevel} → Level {levelUp.toLevel}</span></p>)}</section>}
      <p className="offline-pending-note">Your rewards are waiting at the Explorer's Guild. Claim them there when you are ready.</p>
      <button className="offline-continue-button" onClick={onContinue}>Continue to Town</button>
    </section>
  </div>;
}
