import { describe, it, expect, vi } from 'vitest';
// Bu dosya döngü hız bonusunu ölçmez (bkz. tests/cycleSpeed.test.js): gelir elle hesaplanabilsin diye kapalı.
vi.mock('../src/data/config.js', async (importOriginal) => {
  const m = await importOriginal();
  return { ...m, CONFIG: Object.freeze({ ...m.CONFIG, cycle: Object.freeze({ ...m.CONFIG.cycle, speedBoostsIncome: false }) }) };
});

import { createGame } from '../src/core/game.js';
import { createInitialState } from '../src/core/state.js';
import { incomePerSecond, clickValue } from '../src/economy/income.js';
import { UPGRADES, findUpgrade } from '../src/data/upgrades/index.js';
import { QUESTS } from '../src/data/quests/index.js';
import { findUnit } from '../src/data/stages/index.js';
import { affordableUpgradeCount, upgradeStatus } from '../src/economy/upgrades.js';
import { conditionValues } from '../src/economy/unlocks.js';
import { CONFIG } from '../src/data/config.js';
import { CONFIG as CFG_K } from '../src/data/config.js';
import { koy as KOY_K } from '../src/data/stages/koy.js';
import { formatMoney as FM_K, formatRate as FR_K } from '../src/economy/numbers.js';
const K = CFG_K.incomeScale * KOY_K.economy.incomeMultiplier; // gelir ölçeği × Köy çarpanı


const stateWith = (patch = {}) => {
  const s = createInitialState(0);
  Object.assign(s.units, patch.units ?? {});
  delete patch.units;
  Object.assign(s.stats, patch.stats ?? {});
  delete patch.stats;
  return Object.assign(s, patch);
};

describe('veri bütünlüğü', () => {
  it('yükseltme hedefleri ve kilitleri geçerli birimlere işaret eder', () => {
    for (const u of UPGRADES) {
      if (u.effect.target) expect(findUnit(u.effect.target)).toBeTruthy();
      if (u.unlock.unit) expect(findUnit(u.unlock.unit)).toBeTruthy();
      expect(u.cost).toBeGreaterThan(0);
    }
  });

  it('görev hedefleri geçerli, ödüller pozitif', () => {
    for (const q of QUESTS) {
      expect(() => conditionValues(createInitialState(), q.goal, {})).not.toThrow();
      if (q.goal.unit) expect(findUnit(q.goal.unit)).toBeTruthy();
      expect(q.reward.money).toBeGreaterThan(0);
    }
  });
});

describe('yükseltmeler', () => {
  it('birim çarpanı yalnızca hedef birimi etkiler', () => {
    const s = stateWith({ units: { irgat: 10, ciftci: 10 } });
    const before = incomePerSecond(s); // 5 + 40
    s.upgrades.push('keskin-orak');
    expect(incomePerSecond(s)).toBeCloseTo(before + 5 * K);
  });

  it('aynı birimin çarpanları birbiriyle çarpılır (×2 × ×3 = ×6)', () => {
    const s = stateWith({ units: { irgat: 10 }, upgrades: ['keskin-orak', 'tirpan'] });
    expect(incomePerSecond(s)).toBeCloseTo(5 * 6 * K);
  });

  it('aşama çarpanı bütün Köy birimlerine uygulanır', () => {
    const s = stateWith({ units: { irgat: 10, esek: 1 } });
    const before = incomePerSecond(s);
    s.upgrades.push('imece', 'koy-pazari');
    expect(incomePerSecond(s)).toBeCloseTo(before * 3);
  });

  it('tıklama çarpanı tıklama değerini katlar', () => {
    const s = stateWith();
    const before = clickValue(s);
    s.upgrades.push('nasirli-eller');
    expect(clickValue(s)).toBeCloseTo(before * 2);
  });

  it('durumlar: kilitli → alınabilir → alındı (değerler veri dosyasından)', () => {
    const orak = findUpgrade('keskin-orak');
    const g = createGame({ state: stateWith({ money: orak.cost * 3 }) });
    expect(upgradeStatus(g.state, orak)).toMatchObject({ locked: true, affordable: false });
    expect(g.buyUpgrade('keskin-orak')).toEqual({ ok: false, reason: 'locked' });

    g.state.units.irgat = orak.unlock.value;
    expect(upgradeStatus(g.state, orak)).toMatchObject({ locked: false, affordable: true });
    expect(affordableUpgradeCount(g.state)).toBe(1);
    expect(g.buyUpgrade('keskin-orak')).toEqual({ ok: true });
    expect(g.state.money).toBe(orak.cost * 2);
    expect(g.state.stats.spent).toBe(orak.cost);
    expect(g.buyUpgrade('keskin-orak')).toEqual({ ok: false, reason: 'purchased' });
    expect(affordableUpgradeCount(g.state)).toBe(0);
  });

  it('para yetmiyorsa alınmaz; bilinmeyen kimlik reddedilir', () => {
    const orak = findUpgrade('keskin-orak');
    const g = createGame({ state: stateWith({ money: orak.cost - 1, units: { irgat: orak.unlock.value } }) });
    expect(g.buyUpgrade('keskin-orak')).toEqual({ ok: false, reason: 'money' });
    expect(g.state.money).toBe(orak.cost - 1);
    expect(g.buyUpgrade('yok')).toEqual({ ok: false, reason: 'unknown' });
  });

  it('yükseltmeler aynı birime sırayla gelir: ilki daha erken açılır ve daha ucuzdur', () => {
    const orak = findUpgrade('keskin-orak');
    const tirpan = findUpgrade('tirpan');
    expect(orak.unlock.value).toBeLessThan(tirpan.unlock.value);
    expect(orak.cost).toBeLessThan(tirpan.cost);
  });
});

describe('görevler', () => {
  it('aynı anda en fazla 3 aktif görev, zincir sırasıyla', () => {
    const g = createGame({ state: stateWith() });
    expect(g.activeQuests().map((e) => e.quest.id)).toEqual(['k-ilk-adim', 'k-ilk-isci', 'k-tarla']);
    expect(CONFIG.quests.activeCount).toBe(3);
  });

  it('ilerleme hedefle sınırlanır ve tamamlanınca işaretlenir', () => {
    const g = createGame({ state: stateWith({ stats: { clicks: 4 } }) });
    expect(g.activeQuests()[0]).toMatchObject({ current: 4, target: 10, complete: false });
    g.state.stats.clicks = 50;
    expect(g.activeQuests()[0]).toMatchObject({ current: 10, complete: true });
  });

  it('tamamlanmamış görevin ödülü alınamaz', () => {
    const g = createGame({ state: stateWith() });
    expect(g.claimQuest('k-ilk-adim')).toEqual({ ok: false, reason: 'incomplete' });
    expect(g.state.money).toBe(0);
  });

  it('ödül alınınca para eklenir, sıradaki görev açılır', () => {
    const g = createGame({ state: stateWith({ stats: { clicks: 10 } }) });
    expect(g.claimQuest('k-ilk-adim')).toEqual({ ok: true, amount: 25, gems: 0, repeat: false });
    expect(g.state.money).toBe(25);
    expect(g.state.totalEarned).toBe(25);
    expect(g.state.stats).toMatchObject({ questsClaimed: 1, questEarned: 25 });
    expect(g.activeQuests().map((e) => e.quest.id)).toEqual(['k-ilk-isci', 'k-tarla', 'k-nasir']);
    expect(g.claimQuest('k-ilk-adim')).toEqual({ ok: false, reason: 'inactive' });
  });

  it('henüz aktif olmayan veya bilinmeyen görev reddedilir', () => {
    const g = createGame({ state: stateWith({ totalEarned: 1e12 }) });
    expect(g.claimQuest('k-zengin')).toEqual({ ok: false, reason: 'inactive' });
    expect(g.claimQuest('yok')).toEqual({ ok: false, reason: 'unknown' });
  });

  it('saniyelik gelir görevi reklam çarpanıyla değil taban gelirle ölçülür', () => {
    let t = 0;
    const s = stateWith({ quests: { claimed: QUESTS.slice(0, 7).map((q) => q.id) }, units: { irgat: 10 } }); // 5/sn (500/sn görevinin altında)
    const g = createGame({ state: s, now: () => t, wheelRng: () => 0 }); // çark ilk dilim
    g.watchAd();
    expect(g.incomePerSecond()).toBeCloseTo(5 * K * CONFIG.adBoost.wheel[0]);
    const q = g.activeQuests().find((e) => e.quest.id === 'k-500sn');
    expect(q.current).toBeCloseTo(5 * K);
    expect(q.complete).toBe(false);
  });

  it('bütün görevler bitince aktif liste boş', () => {
    const g = createGame({ state: stateWith({ quests: { claimed: QUESTS.map((q) => q.id) } }) });
    expect(g.activeQuests()).toEqual([]);
  });
});

describe('reklam ödülü — çark çarpanı (TEST SİMÜLASYONU)', () => {
  const MIN = 60_000;
  const W = CONFIG.adBoost.wheel[0]; // çark ilk dilimi (×8)
  const setup = (units = { irgat: 10 }) => {
    let t = 1_000_000;
    // Çark hep ilk dilimde (×W) dursun: bu testler süre hesabını ölçer
    const game = createGame({ state: stateWith({ units }), now: () => t, wheelRng: () => 0 });
    return { game, advance: (ms) => (t += ms), at: () => t };
  };

  it('ayarlar: çark ×4/×8/×12, 60 dakika, en fazla 4 saat, sınırsız yeniden çevirme', () => {
    expect([...new Set(CONFIG.adBoost.wheel)].sort((a, b) => a - b)).toEqual([4, 8, 12]);
    expect(CONFIG.adBoost.respins).toBe(Infinity);
    expect(CONFIG.adBoost).toMatchObject({ multiplier: 4, durationSeconds: 3600, maxSeconds: 14400 });
  });

  it('izlenince 60 dakika boyunca gelir ve tıklama çark çarpanı kadar artar', () => {
    const { game } = setup();
    const ips = game.incomePerSecond();
    const click = game.clickValue();
    expect(game.watchAd()).toMatchObject({ ok: true, addedSeconds: 3600, remainingSeconds: 3600 });
    expect(game.boostRemainingSeconds()).toBe(3600);
    expect(game.incomePerSecond()).toBeCloseTo(ips * W);
    expect(game.clickValue()).toBeCloseTo(click * W);
    expect(game.baseIncomePerSecond()).toBeCloseTo(ips);
    expect(game.state.stats.adsWatched).toBe(1);
  });

  it('tick: aktifken çark çarpanı kadar kazandırır', () => {
    const { game, advance } = setup(); // 5/sn
    game.watchAd();
    advance(10_000);
    expect(game.tick(10)).toBeCloseTo(50 * W * K);
  });

  it('süre tam 60. dakikada biter', () => {
    const { game, advance } = setup();
    game.watchAd();
    advance(59 * MIN);
    expect(game.boostMultiplier()).toBe(W);
    advance(MIN);
    expect(game.boostRemainingSeconds()).toBe(0);
    expect(game.boostMultiplier()).toBe(1);
  });

  it('süre bir karenin ortasında biterse yalnızca kalan kısım katlanır', () => {
    const { game, advance } = setup(); // 5/sn
    game.watchAd();
    advance(59 * MIN + 50_000); // 10 sn kaldı
    game.tick(0); // geçersiz dt, etkisiz
    advance(30_000); // sekme 30 sn arka planda kaldı; süre 20 sn önce bitti
    // 10 sn × W + 20 sn × 1 eşdeğeri × 5/sn
    expect(game.tick(30)).toBeCloseTo((10 * W + 20) * 5 * K);
  });

  it('üst üste izlemek süreyi uzatır, en fazla 4 saat', () => {
    const { game, advance } = setup();
    game.watchAd();
    advance(30 * MIN);
    expect(game.watchAd()).toMatchObject({ ok: true, remainingSeconds: 5400 });
    game.watchAd(); // 9000
    game.watchAd(); // 12600
    expect(game.watchAd()).toMatchObject({ addedSeconds: 1800, remainingSeconds: 14400 }); // sınıra kadar eklenir
    expect(game.boostRemainingSeconds()).toBe(14400);
    expect(game.canWatchAd()).toBe(false);
    expect(game.watchAd()).toEqual({ ok: false, reason: 'max' });
    advance(MIN);
    expect(game.canWatchAd()).toBe(true);
    expect(game.watchAd()).toMatchObject({ addedSeconds: 60, remainingSeconds: 14400 });
  });
});
