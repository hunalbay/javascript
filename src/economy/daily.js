import { CONFIG } from '../data/config.js';

// Günlük giriş ödülü. Gün, cihazın yerel takvim günüdür (gece yarısı yenilenir).
// Saat geri alınırsa ödül, kayıtlı günden sonraki ilk güne kadar beklenir (hile koruması değil, tutarlılık).

const DAY_MS = 86_400_000;

/** Yerel takvim gününün sıra numarası (1970-01-01 = 0). */
export function dayIndex(ms) {
  const d = new Date(ms);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
}

/** Bugünün durumu: alınabilir mi, serinin kaçıncı günü, ödül. */
export function dailyStatus(state, nowMs, config = CONFIG) {
  const { rewards, resetOnMiss } = config.daily;
  const today = dayIndex(nowMs);
  const { lastDay, streak } = state.daily;
  const available = today > lastDay;
  const continues = lastDay === today - 1 || !resetOnMiss;
  // Bugün alındıysa gösterilen gün bugünün ödülüdür; alınmadıysa sıradaki
  const day = available ? (continues ? streak : 0) : Math.max(0, streak - 1);
  const index = day % rewards.length;
  return { available, today, day, index, reward: rewards[index], rewards, streak: available && !continues ? 0 : streak };
}

/** Ödülü verir (para ve elmas). ips: saniyelik taban gelir. */
export function claimDaily(state, nowMs, ips, config = CONFIG) {
  const st = dailyStatus(state, nowMs, config);
  if (!st.available) return { ok: false, reason: 'claimed' };
  const r = st.reward;
  const money = r.incomeSeconds ? Math.max(config.daily.minMoney, ips * r.incomeSeconds) : 0;
  const gems = Math.max(0, Math.floor(r.gems ?? 0));
  state.daily = { lastDay: st.today, streak: st.day + 1, claims: (state.daily.claims ?? 0) + 1 };
  return { ok: true, money, gems, index: st.index, day: st.day + 1 };
}
