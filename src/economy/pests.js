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
export function pestReward(type, { incomePerSecond = 0, clickValue = 0 } = {}) {
  const r = type.reward ?? {};
  const money = (r.incomeSeconds ?? 0) * incomePerSecond + (r.clicks ?? 0) * clickValue;
  return { money: money > 0 && Number.isFinite(money) ? money : 0, gems: Math.max(0, Math.floor(r.gems ?? 0)) };
}

/** Sahnedeki farklı haşere gruplarının sayısı (sürü tek grup sayılır). */
export const pestGroupCount = (pests) => new Set(pests.map((p) => p.group)).size;

/** Haşerelerin otomatik gelire uyguladığı çarpan (1 = kayıp yok). */
export function pestIncomeMultiplier(pests, config) {
  const { incomePenaltyPerGroup, maxIncomePenalty } = config.pests;
  return 1 - Math.min(maxIncomePenalty, pestGroupCount(pests) * incomePenaltyPerGroup);
}
