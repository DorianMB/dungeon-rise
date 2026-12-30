import { ArrowLeft, Lock, Mountain, Rat } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { isDungeonUnlocked } from '../game/models/dungeon';

export function ExplorationView({ completedDungeonIds, onStartExpedition, onBack }: {
  completedDungeonIds: readonly string[];
  onStartExpedition: (dungeonId: string) => void;
  onBack: () => void;
}) {
  return <main className="exploration-view">
    <header className="exploration-page-header"><div><span>THE WILDS BEYOND</span><h2><Mountain size={26} />Exploration</h2><p>Choose a dungeon and prepare for the journey ahead.</p></div><button className="exploration-back-button" onClick={onBack}><ArrowLeft size={17} />Back to Town</button></header>
    <section className="dungeon-selection" aria-label="Available dungeons">{DUNGEONS.map((dungeon) => {
      const unlocked = isDungeonUnlocked(dungeon, completedDungeonIds);
      const completed = completedDungeonIds.includes(dungeon.id);
      const DungeonIcon = dungeon.id === 'rat-nest' ? Rat : Mountain;
      const missing = dungeon.unlockRequirements.filter((id) => !completedDungeonIds.includes(id)).map((id) => DUNGEONS.find((entry) => entry.id === id)?.name ?? id);
      return <article className={`dungeon-tile ${unlocked ? 'dungeon-unlocked' : 'dungeon-locked'}`} key={dungeon.id}>
        <div className="dungeon-tile-icon">{unlocked ? <DungeonIcon size={34} /> : <Lock size={30} />}</div>
        <div className="dungeon-tile-copy"><h2>{dungeon.name}</h2><p>{dungeon.description}</p><div className="dungeon-tile-meta"><span>{dungeon.difficulty}</span><span>{dungeon.roomCount} rooms</span><b className={completed ? 'dungeon-status completed' : unlocked ? 'dungeon-status unlocked' : 'dungeon-status locked'}>{completed ? 'Completed' : unlocked ? 'Unlocked' : 'Locked'}</b></div>{!unlocked && <small>Complete {missing.join(', ')} to unlock.</small>}</div>
        <button className="combat-button" disabled={!unlocked} onClick={() => onStartExpedition(dungeon.id)}>Start Expedition</button>
      </article>;
    })}</section>
  </main>;
}
