import { CONFIG } from '../data/config.js';
import { QUESTS } from '../data/quests/index.js';
import { conditionValues } from './unlocks.js';

// Tekrar görevleri: prestijden (yeniden kuruluştan) sonra, ana ödülü alınmış her görev bu turda bir kez
// daha gelir. Yalnızca para ödülü verir; elmas ödülü oyun boyunca bir kez alınır (çiftlik yapılamasın).
const repeatCache = new Map();
const repeatVersion = (quest) => {
  if (!repeatCache.has(quest.id)) repeatCache.set(quest.id, Object.freeze({ ...quest, reward: { money: quest.reward.money }, repeat: true }));
  return repeatCache.get(quest.id);
};

/**
 * Aktif görevler: bu turda ödülü alınmamış ilk `activeCount` görev (zincir sırasıyla).
 * Her görev için ilerleme ve tamamlanma bilgisi döner; `repeat` tekrar görevi olduğunu söyler.
 * ctx.incomePerSecond: saniyelik taban gelir (reklam çarpanı hariç).
 */
export function activeQuests(state, ctx = {}, config = CONFIG) {
  const claimed = new Set(state.quests.claimed);
  const run = new Set(state.quests.run ?? []);
  const repeats = (state.prestige?.resets ?? 0) > 0;
  const out = [];
  for (const base of QUESTS) {
    let quest = base;
    if (claimed.has(base.id)) {
      if (!repeats || run.has(base.id)) continue;
      quest = repeatVersion(base);
    }
    const { current, target } = conditionValues(state, quest.goal, ctx);
    out.push({ quest, repeat: !!quest.repeat, current: Math.min(current, target), target, complete: current >= target });
    if (out.length >= config.quests.activeCount) break;
  }
  return out;
}

export const claimableCount = (state, ctx, config) => activeQuests(state, ctx, config).filter((q) => q.complete).length;

// İlk turda ana zincirin, prestijden sonra bu turun ilerlemesi
export const questTotals = (state) => ({
  claimed: (state.prestige?.resets ?? 0) > 0 ? (state.quests.run ?? []).length : state.quests.claimed.length,
  total: QUESTS.length,
});
