import { Clock, Coins, Mountain, Package, Sparkles, UserRound } from 'lucide-react';
import type { OfflineProgressSummary } from '../stores/expeditionStore';
import { formatCompactNumber, formatExactNumber } from '../utils/formatNumber';
import { Button, Modal, Tooltip } from './ui';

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
  const awayDiffers = summary.realElapsedMs > summary.simulatedMs + 60_000;
  return <Modal open title={<span className="offline-v166-title"><span><Clock size={34} /></span><strong id="welcome-back-title">Welcome Back!</strong></span>} labelledBy="welcome-back-title" className="offline-v166-modal">
    <p className="offline-v166-away">You were away for <strong>{formatDuration(summary.realElapsedMs)}</strong></p>
    {awayDiffers && <div className="offline-v166-time-comparison"><span>Time Away <strong>{formatDuration(summary.realElapsedMs)}</strong></span><span>Time Simulated <strong>{formatDuration(summary.simulatedMs)}</strong></span></div>}
    {summary.capped && <p className="offline-v166-cap-notice">Offline progression reached its current time limit.</p>}
    <div className="offline-v166-metrics">
      <Metric icon={Clock} label="Time Simulated" value={formatDuration(summary.simulatedMs)} tone="gold" />
      <Metric icon={Mountain} label="Missions Completed" value={formatExactNumber(summary.completedMissions)} tone="defense" />
      <Metric icon={Coins} label="Pending Gold" value={formatCompactNumber(summary.netGold)} exact={`${formatExactNumber(summary.netGold)} Gold`} tone="gold" />
      <Metric icon={Sparkles} label="Pending Player XP" value={formatCompactNumber(summary.playerXp)} exact={`${formatExactNumber(summary.playerXp)} Player XP`} tone="xp" />
    </div>
    <Metric icon={Package} label="Pending Loot Value" value={`${formatCompactNumber(summary.lootValue)} Gold`} exact={`${formatExactNumber(summary.lootValue)} Gold loot value`} tone="success" className="offline-v166-loot-total" />
    {summary.levelUps.length > 0 && <section className="offline-v166-level-ups"><h2>Explorer Level Ups</h2><div>{summary.levelUps.map((levelUp) => <article key={levelUp.explorerId}><span><UserRound size={18} /></span><strong>{levelUp.name}</strong><p>Level {levelUp.fromLevel}<span aria-hidden="true">→</span>Level {levelUp.toLevel}</p></article>)}</div></section>}
    <p className="offline-v166-pending-note">Your offline guild rewards are waiting at the Explorer’s Guild to be claimed.</p>
    <Button className="offline-v166-continue" size="large" onClick={onContinue}>Continue to Town</Button>
  </Modal>;
}

function Metric({ icon: Icon, label, value, exact, tone, className = '' }: { icon: typeof Clock; label: string; value: string; exact?: string; tone: 'gold' | 'defense' | 'xp' | 'success'; className?: string }) {
  const body = <article className={`offline-v166-metric tone-${tone}${className ? ` ${className}` : ''}`}><Icon size={20} /><span>{label}</span><strong>{value}</strong></article>;
  return exact ? <Tooltip content={exact} className="offline-v166-metric-tooltip">{body}</Tooltip> : body;
}
