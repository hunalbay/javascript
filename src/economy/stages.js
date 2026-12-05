import { STAGE_ORDER } from '../data/stages/index.js';
import { isMet, unlockProgress } from './unlocks.js';

/**
 * Her aşamanın durumu. Aşamalar sırayla açılır: bir aşama, önceki açılmadan açılamaz.
 * `viewable`: geçişte gidilebilir mi (açık aşamalar + sıradaki ilk kilitli aşama).
 */
export function stageStatuses(state) {
  let previousUnlocked = true;
  let firstLockedSeen = false;
  return STAGE_ORDER.map((stage, index) => {
    const unlocked = previousUnlocked && isMet(state, stage.unlock);
    const viewable = unlocked || !firstLockedSeen;
    if (!unlocked) firstLockedSeen = true;
    previousUnlocked = unlocked;
    return {
      stage,
      index,
      unlocked,
      viewable,
      playable: unlocked && stage.playable,
      progress: unlocked ? 1 : unlockProgress(state, stage.unlock),
    };
  });
}

export const viewableStages = (state) => stageStatuses(state).filter((s) => s.viewable);
