import { CONFIG } from '../data/config.js';
import { createInitialState } from './state.js';
import { createGame } from './game.js';
import { computeOffline } from '../economy/offline.js';
import { boostedSecondsBetween } from '../economy/boosts.js';

/**
 * Oyunu açılışta hazırlar: kaydı yükler, çevrimdışı kazancı ekler.
 * Çevrimdışı süre duvar saatiyle (Date.now) ölçülür; saat geri alınmışsa kazanç verilmez.
 * @param now    açılış anı (ms) — çevrimdışı süre buna göre hesaplanır
 * @param clock  oyun boyunca kullanılacak saat fonksiyonu (2x kazanç süresi için)
 * @returns {{ game, offline: object|null, load: object }}
 */
export function bootGame({ saveStore, now = Date.now(), clock = () => Date.now(), config = CONFIG } = {}) {
  const load = saveStore ? saveStore.load({ now }) : { state: null, source: 'none' };
  const state = load.state ?? createInitialState(now);
  // `now`: açılış anı (çevrimdışı hesap için); `clock`: oyun boyunca kullanılan canlı saat.
  const game = createGame({ state, config, now: clock });

  let offline = null;
  if (load.state) {
    const elapsed = (now - state.lastSeen) / 1000;
    // Sayılan süre, son görülme anından başlayan ilk `maxSeconds` saniyedir;
    // 2x kazanç o pencerenin ne kadarına denk geliyorsa o kadar ikiye katlanır.
    const countedEnd = state.lastSeen + Math.min(Math.max(elapsed, 0), config.offline.maxSeconds) * 1000;
    const boosted = boostedSecondsBetween(state, state.lastSeen, countedEnd);
    offline = computeOffline(elapsed, game.baseIncomePerSecond(), config, boosted);
    game.grantOffline(offline.amount);
    offline.notify = offline.amount > 0 && offline.elapsed >= config.offline.minNoticeSeconds;
  }
  // Saat geri alınmış olsa bile bir sonraki hesap bugünden başlasın
  state.lastSeen = now;

  return { game, offline, load };
}
