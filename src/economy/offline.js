import { CONFIG } from '../data/config.js';

/**
 * Çevrimdışı kazanç hesabı.
 * - Süre `maxSeconds` ile sınırlanır, gelir `efficiency` oranıyla çarpılır.
 * - Negatif süre (saat geri alınmış) veya geçersiz değer → kazanç yok.
 * - boostedSeconds: sayılan sürenin 2x kazançlı kısmı (çevrimdışıyken biten süre için).
 * @returns {{ elapsed, seconds, boostedSeconds, amount, capped }}
 */
export function computeOffline(elapsedSeconds, incomePerSecond, config = CONFIG, boostedSeconds = 0) {
  const { maxSeconds, efficiency } = config.offline;
  const valid = Number.isFinite(elapsedSeconds) && elapsedSeconds > 0;
  const elapsed = valid ? elapsedSeconds : 0;
  const seconds = Math.min(elapsed, maxSeconds);
  const ips = Number.isFinite(incomePerSecond) && incomePerSecond > 0 ? incomePerSecond : 0;
  const boosted = Math.min(Math.max(0, Number.isFinite(boostedSeconds) ? boostedSeconds : 0), seconds);
  const effective = seconds + boosted * (config.adBoost.multiplier - 1);
  return {
    elapsed,
    seconds,
    boostedSeconds: boosted,
    amount: effective * ips * efficiency,
    capped: elapsed > maxSeconds,
  };
}
