import { CONFIG } from '../data/config.js';
import { createInitialState } from '../core/state.js';

// Prestij (Yeni Ülkede Başla) — USTALAR.
// Fabrika para kazandıkça işçiler tecrübe kazanır ve usta adayı olur (bu turdaki toplam kazanca göre, canlı artar).
// Oyuncu istediği an sıfırlayıp ustalarıyla başka bir ülkede yeniden başlar. Ustalar kalıcıdır, her sıfırlamada birikir.
// Her usta bütün otomatik geliri %perUsta artırır (toplanır): çarpan = 1 + perUsta × usta.
// Zorunlu eşik yok; ama yeni ustalar mevcutların %profitableRatio'ından azsa ekran "pek kârlı değil" diye uyarır.
// Kayıtta alanın adı uyumluluk için "shares".

/** Verilen toplam kazanç için usta adayı sayısı. */
export function sharesFor(totalEarned, config = CONFIG) {
  const { divisor, exponent } = config.prestige;
  if (!(totalEarned > 0)) return 0;
  return Math.floor((totalEarned / divisor) ** exponent + 1e-9);
}

/** Bir sonraki usta için gereken toplam kazanç (bu turda). */
export function earnedForShares(shares, config = CONFIG) {
  const { divisor, exponent } = config.prestige;
  return divisor * shares ** (1 / exponent);
}

/** Şimdi sıfırlanırsa gelecek usta sayısı. */
export const pendingShares = (state, config = CONFIG) => sharesFor(state.totalEarned, config);

/** Prestij sekmesi açık mı: ilk usta adayı çıktıysa (veya daha önce sıfırlandıysa / oyun bittiyse). */
export const prestigeUnlocked = (state, config = CONFIG) =>
  (state.prestige?.shares ?? 0) > 0 || (state.prestige?.resets ?? 0) > 0 || (state.stats?.completedAt ?? 0) > 0 || pendingShares(state, config) >= 1;

/** Kalıcı gelir çarpanı: 1 + perUsta × usta (toplanır). */
export const prestigeMultiplier = (state, config = CONFIG, shares = state.prestige?.shares ?? 0) =>
  1 + config.prestige.perShare * shares;

export const canPrestige = (state, config = CONFIG) => pendingShares(state, config) >= 1;

/** Yeni ustalar mevcutların en az %profitableRatio'ı mı? (Zorunlu değil, yalnızca öneri.) */
export function prestigeProfitable(state, config = CONFIG) {
  const current = state.prestige?.shares ?? 0;
  const pending = pendingShares(state, config);
  return pending >= 1 && pending >= current * config.prestige.profitableRatio;
}

/**
 * Yeniden kuruluştan sonraki durum. Sıfırlanır: para, toplam kazanç, birimler, yükseltmeler, aşamalar, olaylar.
 * Kalır: oyuncu kodu, hediye kayıtları, yönetici ayarı, elmas, market ürünleri ve süreli etkiler, reklam
 * çarpanı, ana ödülü alınmış görevler (tekrar görevi olarak yalnızca para ödülüyle gelir), istatistikler, ayarlar,
 * ilk açılış anı.
 */
export function prestigeReset(state, nowMs, config = CONFIG) {
  const gained = pendingShares(state, config);
  const next = createInitialState(nowMs);
  next.player = state.player;
  next.gifts = state.gifts;
  next.admin = state.admin;
  next.gems = state.gems;
  next.shop = state.shop;
  next.boosts = state.boosts;
  next.quests = { claimed: state.quests.claimed, run: [] }; // tekrar görevleri bu turda yeniden gelir
  next.stats = state.stats;
  next.daily = state.daily; // günlük seri ve başarımlar kalıcıdır
  next.achievements = state.achievements;
  next.settings = state.settings;
  next.createdAt = state.createdAt;
  next.prestige = { shares: (state.prestige?.shares ?? 0) + gained, resets: (state.prestige?.resets ?? 0) + 1, v: 2 };
  return { state: next, gained };
}
