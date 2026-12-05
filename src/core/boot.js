import { CONFIG } from '../data/config.js';
import { createInitialState } from './state.js';
import { createGame } from './game.js';
import { computeOffline } from '../economy/offline.js';

/**
 * Oyunu açılışta hazırlar: kaydı yükler, çevrimdışı kazancı ekler.
 * Çevrimdışı süre duvar saatiyle (Date.now) ölçülür; saat geri alınmışsa kazanç verilmez.
 * @returns {{ game, offline: object|null, load: object }}
 */
export function bootGame({ saveStore, now = Date.now(), config = CONFIG } = {}) {
  const load = saveStore ? saveStore.load({ now }) : { state: null, source: 'none' };
  const state = load.state ?? createInitialState(now);
  const game = createGame({ state, config });

  let offline = null;
  if (load.state) {
    const elapsed = (now - state.lastSeen) / 1000;
    offline = computeOffline(elapsed, game.incomePerSecond(), config);
    game.grantOffline(offline.amount);
    offline.notify = offline.amount > 0 && offline.elapsed >= config.offline.minNoticeSeconds;
  }
  // Saat geri alınmış olsa bile bir sonraki hesap bugünden başlasın
  state.lastSeen = now;

  return { game, offline, load };
}
