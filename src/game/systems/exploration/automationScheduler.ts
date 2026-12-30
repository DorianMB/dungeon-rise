import { useCombatStore } from '../../../stores/combatStore';
import { useExpeditionStore } from '../../../stores/expeditionStore';

let references = 0;
let timer: number | undefined;

/** One document-wide clock for an explicitly armed personal expedition. */
export function startPersonalAutomationScheduler(): () => void {
  references += 1;
  if (references === 1) {
    timer = window.setInterval(() => {
      const state = useExpeditionStore.getState();
      if (!state.automationArmed) return;
      if (document.hidden) useCombatStore.getState().tickAt(performance.now());
      const expedition = state.expedition;
      if (!expedition || expedition.phase !== 'decision' || state.automationTransitionDueAt === null || performance.now() < state.automationTransitionDueAt) return;
      state.runAutomationTransition(expedition.id, expedition.currentRoomIndex);
    }, 50);
  }
  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    references = Math.max(0, references - 1);
    if (references === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}
