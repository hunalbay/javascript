import { CONFIG } from '../data/config.js';

// Çevrimdışı kazanç (bkz. config.offline). Verim zamana bağlıdır:
//   e(t) = max(floor, (temel(t) − karışıklık(t)) × (1 − haşere(t)))
//   temel: ilk fullSeconds %100, sonra reducedEfficiency
//   karışıklık: disorderStartSeconds'tan (ve Kâhya bittikten) sonra saat başı disorderPerHour
//   haşere: her pestEverySeconds'ta bir grup (en fazla pests.maxGroups), grup başına incomePenaltyPerGroup
// Kazanç = gelir × ∫ e(t)·çarpan(t) dt + duran birimin geliri × floor × ∫ çarpan(t) dt
// (çarpan: o anda süren reklam/iksir; boostExtra ile verilir).

const HOUR = 3600;

/** t saniyede birikmiş haşere grubu sayısı. */
export const offlinePestGroups = (t, config = CONFIG) =>
  Math.min(config.pests.maxGroups, Math.floor(Math.max(0, t) / config.offline.pestEverySeconds));

/** t saniyedeki verim ve bileşenleri. stewardSeconds: Kâhya'nın kapsadığı ilk süre. */
export function offlineEfficiency(t, config = CONFIG, { fullSeconds = config.offline.fullSeconds, stewardSeconds = 0 } = {}) {
  const o = config.offline;
  const base = t < fullSeconds ? 1 : o.reducedEfficiency;
  const disorderFrom = Math.max(o.disorderStartSeconds, stewardSeconds);
  const disorder = Math.max(0, (t - disorderFrom) / HOUR) * o.disorderPerHour;
  const pests = Math.min(config.pests.maxIncomePenalty, offlinePestGroups(t, config) * config.pests.incomePenaltyPerGroup);
  // Tam verimli süre boyunca (Uzun Mesai dahil) hiçbir düşüş uygulanmaz
  if (t < fullSeconds) return { value: 1, base, disorder: 0, pests: 0, atFloor: false };
  const raw = (base - disorder) * (1 - pests);
  return { value: Math.max(o.floor, raw), base, disorder, pests, atFloor: raw <= o.floor };
}

/**
 * @param elapsedSeconds  uzakta geçen süre
 * @param incomePerSecond çalışan birimlerin saniyelik taban geliri
 * @param options.stoppedIps    olayla duran birimin geliri (çevrimdışında floor oranında üretir)
 * @param options.fullSeconds   %100 süre (Uzun Mesai dahil)
 * @param options.stewardSeconds Kâhya'nın kapsadığı süre (karışıklık başlamaz)
 * @param options.boostExtra(a, b) [a, b] saniye aralığında reklam/iksirin ek saniyesi; boostUntil: o ana kadar
 * @returns {{ elapsed, amount, fullSeconds, average, pestGroups, disorder, atFloor, capped }}
 */
export function computeOffline(elapsedSeconds, incomePerSecond, config = CONFIG, options = {}) {
  const o = config.offline;
  const valid = Number.isFinite(elapsedSeconds) && elapsedSeconds > 0;
  const elapsed = valid ? elapsedSeconds : 0;
  const ips = Number.isFinite(incomePerSecond) && incomePerSecond > 0 ? incomePerSecond : 0;
  const stopped = Number.isFinite(options.stoppedIps) && options.stoppedIps > 0 ? options.stoppedIps : 0;
  const fullSeconds = options.fullSeconds ?? o.fullSeconds;
  const stewardSeconds = options.stewardSeconds ?? 0;
  const boostExtra = options.boostExtra ?? null;
  const boostUntil = options.boostUntil ?? 0;
  const opts = { fullSeconds, stewardSeconds };

  let weighted = 0; // ∫ e·çarpan
  let boostedTime = 0; // ∫ çarpan
  let t = 0;
  const step = o.stepSeconds;
  while (t < elapsed) {
    const dt = Math.min(step, elapsed - t);
    const e = offlineEfficiency(t + dt / 2, config, opts);
    const mult = boostExtra && t < boostUntil ? 1 + boostExtra(t, t + dt) / dt : 1;
    weighted += e.value * mult * dt;
    boostedTime += mult * dt;
    t += dt;
    // Kalan süre değişmeyecekse (taban, haşere tavanı, çarpan yok) tek seferde ekle
    if (e.atFloor && t >= fullSeconds && t >= boostUntil && offlinePestGroups(t, config) >= config.pests.maxGroups) {
      weighted += o.floor * (elapsed - t);
      boostedTime += elapsed - t;
      t = elapsed;
    }
  }
  const end = offlineEfficiency(elapsed, config, opts);
  const amount = ips * weighted + stopped * o.floor * boostedTime;
  return {
    elapsed,
    amount: Number.isFinite(amount) ? amount : 0,
    fullSeconds,
    average: elapsed > 0 ? weighted / boostedTime : 1, // ortalama verim
    pestGroups: offlinePestGroups(elapsed, config),
    disorder: end.disorder > 0,
    atFloor: end.atFloor,
    capped: elapsed > fullSeconds, // %100 süre aşıldı
  };
}

/**
 * Çevrimdışı hesabı oyun durumundan kurar (boot ve denge aracı ortak kullanır).
 * game: createGame sonucu; fromMs: son görülme; toMs: şimdi.
 */
export function offlineFromState(state, game, fromMs, toMs, config, { fullSeconds, stoppedIps = 0, extraBoostSeconds }) {
  const elapsed = (toMs - fromMs) / 1000;
  const stewardEnd = state.shop?.ends?.steward ?? 0;
  const boostEnd = Math.max(state.boosts?.adEndsAt ?? 0, state.shop?.ends?.potion ?? 0);
  return computeOffline(elapsed, game.baseIncomePerSecond(), config, {
    stoppedIps,
    fullSeconds,
    stewardSeconds: Math.max(0, (stewardEnd - fromMs) / 1000),
    boostUntil: Math.max(0, (boostEnd - fromMs) / 1000),
    boostExtra: (a, b) => extraBoostSeconds(state, fromMs + a * 1000, fromMs + b * 1000, config),
  });
}
