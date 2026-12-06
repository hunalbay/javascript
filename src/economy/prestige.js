import { CONFIG } from '../data/config.js';
import { createInitialState } from '../core/state.js';

// Prestij (Yeni Ülkede Başla). Oyun bir kez tamamlanınca (stats.completedAt) açılır.
// Oyuncu tecrübesiyle başka bir ülkede sıfırdan başlar; bu turdaki toplam kazanca göre tecrübe puanı alır.
// Puanlar bütün otomatik geliri kalıcı olarak artırır ve birbirini katlar: (1 + perShare) ^ puan.
// Kodda adı hâlâ "shares" (kayıt uyumluluğu).

/** Prestij sekmesi açık mı (oyun en az bir kez bitti mi)? */
export const prestigeUnlocked = (state) => (state.stats?.completedAt ?? 0) > 0;

/** Verilen toplam kazanç için hisse sayısı. */
export function sharesFor(totalEarned, config = CONFIG) {
  const { divisor, exponent } = config.prestige;
  if (!(totalEarned > 0)) return 0;
  return Math.floor((totalEarned / divisor) ** exponent + 1e-9);
}

/** Bir sonraki hisse için gereken toplam kazanç (bu turda). */
export function earnedForShares(shares, config = CONFIG) {
  const { divisor, exponent } = config.prestige;
  return divisor * shares ** (1 / exponent);
}

/** Şimdi yeniden kurulursa kazanılacak hisse. */
export const pendingShares = (state, config = CONFIG) => (prestigeUnlocked(state) ? sharesFor(state.totalEarned, config) : 0);

/** Kalıcı gelir çarpanı (sahip olunan hisselere göre). */
export const prestigeMultiplier = (state, config = CONFIG, shares = state.prestige?.shares ?? 0) =>
  (1 + config.prestige.perShare) ** shares;

export const canPrestige = (state, config = CONFIG) => pendingShares(state, config) >= 1;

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
  next.prestige = { shares: (state.prestige?.shares ?? 0) + gained, resets: (state.prestige?.resets ?? 0) + 1 };
  return { state: next, gained };
}
