import { describe, it, expect } from 'vitest';
import { createGame } from '../src/core/game.js';
import { createInitialState } from '../src/core/state.js';
import { bootGame } from '../src/core/boot.js';
import { CONFIG } from '../src/data/config.js';
import { findShopItem } from '../src/data/shop/index.js';
import { effectiveSecondsBetween, offlineMaxSeconds, permanentIncomeMultiplier } from '../src/economy/shop.js';
import { sanitizeState } from '../src/systems/save.js';
import { CONFIG as CFG_K } from '../src/data/config.js';
import { koy as KOY_K } from '../src/data/stages/koy.js';
import { computeOffline as CO_K } from '../src/economy/offline.js';
const K = CFG_K.incomeScale * KOY_K.economy.incomeMultiplier; // gelir ölçeği × Köy çarpanı


const item = (id) => findShopItem(id);

function setup({ gems = 1000, units = { irgat: 10 }, t = 10_000_000 } = {}) {
  const state = createInitialState(t);
  state.gems = gems;
  Object.assign(state.units, units);
  const clock = { t };
  const game = createGame({ state, now: () => clock.t, rng: () => 0 });
  return { game, state, clock };
}

describe('market satın alma', () => {
  it('elmas yetmiyorsa hiçbir şey değişmez', () => {
    const { game, state } = setup({ gems: 2 });
    expect(game.buyShopItem('zaman-1')).toMatchObject({ ok: false, reason: 'gems' });
    expect(state.gems).toBe(2);
    expect(game.buyShopItem('yok')).toMatchObject({ ok: false, reason: 'unknown' });
  });

  it('zaman atlama taban geliri × süre kadar para verir', () => {
    const { game, state } = setup();
    const ips = game.baseIncomePerSecond();
    const r = game.buyShopItem('zaman-1');
    expect(r.ok).toBe(true);
    expect(r.money).toBeCloseTo(ips * 3600);
    expect(state.money).toBeCloseTo(ips * 3600);
    expect(state.gems).toBe(1000 - item('zaman-1').price);
    expect(state.stats.gemsSpent).toBe(item('zaman-1').price);
  });

  it('hız iksiri kazancı ×3 yapar ve reklamla çarpılır', () => {
    const { game } = setup();
    const base = game.incomePerSecond();
    game.buyShopItem('hiz-iksiri');
    expect(game.incomePerSecond()).toBeCloseTo(base * 3);
    game.watchAd();
    expect(game.incomePerSecond()).toBeCloseTo(base * 3 * game.adMultiplier());
  });

  it('iksir süresi uzar ama üst sınırı aşmaz', () => {
    const { game } = setup();
    const { seconds, maxSeconds } = item('hiz-iksiri').effect;
    game.buyShopItem('hiz-iksiri');
    expect(game.shopRemaining('potion')).toBe(seconds);
    for (let i = 0; i < 10; i++) game.buyShopItem('hiz-iksiri');
    expect(game.shopRemaining('potion')).toBe(maxSeconds);
    expect(game.buyShopItem('hiz-iksiri')).toMatchObject({ ok: false, reason: 'max' });
  });

  it('iksir karenin ortasında biterse yalnızca kalan kısım katlanır', () => {
    const { game, state, clock } = setup();
    const ips = game.baseIncomePerSecond();
    game.buyShopItem('hiz-iksiri');
    clock.t += (item('hiz-iksiri').effect.seconds + 10) * 1000; // 10 sn önce bitti
    const before = state.money;
    game.tick(20); // 10 sn ×3 + 10 sn ×1
    expect(state.money - before).toBeCloseTo(ips * (10 * 3 + 10));
  });

  it('reklam ve iksir birlikteyken çarpanlar çarpılır (aralık hesabı)', () => {
    const s = createInitialState(0);
    s.boosts.adEndsAt = 10_000; // 10 sn
    s.shop.ends.potion = 4_000; // 4 sn
    // çark sonucu yoksa varsayılan çarpan M: 4 sn ×3M + 6 sn ×M + 10 sn ×1
    const M = CONFIG.adBoost.multiplier;
    expect(effectiveSecondsBetween(s, 0, 20_000)).toBeCloseTo(4 * 3 * M + 6 * M + 10);
  });

  it('bereket kalıcı geliri artırır, seviye sınırı vardır', () => {
    const { game, state } = setup();
    const base = game.incomePerSecond();
    game.buyShopItem('bereket');
    expect(game.incomePerSecond()).toBeCloseTo(base * 1.1);
    const prices = item('bereket').prices;
    for (let i = 1; i < prices.length; i++) game.buyShopItem('bereket');
    expect(state.shop.levels.bereket).toBe(prices.length);
    expect(permanentIncomeMultiplier(state)).toBeCloseTo(1 + 0.1 * prices.length);
    expect(game.buyShopItem('bereket')).toMatchObject({ ok: false, reason: 'max' });
    expect(state.gems).toBe(1000 - prices.reduce((a, b) => a + b, 0));
  });

  it('uzun mesai çevrimdışı süreyi uzatır', () => {
    const { game, state } = setup();
    expect(offlineMaxSeconds(state)).toBe(CONFIG.offline.fullSeconds);
    game.buyShopItem('uzun-mesai');
    expect(offlineMaxSeconds(state)).toBe(CONFIG.offline.fullSeconds + 2 * 3600);
    expect(game.buyShopItem('uzun-mesai')).toMatchObject({ ok: false, reason: 'max' });
  });

  it('haşere yemi haşereleri daha sık çıkarır', () => {
    const plain = setup().game;
    const baited = setup().game;
    baited.buyShopItem('hasere-yemi');
    const stepsUntilPest = (g) => {
      for (let i = 1; i < 1000; i++) {
        g.updatePests(0.5);
        if (g.pests.length) return i;
      }
      return Infinity;
    };
    const a = stepsUntilPest(plain);
    const b = stepsUntilPest(baited);
    expect(b).toBeLessThan(a);
    expect(b).toBeCloseTo(a * item('hasere-yemi').effect.spawnFactor, -1);
  });

  it('kâhya aktif olayı hemen çözer ve sonrakileri kendiliğinden halleder', () => {
    const { game, state, clock } = setup();
    game.startIncident('irgat');
    const r = game.buyShopItem('kahya');
    expect(r.resolvedIncident).toBe('irgat');
    expect(state.incidents.active).toBeNull();

    clock.t = state.incidents.nextAt;
    const next = game.updateIncidents();
    expect(next.autoResolved).toBe(true);
    expect(state.incidents.active).toBeNull();
    expect(state.stats.incidentsAutoResolved).toBe(2);

    // süre bitince olaylar yine çıkar
    clock.t = Math.max(state.incidents.nextAt, state.shop.ends.steward + 1);
    state.incidents.nextAt = clock.t;
    expect(game.updateIncidents().autoResolved).toBeUndefined();
    expect(state.incidents.active).not.toBeNull();
  });
});

describe('market ve kayıt', () => {
  it('kayıt temizliği seviye ve süreleri sınırlar', () => {
    const t = 1_000_000;
    const raw = createInitialState(t);
    raw.shop = { levels: { bereket: 99, sahte: 3 }, ends: { potion: t + 1e12, bait: -1, steward: t + 1000 } };
    const s = sanitizeState(raw, t);
    expect(s.shop.levels).toEqual({ bereket: item('bereket').prices.length });
    expect(s.shop.ends.potion).toBe(t + item('hiz-iksiri').effect.maxSeconds * 1000);
    expect(s.shop.ends.bait).toBe(0);
    expect(s.shop.ends.steward).toBe(t + 1000);
  });

  it('çevrimdışı kazanç uzun mesai ve iksiri hesaba katar', () => {
    const t0 = 50_000_000;
    const state = createInitialState(t0);
    state.units.irgat = 10;
    state.shop.levels['uzun-mesai'] = 1;
    state.shop.ends.potion = t0 + 600_000; // ilk 10 dk ×3
    const ips = createGame({ state: structuredClone(state) }).baseIncomePerSecond();
    const store = { load: () => ({ state: structuredClone(state), source: 'main' }) };
    const now = t0 + 10 * 3600_000; // 10 saat
    const { offline } = bootGame({ saveStore: store, now, clock: () => now });
    const full = 4 * 3600; // Uzun Mesai: 4 saat tam verim
    expect(offline.maxSeconds).toBe(full);
    const plain = CO_K(10 * 3600, ips, CONFIG, { fullSeconds: full }).amount;
    expect(offline.amount).toBeCloseTo(plain + 600 * 2 * ips, -1); // ilk 10 dk iksir ×3
  });

  it('görev elmas ödülü verir', () => {
    const { game, state } = setup({ gems: 0 });
    state.stats.clicks = 1000;
    state.quests.claimed = ['k-ilk-adim', 'k-ilk-isci', 'k-tarla'];
    const r = game.claimQuest('k-nasir');
    expect(r).toMatchObject({ ok: true, gems: 2 });
    expect(state.gems).toBe(2);
  });
});
