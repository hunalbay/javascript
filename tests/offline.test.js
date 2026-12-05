import { describe, it, expect } from 'vitest';
import { computeOffline } from '../src/economy/offline.js';
import { formatDuration } from '../src/economy/numbers.js';
import { CONFIG } from '../src/data/config.js';

describe('çevrimdışı kazanç', () => {
  it('ayarlar: en fazla 2 saat, %50 verim', () => {
    expect(CONFIG.offline.maxSeconds).toBe(7200);
    expect(CONFIG.offline.efficiency).toBe(0.5);
  });

  it('kazanç = süre × saniyelik gelir × verim', () => {
    const r = computeOffline(600, 100);
    expect(r).toEqual({ elapsed: 600, seconds: 600, boostedSeconds: 0, amount: 30000, capped: false });
  });

  it('2 saati aşan süre 2 saatle sınırlanır', () => {
    const r = computeOffline(10 * 3600, 100);
    expect(r.seconds).toBe(7200);
    expect(r.amount).toBe(7200 * 100 * 0.5);
    expect(r.capped).toBe(true);
    expect(r.elapsed).toBe(36000);
  });

  it('tam 2 saat sınır sayılmaz', () => {
    expect(computeOffline(7200, 1).capped).toBe(false);
  });

  it('saat geri alınmışsa (negatif süre) veya değer geçersizse kazanç yok', () => {
    for (const bad of [-3600, NaN, Infinity, undefined, null]) {
      expect(computeOffline(bad, 100).amount).toBe(0);
    }
  });

  it('gelir yoksa veya geçersizse kazanç yok', () => {
    expect(computeOffline(600, 0).amount).toBe(0);
    expect(computeOffline(600, NaN).amount).toBe(0);
    expect(computeOffline(600, -5).amount).toBe(0);
  });

  it('ayarlar değiştirilebilir', () => {
    const cfg = { ...CONFIG, offline: { maxSeconds: 60, efficiency: 1, minNoticeSeconds: 0 } };
    expect(computeOffline(600, 10, cfg)).toMatchObject({ seconds: 60, amount: 600, capped: true });
  });
});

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

import { formatClock } from '../src/economy/numbers.js';
describe('formatClock', () => {
  it.each([
    [0, '0:00'],
    [7.2, '0:08'],
    [65, '1:05'],
    [3599, '59:59'],
    [3600, '1:00:00'],
    [3930, '1:05:30'],
  ])('%d sn → %s', (s, out) => expect(formatClock(s)).toBe(out));
});
