import { CONFIG } from '../data/config.js';
import { createInitialState } from './state.js';
import { incomePerSecond, clickValue } from '../economy/income.js';
import { quoteBuy } from '../economy/purchase.js';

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
    // Çevrimdışı kazancı ekler (hesap economy/offline.js'te yapılır).
    grantOffline(amount) {
      const added = earn(amount);
      state.stats.offlineEarned += added;
      if (added) emit('offline', { amount: added });
      return added;
    },

    // Bütün durumu değiştirir (içe aktarma, sıfırlama).
    replaceState(next) {
      state = next;
      emit('replace', {});
    },

    tick(dtSeconds) {
      if (!isPositiveNumber(dtSeconds)) return 0;
      const amount = earn(ips() * dtSeconds);
      state.stats.autoEarned += amount;
      return amount;
    },

    get buyMode() {
      return state.settings.buyMode;
    },

    setBuyMode(mode) {
      if (!config.buyModes.includes(mode) || mode === state.settings.buyMode) return false;
      state.settings.buyMode = mode;
      emit('buyMode', { mode });
      return true;
    },

    quote(unitId, mode = state.settings.buyMode) {
      return quoteBuy(state, unitId, mode, config);
    },

    // Seçili moda göre birim satın alır. Para yetmiyorsa hiçbir şey değişmez;
    // bakiye hiçbir koşulda negatife düşmez.
    buy(unitId, mode = state.settings.buyMode) {
      const q = quoteBuy(state, unitId, mode, config);
      if (!q.affordable || !(q.cost > 0)) return { ok: false, ...q };
      state.money = Math.max(0, state.money - q.cost);
      state.units[unitId] += q.count;
      state.stats.unitsBought += q.count;
      state.stats.spent += q.cost;
      emit('buy', { unitId: q.unitId, count: q.count, cost: q.cost });
      return { ok: true, ...q };
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
