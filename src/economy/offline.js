import { CONFIG } from '../data/config.js';

/**
 * Çevrimdışı kazanç hesabı.
 * - Süre `maxSeconds` ile sınırlanır, gelir `efficiency` oranıyla çarpılır.
 * - Negatif süre (saat geri alınmış) veya geçersiz değer → kazanç yok.
 * @returns {{ elapsed:number, seconds:number, amount:number, capped:boolean }}
 */
export function computeOffline(elapsedSeconds, incomePerSecond, config = CONFIG) {
  const { maxSeconds, efficiency } = config.offline;
  const valid = Number.isFinite(elapsedSeconds) && elapsedSeconds > 0;
  const elapsed = valid ? elapsedSeconds : 0;
  const seconds = Math.min(elapsed, maxSeconds);
  const ips = Number.isFinite(incomePerSecond) && incomePerSecond > 0 ? incomePerSecond : 0;
  return {
    elapsed,
    seconds,
    amount: seconds * ips * efficiency,
    capped: elapsed > maxSeconds,
  };
}
