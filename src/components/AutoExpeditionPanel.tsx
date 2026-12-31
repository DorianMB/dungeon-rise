import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Clock3, Coins, FlaskRound, Repeat2, Sparkles, Trophy, DoorOpen } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { LOOT_ITEMS } from '../data/loot';
import type { AutoExpeditionSession } from '../game/models/autoExpedition';

export function AutoExpeditionPanel({ session, onStop, onDismiss, canDismiss = false }: { session: AutoExpeditionSession; onStop: () => void; onDismiss: () => void; canDismiss?: boolean }) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(performance.now()), 250);
    return () => window.clearInterval(timer);
  }, []);
  const dungeonName = DUNGEONS.find((dungeon) => dungeon.id === session.dungeonId)?.name ?? session.dungeonId;
  const seconds = Math.max(0, Math.floor(((session.endedAt ?? now) - session.startedAt) / 1000));
  const countdown = session.nextStartAt === null ? 0 : Math.max(0, Math.ceil((session.nextStartAt - now) / 1000));
  const loot = session.lootSecured.map((entry) => `${LOOT_ITEMS.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×${entry.quantity}`).join(', ');
  const active = session.status === 'running' || session.status === 'saving-result' || session.status === 'countdown';
  return <section className={`auto-expedition-panel ${active ? 'session-active' : 'session-finished'}`} aria-label="Auto Expedition session">
    <header><span className={`auto-expedition-status ${active ? 'running' : session.status === 'completed' ? 'completed' : 'stopped'}`}>{active ? <Repeat2 size={15} /> : session.status === 'completed' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}{active ? session.status === 'countdown' ? 'RELAUNCHING' : 'RUNNING' : session.status === 'completed' ? 'COMPLETED' : 'STOPPED'}</span><div><h2>{active ? 'Auto Expedition' : 'Session Summary'}</h2><span>{dungeonName}</span></div>{active ? <button className="auto-expedition-stop" onClick={onStop}><AlertCircle size={15} />Stop Automation</button> : canDismiss && <button className="auto-expedition-dismiss" onClick={onDismiss}>Dismiss</button>}</header>
    <div className="auto-expedition-stats">
      <article><Clock3 /><span>Session duration</span><strong>{Math.floor(seconds / 60)}m {seconds % 60}s</strong></article>
      <article><Repeat2 /><span>Expeditions</span><strong>{session.completedExpeditions} / {session.repeatMode === 'unlimited' ? '∞' : session.expeditionLimit}</strong></article>
      <article className="session-victories"><Trophy /><span>Victories</span><strong>{session.victories}</strong></article>
      <article className="session-retreats"><DoorOpen /><span>Retreats</span><strong>{session.retreats} / {session.retreatLimit}</strong></article>
      <article className="session-defeats"><AlertCircle /><span>Defeats</span><strong>{session.defeats}</strong></article>
      <article className="session-gold"><Coins /><span>Gold secured</span><strong>{session.goldSecured}</strong></article>
      <article className="session-xp"><Sparkles /><span>XP earned</span><strong>{session.xpEarned}</strong></article>
      <article className="session-potions"><FlaskRound /><span>Potions used</span><strong>{session.potionsUsed}</strong></article>
    </div>
    <p className="auto-expedition-loot"><strong>Loot secured:</strong> {loot || 'None'}</p>
    {session.status === 'saving-result' && <p className="auto-expedition-countdown" role="status">Saving expedition results…</p>}
    {session.status === 'countdown' && <p className="auto-expedition-countdown" role="status">Next expedition in {countdown}s...</p>}
    {session.stopReason && <p className="auto-expedition-reason"><strong>Reason for stopping:</strong> {session.stopReason}</p>}
  </section>;
}
