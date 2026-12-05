// Saf ekonomi formülleri: durum veya arayüz bilmez, yalnızca sayı alır/verir.

// Birimin geçerli fiyat artış oranı (birime özel değer > aşama değeri).
export const growthOf = (unit, stage) => unit.costGrowth ?? stage.economy.costGrowth;

/**
 * `level` seviyesindeki bir birimden `count` adet daha almanın toplam fiyatı.
 * Geometrik seri: baseCost · g^L · (g^k − 1) / (g − 1)
 */
export function costForLevels(baseCost, growth, level, count) {
  if (!(count > 0)) return 0;
  const first = baseCost * growth ** level;
  if (growth === 1) return first * count;
  return (first * (growth ** count - 1)) / (growth - 1);
}

/**
 * Eldeki parayla alınabilecek en fazla adet.
 * k = floor( log_g( para·(g−1) / (baseCost·g^L) + 1 ) )
 * Kayan nokta hatasına karşı sonuç gerçek fiyatla doğrulanıp ±1 düzeltilir.
 */
export function maxAffordable(baseCost, growth, level, money) {
  if (!(money > 0) || !Number.isFinite(money)) return 0;
  const first = baseCost * growth ** level;
  if (first > money) return 0;
  let k =
    growth === 1
      ? Math.floor(money / first)
      : Math.floor(Math.log((money * (growth - 1)) / first + 1) / Math.log(growth));
  if (!Number.isFinite(k) || k < 0) k = 0;
  while (k > 0 && costForLevels(baseCost, growth, level, k) > money) k -= 1;
  while (costForLevels(baseCost, growth, level, k + 1) <= money) k += 1;
  return k;
}

// Ulaşılan dönüm noktası sayısı (birimin yıldızları).
export function milestonesReached(level, milestones) {
  let reached = 0;
  for (const m of milestones.levels) if (level >= m) reached += 1;
  return reached;
}

// Ulaşılan dönüm noktası sayısına göre gelir çarpanı (ör. 25 ve 50 → ×4).
export function milestoneMultiplier(level, milestones) {
  return milestones.multiplier ** milestonesReached(level, milestones);
}

// Bir sonraki dönüm noktası ve ona doğru ilerleme (0–1). Hepsi aşıldıysa null.
export function nextMilestone(level, milestones) {
  let prev = 0;
  for (const m of milestones.levels) {
    if (level < m) return { level: m, progress: (level - prev) / (m - prev) };
    prev = m;
  }
  return null;
}
