// Haşere hesapları: saf fonksiyonlar (rastgelelik dışarıdan verilir, testte sabitlenebilir).

/** Ağırlıklara göre bir haşere türü seçer. rng: [0,1) */
export function pickPestType(types, rng = Math.random) {
  const total = types.reduce((sum, t) => sum + t.weight, 0);
  let roll = rng() * total;
  for (const t of types) {
    roll -= t.weight;
    if (roll < 0) return t;
  }
  return types[types.length - 1];
}

/** Bir sonraki haşereye kadar beklenecek süre (saniye). */
export function nextSpawnDelay(config, rng = Math.random) {
  const [min, max] = config.pests.spawnDelaySeconds;
  return min + rng() * (max - min);
}

/**
 * Bir haşere temizlenince verilen ödül.
 * @param rates { incomePerSecond, clickValue } o anki değerler (aktif 2x dahil)
 */
export function pestReward(type, { incomePerSecond = 0, clickValue = 0, tuning = DEFAULT_TUNING, rng = null } = {}) {
  const r = type.reward ?? {};
  let money = ((r.incomeSeconds ?? 0) * incomePerSecond + (r.clicks ?? 0) * clickValue) * tuning.gold;
  if (!(money > 0) || !Number.isFinite(money)) money = 0;
  if (tuning.gold > 0) money = Math.max(money, tuning.minGold ?? 0); // her haşere altın verir
  const gems = Math.max(0, Math.floor(r.gems ?? 0));
  const chance = Math.min(1, (r.gemChance ?? 1) * tuning.gemChance);
  // rng verilmezse beklenen değer değil, olasılık 1 ise elmas verilir (saf hesap/test için)
  const won = gems > 0 && (rng ? rng() < chance : chance >= 1);
  return { money, gems: won ? gems : 0, gemChance: gems > 0 ? chance : 0 };
}

const DEFAULT_TUNING = Object.freeze({ gold: 1, gemChance: 1, frequency: 1, minGold: 0 });

// Yönetici ayarlarının sınırları (kayıt temizliği ve arayüz bunu kullanır)
export const TUNING_LIMITS = Object.freeze({
  gold: Object.freeze({ min: 0, max: 20, step: 0.1 }),
  gemChance: Object.freeze({ min: 0, max: 5, step: 0.05 }),
  frequency: Object.freeze({ min: 0.25, max: 4, step: 0.05 }),
  offerSeconds: Object.freeze({ min: 60, max: 4 * 3600, step: 60 }), // postacı (acil sipariş) ödülü, saniye
});

// Yönetici panelindeki postacı ödülü seçenekleri (saniye)
export const OFFER_PRESETS = Object.freeze([5 * 60, 15 * 60, 30 * 60, 60 * 60, 2 * 3600]);

/** Postacı ödülünün süresi (sn): yönetici ayarı varsa o, yoksa config. */
export function offerSeconds(state, config) {
  const t = state?.admin?.infiniteGems ? state.admin.tuning?.offerSeconds : undefined;
  return t ?? config.offer.rewardSeconds;
}

/**
 * Geçerli haşere ayarları: config varsayılanları × yönetici ayarları (yalnızca yönetici modunda).
 * state.admin.tuning = { gold, gemChance, frequency } (her biri çarpan, 1 = değişiklik yok)
 */
export function pestTuning(state, config) {
  const p = config.pests;
  const t = state?.admin?.infiniteGems ? state.admin.tuning ?? {} : {};
  return {
    gold: (p.goldMultiplier ?? 1) * (t.gold ?? 1),
    gemChance: (p.gemChanceScale ?? 1) * (t.gemChance ?? 1),
    frequency: (p.frequency ?? 1) * (t.frequency ?? 1),
    minGold: p.minGold ?? 0,
  };
}

/** Sahnedeki farklı haşere gruplarının sayısı (sürü tek grup sayılır). */
export const pestGroupCount = (pests) => new Set(pests.map((p) => p.group)).size;

/** Haşerelerin otomatik gelire uyguladığı çarpan (1 = kayıp yok). */
export function pestIncomeMultiplier(pests, config) {
  const { incomePenaltyPerGroup, maxIncomePenalty } = config.pests;
  return 1 - Math.min(maxIncomePenalty, pestGroupCount(pests) * incomePenaltyPerGroup);
}
