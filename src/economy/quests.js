import { CONFIG } from '../data/config.js';
import { QUESTS } from '../data/quests/index.js';
import { conditionValues } from './unlocks.js';

/**
 * Aktif görevler: ödülü alınmamış ilk `activeCount` görev (zincir sırasıyla).
 * Her görev için ilerleme ve tamamlanma bilgisi döner.
 * ctx.incomePerSecond: saniyelik taban gelir (reklam çarpanı hariç).
 */
export function activeQuests(state, ctx = {}, config = CONFIG) {
  const claimed = new Set(state.quests.claimed);
  const out = [];
  for (const quest of QUESTS) {
    if (claimed.has(quest.id)) continue;
    const { current, target } = conditionValues(state, quest.goal, ctx);
    out.push({ quest, current: Math.min(current, target), target, complete: current >= target });
    if (out.length >= config.quests.activeCount) break;
  }
  return out;
}

export const claimableCount = (state, ctx, config) => activeQuests(state, ctx, config).filter((q) => q.complete).length;

export const questTotals = (state) => ({ claimed: state.quests.claimed.length, total: QUESTS.length });
