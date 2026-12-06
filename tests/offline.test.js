import { describe, it, expect } from 'vitest';
import { computeOffline, offlineEfficiency, offlinePestGroups } from '../src/economy/offline.js';
import { formatDuration } from '../src/economy/numbers.js';
import { offlineQuip } from '../src/ui/components/offlineModal.js';
import { CONFIG } from '../src/data/config.js';

const O = CONFIG.offline;
const H = 3600;

/** Verimin sayısal integrali (test için bağımsız hesap). */
export function integrate(a, b, opts = {}) {
  let sum = 0;
  for (let t = a; t < b; t += 10) sum += offlineEfficiency(t + Math.min(10, b - t) / 2, CONFIG, opts).value * Math.min(10, b - t);
  return sum;
}

describe('çevrimdışı verim', () => {
  it('ayarlar: 2 saat tam, sonra %50, alt sınır %25', () => {
    expect(O).toMatchObject({ fullSeconds: 2 * H, reducedEfficiency: 0.5, floor: 0.25 });
  });

  it('ilk 2 saat %100, sonra %50; haşere 3 saatte bir birikir', () => {
    expect(offlineEfficiency(10).value).toBe(1);
    expect(offlineEfficiency(2 * H - 1).value).toBe(1);
    expect(offlineEfficiency(2.5 * H).value).toBe(0.5);
    expect(offlinePestGroups(2.9 * H)).toBe(0);
    expect(offlinePestGroups(3 * H)).toBe(1);
    expect(offlinePestGroups(100 * H)).toBe(CONFIG.pests.maxGroups);
    expect(offlineEfficiency(4 * H).value).toBeCloseTo(0.5 * (1 - CONFIG.pests.incomePenaltyPerGroup));
  });

  it('6 saatten sonra iç karışıklık büyür; Kâhya varken başlamaz', () => {
    const e7 = offlineEfficiency(7 * H);
    expect(e7.disorder).toBeCloseTo(O.disorderPerHour);
    const withSteward = offlineEfficiency(7 * H, CONFIG, { stewardSeconds: 8 * H });
    expect(withSteward.disorder).toBe(0);
    expect(withSteward.value).toBeGreaterThan(e7.value);
  });

  it('verim asla %25 altına inmez; günlerce sonra da üretim sürer', () => {
    for (const hrs of [10, 24, 72, 24 * 30]) expect(offlineEfficiency(hrs * H).value).toBeGreaterThanOrEqual(O.floor);
    expect(offlineEfficiency(48 * H)).toMatchObject({ value: O.floor, atFloor: true });
  });
});

describe('çevrimdışı kazanç', () => {
  it('kısa sürede tam gelir', () => {
    expect(computeOffline(600, 100)).toMatchObject({ elapsed: 600, amount: 60_000, capped: false, pestGroups: 0, disorder: false });
  });

  it('uzun sürede kazanç = gelir × verim integrali', () => {
    const r = computeOffline(10 * H, 100);
    expect(r.amount).toBeCloseTo(100 * integrate(0, 10 * H), -3);
    expect(r.amount).toBeGreaterThan(100 * 2 * H);
    expect(r).toMatchObject({ capped: true, pestGroups: 3, disorder: true });
  });

  it('30 gün: en az alt sınır kadar, hesap hızlı', () => {
    const start = performance.now();
    const r = computeOffline(30 * 24 * H, 1);
    expect(performance.now() - start).toBeLessThan(200);
    expect(r.amount).toBeGreaterThan(30 * 24 * H * O.floor);
    expect(r.atFloor).toBe(true);
  });

  it('duran birim taban oranda üretir; reklam süresi kazancı artırır', () => {
    expect(computeOffline(600, 0, CONFIG, { stoppedIps: 10 }).amount).toBeCloseTo(600 * 10 * O.floor);
    const boosted = computeOffline(600, 100, CONFIG, { boostUntil: 600, boostExtra: (a, b) => b - a }); // ×2
    expect(boosted.amount).toBeCloseTo(120_000);
  });

  it('Uzun Mesai tam verimli süreyi uzatır', () => {
    expect(computeOffline(4 * H, 1, CONFIG, { fullSeconds: 4 * H }).amount).toBeCloseTo(4 * H, -1);
  });

  it('saat geri alınmışsa veya değer geçersizse kazanç yok', () => {
    for (const bad of [-3600, NaN, Infinity, undefined, null]) expect(computeOffline(bad, 100).amount).toBe(0);
    for (const ips of [0, NaN, -5]) expect(computeOffline(600, ips).amount).toBe(0);
  });

  it('esprili karşılama süreye göre seçilir', () => {
    expect(tr0(offlineQuip(5 * 60))).toBe(true);
    expect(offlineQuip(30 * H)).not.toBe(offlineQuip(5 * 60));
  });
});

const tr0 = (s) => typeof s === 'string' && s.length > 5;

describe('formatDuration', () => {
  it.each([
    [0, '0 sn'],
    [45, '45 sn'],
    [60, '1 dk'],
    [754, '12 dk'],
    [3600, '1 sa'],
    [3900, '1 sa 5 dk'],
    [7200, '2 sa'],
    [-5, '0 sn'],
    [NaN, '0 sn'],
  ])('%d sn → %s', (s, out) => expect(formatDuration(s)).toBe(out));
});
