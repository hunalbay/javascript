import { CONFIG } from '../data/config.js';
import { createInitialState } from './state.js';
import { createGame } from './game.js';
import { offlineFromState } from '../economy/offline.js';
import { extraBoostSeconds, offlineMaxSeconds } from '../economy/shop.js';
import { incomePerSecond } from '../economy/income.js';

/** Olayla duran birimin geliri: çevrimdışında taban oranda üretmeye devam eder. */
export function stoppedIncome(state, config = CONFIG) {
  if (!state.incidents?.active) return 0;
  const running = incomePerSecond(state, config);
  const all = incomePerSecond({ ...state, incidents: { ...state.incidents, active: null } }, config);
  return Math.max(0, all - running);
}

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
    // Üretim hiç durmaz: ilk saatler tam, sonra yavaşlar (bkz. economy/offline.js).
    // Reklam/iksir sürdükleri kadar sayılır; Uzun Mesai tam verimli süreyi uzatır.
    const fullSeconds = offlineMaxSeconds(state, config);
    const stoppedIps = stoppedIncome(state, config);
    offline = offlineFromState(state, game, state.lastSeen, now, config, { fullSeconds, stoppedIps, extraBoostSeconds });
    offline.maxSeconds = fullSeconds;
    offline.stopped = stoppedIps > 0 && offline.elapsed >= config.offline.minNoticeSeconds;
    game.grantOffline(offline.amount);
    offline.notify = offline.amount > 0 && offline.elapsed >= config.offline.minNoticeSeconds;
  }
  // Saat geri alınmış olsa bile bir sonraki hesap bugünden başlasın
  state.lastSeen = now;

  return { game, offline, load };
}
