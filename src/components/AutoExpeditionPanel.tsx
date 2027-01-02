import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, ChevronDown, Clock3, Coins, FlaskRound, Hand, Repeat2, Sparkles, StopCircle, Trophy, DoorOpen } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { LOOT_ITEMS } from '../data/loot';
import type { AutoExpeditionSession } from '../game/models/autoExpedition';

export function AutoExpeditionPanel({ session, onStopAfter, onResume, onSwitchManual, onDismiss, canDismiss = false }: { session: AutoExpeditionSession; onStopAfter: () => void; onResume: () => void; onSwitchManual: () => void; onDismiss: () => void; canDismiss?: boolean }) {
  const [now, setNow] = useState(() => performance.now());
  const active = session.status === 'running' || session.status === 'saving-result' || session.status === 'countdown';
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setNow(performance.now()), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  const dungeonName = DUNGEONS.find((dungeon) => dungeon.id === session.dungeonId)?.name ?? session.dungeonId;
  const seconds = Math.max(0, Math.floor(((session.endedAt ?? now) - session.startedAt) / 1000));
  const countdown = session.nextStartAt === null ? 0 : Math.max(0, Math.ceil((session.nextStartAt - now) / 1000));
  const loot = session.lootSecured.map((entry) => `${LOOT_ITEMS.find((item) => item.id === entry.itemId)?.name ?? entry.itemId} ×${entry.quantity}`).join(', ');
  return <section className={`auto-expedition-panel ${active ? 'session-active' : 'session-finished'}`} aria-label="Auto Expedition session">
    <header className="auto-expedition-heading"><span className={`auto-expedition-status ${active ? 'running' : session.status === 'completed' ? 'completed' : 'stopped'}`}>{active ? <Repeat2 size={15} /> : session.status === 'completed' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}{active ? session.stopAfterCurrent ? 'STOPPING AFTER EXPEDITION' : session.status === 'countdown' ? 'RELAUNCHING' : 'RUNNING' : session.status === 'completed' ? 'COMPLETED' : 'STOPPED'}</span><div><small>AUTOMATION SESSION</small><h2>{active ? 'Auto Expedition' : 'Session Summary'}</h2><span>{dungeonName}</span></div>{active ? <div className="auto-expedition-controls">{session.stopAfterCurrent ? <button type="button" className="auto-expedition-resume" onClick={onResume}><Repeat2 size={15} />Resume Repeat</button> : session.currentExpeditionId && <button type="button" className="auto-expedition-stop-after" onClick={onStopAfter} title="Finish the current expedition, then stop the repeat session."><StopCircle size={15} />Stop after expedition</button>}<button type="button" className="auto-expedition-manual" onClick={onSwitchManual} title="Keep the current expedition and return to manual decisions."><Hand size={15} />Switch to manual</button></div> : canDismiss && <button type="button" className="auto-expedition-dismiss" onClick={onDismiss}>Dismiss</button>}</header>
    <div className="auto-expedition-primary-stats"><article><Repeat2 size={17} /><span>Expeditions</span><strong>{session.completedExpeditions} / {session.repeatMode === 'unlimited' ? 'Unlimited' : session.expeditionLimit}</strong></article><article><Coins size={17} /><span>Gold secured</span><strong>{session.goldSecured}</strong></article><article><Sparkles size={17} /><span>XP earned</span><strong>{session.xpEarned}</strong></article><article><Clock3 size={17} /><span>Session duration</span><strong>{Math.floor(seconds / 60)}m {seconds % 60}s</strong></article></div>
    {session.repeatMode === 'limited' && <div className="auto-expedition-limit-progress" role="progressbar" aria-label="Expedition limit progress" aria-valuemin={0} aria-valuemax={session.expeditionLimit} aria-valuenow={Math.min(session.completedExpeditions, session.expeditionLimit)}><i style={{ width: `${Math.min(100, session.completedExpeditions / session.expeditionLimit * 100)}%` }} /></div>}
    <details className="auto-expedition-details"><summary>Session details<ChevronDown size={16} /></summary><div className="auto-expedition-stats"><article className="session-victories"><Trophy /><span>Victories</span><strong>{session.victories}</strong></article><article className="session-retreats"><DoorOpen /><span>Retreats</span><strong>{session.retreats} / {session.retreatLimit}</strong></article><article className="session-defeats"><AlertCircle /><span>Defeats</span><strong>{session.defeats}</strong></article><article className="session-potions"><FlaskRound /><span>Potions used</span><strong>{session.potionsUsed}</strong></article></div><p className="auto-expedition-loot"><strong>Loot secured:</strong> {loot || 'None'}</p></details>
    {session.status === 'saving-result' && <p className="auto-expedition-countdown" role="status">Saving expedition results…</p>}
    {session.status === 'countdown' && <p className="auto-expedition-countdown" role="status">Next expedition in {countdown}s...</p>}
    {session.stopReason && <p className="auto-expedition-reason"><strong>Reason for stopping:</strong> {session.stopReason}</p>}
  </section>;
}
