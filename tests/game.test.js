import { STAGES } from '../src/data/stages/index.js';
import { describe, it, expect, vi } from 'vitest';
import { createGame } from '../src/core/game.js';
import { createInitialState } from '../src/core/state.js';
import { clickValue, incomePerSecond } from '../src/economy/income.js';
import { CONFIG } from '../src/data/config.js';

describe('oyun durumu', () => {
  it('başlangıç durumu sıfır bakiye ile başlar', () => {
    const s = createInitialState(1000);
    expect(s).toMatchObject({ version: 1, money: 0, totalEarned: 0, createdAt: 1000 });
    expect(s.stats).toEqual({ clicks: 0, clickEarned: 0, autoEarned: 0, unitsBought: 0, spent: 0, offlineEarned: 0, questsClaimed: 0, questEarned: 0, adsWatched: 0, pestsCleared: 0, pestEarned: 0, gemsEarned: 0, incidentsResolved: 0, incidentsAutoResolved: 0, gemsSpent: 0, shopPurchases: 0, gemsGifted: 0, completedAt: 0 });
    expect(s.incidents).toEqual({ active: null, nextAt: 0 });
    expect(s.gems).toBe(0);
    expect(s.upgrades).toEqual([]);
    expect(s.quests).toEqual({ claimed: [], run: [] });
    expect(s.boosts).toEqual({ adEndsAt: 0 });
    expect(s.lastSeen).toBe(1000);
    expect(s.units).toEqual(Object.fromEntries(STAGES.flatMap((st) => st.units.map((u) => [u.id, 0]))));
    expect(Object.keys(s.units).slice(0, 6)).toEqual(['irgat', 'ciftci', 'esek', 'at', 'okuz', 'aga']);
    expect(s.settings.buyMode).toBe(1);
  });

  it('durum JSON ile kayıpsız serileştirilebilir', () => {
    const s = createInitialState(1);
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});

describe('ekonomi formülleri', () => {
  it('henüz birim yokken saniyelik gelir 0', () => {
    expect(incomePerSecond(createInitialState())).toBe(0);
  });

  it('tıklama değeri = taban + saniyelik gelirin payı', () => {
    const cfg = { ...CONFIG, click: { base: 2, incomeShare: 0.1 } };
    expect(clickValue({}, cfg, 0)).toBe(2);
    expect(clickValue({}, cfg, 500)).toBe(52);
  });
});

describe('createGame', () => {
  it('Üretim Yap bakiyeyi taban tıklama değeri kadar artırır', () => {
    const game = createGame();
    expect(game.click()).toBe(CONFIG.click.base);
    game.click();
    expect(game.state.money).toBe(2 * CONFIG.click.base);
    expect(game.state.totalEarned).toBe(2 * CONFIG.click.base);
    expect(game.state.stats.clicks).toBe(2);
    expect(game.state.stats.clickEarned).toBe(2 * CONFIG.click.base);
  });

  it('tıklama, saniyelik gelirle ölçeklenir', () => {
    const game = createGame({ rules: { incomePerSecond: () => 1000 } });
    expect(game.clickValue()).toBe(CONFIG.click.base + CONFIG.click.incomeShare * 1000);
    expect(game.click()).toBe(51);
  });

  it('tick, geçen süre × saniyelik gelir kadar kazandırır', () => {
    const game = createGame({ rules: { incomePerSecond: () => 12.5 } });
    expect(game.tick(2)).toBe(25);
    game.tick(0.5);
    expect(game.state.money).toBeCloseTo(31.25);
    expect(game.state.stats.autoEarned).toBeCloseTo(31.25);
    expect(game.state.stats.clickEarned).toBe(0);
  });

  it('küçük karelerin toplamı tek büyük adımla aynı sonucu verir (kare hızından bağımsız)', () => {
    const a = createGame({ rules: { incomePerSecond: () => 7 } });
    const b = createGame({ rules: { incomePerSecond: () => 7 } });
    for (let i = 0; i < 600; i++) a.tick(1 / 60);
    b.tick(10);
    expect(a.state.money).toBeCloseTo(b.state.money, 6);
  });

  it('geçersiz süre veya gelir bakiyeyi bozmaz', () => {
    const game = createGame({ rules: { incomePerSecond: () => 10 } });
    for (const dt of [0, -5, NaN, Infinity, undefined]) game.tick(dt);
    expect(game.state.money).toBe(0);

    const broken = createGame({ rules: { incomePerSecond: () => NaN, clickValue: () => -3 } });
    broken.tick(1);
    broken.click();
    expect(broken.state.money).toBe(0);
    expect(Number.isFinite(broken.state.money)).toBe(true);
  });

  it('tıklamada abonelere olay gönderir', () => {
    const game = createGame();
    const spy = vi.fn();
    game.subscribe(spy);
    game.click();
    expect(spy).toHaveBeenCalledWith('click', { amount: CONFIG.click.base });
  });
});
