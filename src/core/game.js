import { CONFIG } from '../data/config.js';
import { createInitialState } from './state.js';
import { incomePerSecond, clickValue } from '../economy/income.js';

const isPositiveNumber = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0;

// Oyun mantığının tek giriş noktası. Arayüz durumu yalnızca bu nesnenin
// metotlarıyla değiştirir. `rules` testlerde ekonomi fonksiyonlarını değiştirmek için.
export function createGame({ state = createInitialState(), config = CONFIG, rules = {} } = {}) {
  const calc = {
    incomePerSecond: rules.incomePerSecond ?? incomePerSecond,
    clickValue: rules.clickValue ?? clickValue,
  };
  const listeners = new Set();
  const emit = (type, payload) => listeners.forEach((fn) => fn(type, payload));

  // Para yalnızca buradan eklenir: geçersiz, negatif veya sonsuz değerler reddedilir.
  function earn(amount) {
    if (!isPositiveNumber(amount)) return 0;
    state.money += amount;
    state.totalEarned += amount;
    return amount;
  }

  const ips = () => calc.incomePerSecond(state, config);

  return {
    get state() {
      return state;
    },
    get config() {
      return config;
    },
    incomePerSecond: ips,
    clickValue: () => calc.clickValue(state, config, ips()),

    click() {
      const amount = earn(calc.clickValue(state, config, ips()));
      state.stats.clicks += 1;
      state.stats.clickEarned += amount;
      emit('click', { amount });
      return amount;
    },

    // dtSeconds: son güncellemeden bu yana geçen gerçek süre (saniye).
    tick(dtSeconds) {
      if (!isPositiveNumber(dtSeconds)) return 0;
      const amount = earn(ips() * dtSeconds);
      state.stats.autoEarned += amount;
      return amount;
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
