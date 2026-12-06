import { describe, it, expect, vi } from 'vitest';
// Bu dosya döngü hız bonusunu ölçmez (bkz. tests/cycleSpeed.test.js): gelir elle hesaplanabilsin diye kapalı.
vi.mock('../src/data/config.js', async (importOriginal) => {
  const m = await importOriginal();
  return { ...m, CONFIG: Object.freeze({ ...m.CONFIG, cycle: Object.freeze({ ...m.CONFIG.cycle, speedBoostsIncome: false }) }) };
});

import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { incomePerSecond, clickValue, computeModifiers } from '../src/economy/income.js';
import { quoteBuy } from '../src/economy/purchase.js';
import { isUnlocked, unlockProgress } from '../src/economy/unlocks.js';
import { STAGES, findUnit } from '../src/data/stages/index.js';
import { koy } from '../src/data/stages/koy.js';
import { CONFIG } from '../src/data/config.js';

// Gelir ölçeği × Köy çarpanı: aşağıdaki "ham" değerler bununla çarpılır
const K = CONFIG.incomeScale * koy.economy.incomeMultiplier;

const withUnits = (units, extra = {}) => {
  const s = createInitialState(0);
  Object.assign(s.units, units);
  return Object.assign(s, extra);
};

describe('Köy aşama verisi', () => {
  it('6 birim, onaylanan sırada', () => {
    expect(koy.units.map((u) => u.name)).toEqual([
      'Irgatlar',
      'Çiftçiler',
      'Eşekler',
      'Atlar',
      'Öküz Arabaları',
      'Köy Ağası',
    ]);
  });

  it('fiyatlar ve kilit eşikleri sırayla artar', () => {
    for (let i = 1; i < koy.units.length; i++) {
      expect(koy.units[i].baseCost).toBeGreaterThan(koy.units[i - 1].baseCost);
    }
  });

  it('her birimin geçerli bir portresi var', async () => {
    const { icons } = await import('../src/assets/icons/index.js');
    for (const u of koy.units) expect(icons[u.icon]).toMatch(/^<svg/);
  });

  it('birim kimlikleri benzersiz ve bulunabilir', () => {
    for (const s of STAGES) for (const u of s.units) expect(findUnit(u.id).unit).toBe(u);
  });
});

describe('gelir hesabı', () => {
  it('birim yokken 0', () => {
    expect(incomePerSecond(createInitialState())).toBe(0);
  });

  it('doğrudan üretim: taban gelir × seviye', () => {
    expect(incomePerSecond(withUnits({ irgat: 10 }))).toBeCloseTo(5 * K);
    expect(incomePerSecond(withUnits({ ciftci: 3 }))).toBeCloseTo(12 * K);
  });

  it('dönüm noktası (25. seviye) geliri ikiye katlar', () => {
    expect(incomePerSecond(withUnits({ irgat: 24 }))).toBeCloseTo(12 * K);
    expect(incomePerSecond(withUnits({ irgat: 25 }))).toBeCloseTo(25 * K);
  });

  it('Öküz Arabaları yalnızca Çiftçileri seviye başına %2 artırır', () => {
    const base = incomePerSecond(withUnits({ ciftci: 10, irgat: 10 }));
    const boosted = incomePerSecond(withUnits({ ciftci: 10, irgat: 10, okuz: 5 }));
    const okuzOwn = 1600 * 5 * K;
    // Çiftçi geliri 40 → 40 × 1,10 = 44; Irgat değişmez (5)
    expect(boosted - okuzOwn).toBeCloseTo((44 + 5) * K);
    expect(base).toBeCloseTo(45 * K);
  });

  it('Köy Ağası doğrudan üretmez, bütün Köy birimlerini açılınca %100, sonra her seviye %25 artırır', () => {
    expect(incomePerSecond(withUnits({ aga: 3 }))).toBe(0);
    const base = incomePerSecond(withUnits({ irgat: 10, esek: 2 }));
    expect(incomePerSecond(withUnits({ irgat: 10, esek: 2, aga: 3 }))).toBeCloseTo(base * 2.5); // 1 + 1 + 0,25·2
  });

  it('bonuslar çarpımsal birleşir', () => {
    // ciftci 10: 40 × (1 + 0,02·5) × (1 + 1 + 0,25) = 99 ; okuz 5: 8000 × 2,25 = 18000
    expect(incomePerSecond(withUnits({ ciftci: 10, okuz: 5, aga: 2 }))).toBeCloseTo((99 + 18000) * K);
  });

  it('aşama gelir çarpanı uygulanır', () => {
    const stage = { ...koy, economy: { ...koy.economy, incomeMultiplier: 3 } };
    expect(incomePerSecond(withUnits({ irgat: 10 }), CONFIG, [stage])).toBeCloseTo(15 * CONFIG.incomeScale);
  });
});

describe('tıklama değeri', () => {
  it('Irgatlar tıklamayı seviye başına %2 artırır', () => {
    const s = withUnits({ irgat: 10 }); // ips = 5 × K
    expect(computeModifiers(s).clickMultiplier).toBeCloseTo(1.2);
    expect(clickValue(s)).toBeCloseTo((1 + 0.05 * 5 * K) * 1.2);
  });
});

describe('kilitler', () => {
  it('Irgatlar her zaman açık, Çiftçiler toplam 60 kazançta açılır', () => {
    const s = createInitialState();
    expect(isUnlocked(s, findUnit('irgat').unit)).toBe(true);
    expect(isUnlocked(s, findUnit('ciftci').unit)).toBe(false);
    s.totalEarned = 30;
    expect(unlockProgress(s, findUnit('ciftci').unit.unlock)).toBe(0.5);
    s.totalEarned = 60;
    expect(isUnlocked(s, findUnit('ciftci').unit)).toBe(true);
  });

  it('para harcansa bile açılan birim kilitlenmez (toplam kazanca bağlı)', () => {
    const s = withUnits({}, { totalEarned: 1000, money: 0 });
    expect(isUnlocked(s, findUnit('esek').unit)).toBe(true);
  });

  it('unitLevel koşulu', () => {
    const s = withUnits({ irgat: 5 });
    expect(unlockProgress(s, { type: 'unitLevel', unit: 'irgat', value: 10 })).toBe(0.5);
  });
});

describe('satın alma', () => {
  const rich = (money, units = {}) => createGame({ state: withUnits(units, { money, totalEarned: 1e12 }) });

  it('x1: parayı düşer, seviyeyi artırır', () => {
    const g = rich(100);
    const r = g.buy('irgat', 1);
    expect(r).toMatchObject({ ok: true, count: 1, cost: 10 });
    expect(g.state.money).toBe(90);
    expect(g.state.units.irgat).toBe(1);
    expect(g.quote('irgat', 1).cost).toBeCloseTo(10 * koy.economy.costGrowth);
  });

  it('x10 ve x100 toplu fiyatla alır', () => {
    const g = rich(1e12);
    const q = g.quote('ciftci', 10);
    g.buy('ciftci', 10);
    expect(g.state.units.ciftci).toBe(10);
    expect(g.state.money).toBeCloseTo(1e12 - q.cost);
    g.buy('irgat', 100);
    expect(g.state.units.irgat).toBe(100);
  });

  it('Maks: paranın yettiği en fazla adedi alır', () => {
    const g = rich(1000);
    const r = g.buy('irgat', 'max');
    expect(r.ok).toBe(true);
    expect(g.state.money).toBeGreaterThanOrEqual(0);
    expect(g.quote('irgat', 1).cost).toBeGreaterThan(g.state.money);
  });

  it('para yetmiyorsa hiçbir şey değişmez', () => {
    const g = rich(50);
    expect(g.buy('irgat', 10).ok).toBe(false);
    expect(g.buy('ciftci', 1).ok).toBe(false);
    expect(g.state.money).toBe(50);
    expect(g.state.units).toMatchObject({ irgat: 0, ciftci: 0 });
  });

  it('Maks modunda para hiçbir şeye yetmiyorsa 1 adetin fiyatını gösterir, alım yapmaz', () => {
    const q = quoteBuy(withUnits({}, { money: 5 }), 'irgat', 'max');
    expect(q).toMatchObject({ count: 1, cost: 10, affordable: false });
  });

  it('kilitli birim satın alınamaz', () => {
    const g = createGame({ state: withUnits({}, { money: 1e9, totalEarned: 0 }) });
    const r = g.buy('aga', 1);
    expect(r).toMatchObject({ ok: false, locked: true });
    expect(g.state.money).toBe(1e9);
  });

  it('bakiye hiçbir alım dizisinde negatife düşmez', () => {
    const g = rich(123456.789);
    for (let i = 0; i < 500; i++) {
      const id = ['irgat', 'ciftci', 'esek', 'at'][i % 4];
      g.buy(id, ['max', 1, 10, 100][i % 4]);
      expect(g.state.money).toBeGreaterThanOrEqual(0);
    }
  });

  it('istatistikleri günceller ve olay gönderir', () => {
    const g = rich(100);
    const events = [];
    g.subscribe((type, p) => events.push([type, p]));
    g.buy('irgat', 1);
    expect(g.state.stats).toMatchObject({ unitsBought: 1, spent: 10 });
    expect(events).toContainEqual(['buy', { unitId: 'irgat', count: 1, cost: 10 }]);
  });

  it('satın alma modu değiştirilir, geçersiz mod reddedilir', () => {
    const g = rich(0);
    expect(g.setBuyMode(10)).toBe(true);
    expect(g.buyMode).toBe(10);
    expect(g.setBuyMode(7)).toBe(false);
    expect(g.buyMode).toBe(10);
    expect(() => g.quote('irgat', 7)).toThrow();
  });

  it('satın alma sonrası saniyelik gelir artar ve tick ile para birikir', () => {
    const g = rich(10);
    g.buy('irgat', 1);
    expect(g.incomePerSecond()).toBeCloseTo(0.5 * K);
    g.tick(10.5); // 7 tam döngü (1,5 sn)
    expect(g.state.money).toBeCloseTo(10.5 * 0.5 * K);
  });
});

describe('tıklama üst sınırı', () => {
  it('bir tıklama en fazla taban × çarpan + 1 saniyelik gelir kazandırır', async () => {
    const { createInitialState } = await import('../src/core/state.js');
    const { clickValue, isClickCapped, incomePerSecond, computeModifiers } = await import('../src/economy/income.js');
    const { CONFIG } = await import('../src/data/config.js');
    const s = createInitialState(0);
    s.totalEarned = 1e30;
    Object.assign(s.units, { aga: 1, kaymakam: 1, irgat: 600, cirak: 600, ciftci: 50 });
    const ips = incomePerSecond(s);
    const mult = computeModifiers(s).clickMultiplier;
    expect((CONFIG.click.base + CONFIG.click.incomeShare * ips) * mult).toBeGreaterThan(ips); // sınırsız olsa aşardı
    expect(clickValue(s)).toBeCloseTo(CONFIG.click.base * mult + CONFIG.click.maxIncomeSeconds * ips, 6);
    expect(isClickCapped(s)).toBe(true);
  });

  it('yeni oyunda (gelir yokken) tıklama sınırda sayılmaz ve taban değeri verir', async () => {
    const { createInitialState } = await import('../src/core/state.js');
    const { clickValue, isClickCapped } = await import('../src/economy/income.js');
    const s = createInitialState(0);
    expect(isClickCapped(s)).toBe(false);
    expect(clickValue(s)).toBe(1);
  });

  it('sınır kapatılırsa (maxIncomeSeconds yok) eski formül geçerlidir', async () => {
    const { createInitialState } = await import('../src/core/state.js');
    const { clickValue, incomePerSecond, computeModifiers } = await import('../src/economy/income.js');
    const { CONFIG } = await import('../src/data/config.js');
    const s = createInitialState(0);
    Object.assign(s.units, { irgat: 300 });
    const config = { ...CONFIG, click: { base: 1, incomeShare: 0.05 } };
    const ips = incomePerSecond(s);
    expect(clickValue(s, config, ips)).toBeCloseTo((1 + 0.05 * ips) * computeModifiers(s).clickMultiplier, 6);
  });
});

describe('tıklama sınırı arayüzde', () => {
  it('sınıra ulaşınca tıklama bonusunda "sınırda" yazar', async () => {
    const { createInitialState } = await import('../src/core/state.js');
    const { createGame } = await import('../src/core/game.js');
    const { createApp } = await import('../src/ui/app.js');
    const s = createInitialState(0);
    s.totalEarned = 1e30;
    Object.assign(s.units, { aga: 1, kaymakam: 1, irgat: 600, cirak: 600, ciftci: 50 });
    document.body.innerHTML = '<div id="app"></div>';
    createApp(document.getElementById('app'), { game: createGame({ state: s }), autoStart: false });
    const fx = document.querySelector('[data-unit="irgat"] .unit__effect');
    expect(fx.textContent).toContain('sınırda');
    expect(fx.classList.contains('is-capped')).toBe(true);
  });
});
