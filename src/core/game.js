import { CONFIG } from '../data/config.js';
import { createInitialState } from './state.js';
import { incomePerSecond, clickValue } from '../economy/income.js';
import { quoteBuy } from '../economy/purchase.js';
import { findUpgrade, upgradeStatus } from '../economy/upgrades.js';
import { activeQuests } from '../economy/quests.js';
import { findQuest } from '../data/quests/index.js';
import { stageStatuses } from '../economy/stages.js';
import {
  applyAdBoost,
  boostMultiplier,
  boostRemainingSeconds,
  boostedSecondsBetween,
  canExtendBoost,
} from '../economy/boosts.js';

const isPositiveNumber = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0;

/**
 * Oyun mantığının tek giriş noktası. Arayüz durumu yalnızca bu nesnenin metotlarıyla değiştirir.
 * @param rules  testlerde ekonomi fonksiyonlarını değiştirmek için
 * @param now    duvar saati (ms); 2x kazanç süresi için. Testlerde sahte saat verilir.
 */
export function createGame({ state = createInitialState(), config = CONFIG, rules = {}, now = () => Date.now() } = {}) {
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

  function spend(cost) {
    state.money = Math.max(0, state.money - cost);
    state.stats.spent += cost;
  }

  // Taban gelir: birimler + bonuslar + yükseltmeler (reklam çarpanı hariç)
  const baseIps = () => calc.incomePerSecond(state, config);
  const multiplier = () => boostMultiplier(state, now(), config);

  return {
    get state() {
      return state;
    },
    get config() {
      return config;
    },
    now,

    baseIncomePerSecond: baseIps,
    /** Ekranda gösterilen saniyelik gelir (aktif 2x dahil). */
    incomePerSecond: () => baseIps() * multiplier(),
    boostMultiplier: multiplier,
    /** Tıklama değeri: taban formül (taban gelirle) × aktif 2x. */
    clickValue: () => calc.clickValue(state, config, baseIps()) * multiplier(),

    click() {
      const amount = earn(this.clickValue());
      state.stats.clicks += 1;
      state.stats.clickEarned += amount;
      emit('click', { amount });
      return amount;
    },

    /**
     * dtSeconds: son güncellemeden bu yana geçen gerçek süre (saniye).
     * 2x süresi bu aralığın ortasında bittiyse yalnızca çarpanlı kısım ikiye katlanır.
     */
    tick(dtSeconds) {
      if (!isPositiveNumber(dtSeconds)) return 0;
      const t = now();
      const boosted = boostedSecondsBetween(state, t - dtSeconds * 1000, t);
      const effective = dtSeconds + boosted * (config.adBoost.multiplier - 1);
      const amount = earn(baseIps() * effective);
      state.stats.autoEarned += amount;
      return amount;
    },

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

    // ——— Birimler ———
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
      spend(q.cost);
      state.units[unitId] += q.count;
      state.stats.unitsBought += q.count;
      emit('buy', { unitId: q.unitId, count: q.count, cost: q.cost });
      return { ok: true, ...q };
    },

    // ——— Yükseltmeler ———
    buyUpgrade(id) {
      const upgrade = findUpgrade(id);
      if (!upgrade) return { ok: false, reason: 'unknown' };
      const st = upgradeStatus(state, upgrade);
      if (st.purchased) return { ok: false, reason: 'purchased' };
      if (st.locked) return { ok: false, reason: 'locked' };
      if (!st.affordable) return { ok: false, reason: 'money' };
      spend(upgrade.cost);
      state.upgrades.push(id);
      emit('upgrade', { id });
      return { ok: true };
    },

    // ——— Görevler ———
    activeQuests() {
      return activeQuests(state, { incomePerSecond: baseIps() }, config);
    },

    claimQuest(id) {
      const entry = this.activeQuests().find((q) => q.quest.id === id);
      if (!entry) return { ok: false, reason: findQuest(id) ? 'inactive' : 'unknown' };
      if (!entry.complete) return { ok: false, reason: 'incomplete' };
      const amount = earn(entry.quest.reward.money);
      state.quests.claimed.push(id);
      state.stats.questsClaimed += 1;
      state.stats.questEarned += amount;
      emit('quest', { id, amount });
      return { ok: true, amount };
    },

    // ——— Aşamalar ———
    stageStatuses: () => stageStatuses(state),

    get currentStage() {
      return state.stages.current;
    },

    /** Görüntülenen aşamayı değiştirir (yalnızca açık aşamalar ve sıradaki kilitli aşama). */
    viewStage(id) {
      const st = stageStatuses(state).find((s) => s.stage.id === id);
      if (!st?.viewable || id === state.stages.current) return false;
      state.stages.current = id;
      emit('stage', { id });
      return true;
    },

    /** Yeni açılmış ama henüz bildirilmemiş aşamaları döner ve bildirildi olarak işaretler. */
    takeNewlyUnlockedStages() {
      const fresh = stageStatuses(state).filter((s) => s.unlocked && !state.stages.announced.includes(s.stage.id));
      for (const s of fresh) state.stages.announced.push(s.stage.id);
      return fresh.map((s) => s.stage);
    },

    // ——— Reklam ödülü (TEST SİMÜLASYONU) ———
    boostRemainingSeconds: () => boostRemainingSeconds(state, now()),
    canWatchAd: () => canExtendBoost(state, now(), config),

    watchAd() {
      if (!canExtendBoost(state, now(), config)) return { ok: false, reason: 'max' };
      const r = applyAdBoost(state, now(), config);
      state.stats.adsWatched += 1;
      emit('adBoost', r);
      return { ok: true, ...r };
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
