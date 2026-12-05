import { describe, it, expect } from 'vitest';
import { costForLevels, maxAffordable, milestoneMultiplier, nextMilestone } from '../src/economy/formulas.js';

const MS = { levels: [25, 50, 100], multiplier: 2 };

// Doğrulama için adım adım (döngüyle) toplam fiyat
const bruteCost = (base, g, level, count) => {
  let sum = 0;
  for (let i = 0; i < count; i++) sum += base * g ** (level + i);
  return sum;
};

describe('costForLevels', () => {
  it('ilk seviye taban fiyattır', () => {
    expect(costForLevels(10, 1.15, 0, 1)).toBe(10);
  });

  it('her seviyede fiyat artış oranıyla katlanır', () => {
    expect(costForLevels(10, 1.15, 1, 1)).toBeCloseTo(11.5);
    expect(costForLevels(10, 1.15, 10, 1)).toBeCloseTo(10 * 1.15 ** 10);
  });

  it.each([
    [10, 1.15, 0, 10],
    [120, 1.15, 7, 25],
    [1e6, 1.6, 3, 5],
    [14000, 1.15, 40, 100],
  ])('toplu alım geometrik seri ile döngüsel toplamla eşit (%d, %d, L=%d, k=%d)', (b, g, l, k) => {
    expect(costForLevels(b, g, l, k)).toBeCloseTo(bruteCost(b, g, l, k), 6);
  });

  it('artış oranı 1 ise doğrusal', () => {
    expect(costForLevels(5, 1, 3, 4)).toBe(20);
  });

  it('0 veya negatif adet için 0', () => {
    expect(costForLevels(10, 1.15, 0, 0)).toBe(0);
    expect(costForLevels(10, 1.15, 0, -2)).toBe(0);
  });
});

describe('maxAffordable', () => {
  it('para ilk seviyeye yetmiyorsa 0', () => {
    expect(maxAffordable(10, 1.15, 0, 9.99)).toBe(0);
    expect(maxAffordable(10, 1.15, 0, 0)).toBe(0);
    expect(maxAffordable(10, 1.15, 0, NaN)).toBe(0);
    expect(maxAffordable(10, 1.15, 0, -50)).toBe(0);
  });

  it('tam fiyata eşit parayla o adet alınabilir', () => {
    const cost = costForLevels(10, 1.15, 0, 7);
    expect(maxAffordable(10, 1.15, 0, cost)).toBe(7);
    expect(maxAffordable(10, 1.15, 0, cost - 0.0001)).toBe(6);
  });

  it('rastgele değerlerde: k adet alınabilir, k+1 alınamaz', () => {
    for (let i = 0; i < 2000; i++) {
      const base = 10 ** (Math.random() * 6);
      const g = 1.05 + Math.random() * 0.6;
      const level = Math.floor(Math.random() * 200);
      const money = base * g ** level * 10 ** (Math.random() * 6);
      const k = maxAffordable(base, g, level, money);
      expect(costForLevels(base, g, level, k)).toBeLessThanOrEqual(money);
      expect(costForLevels(base, g, level, k + 1)).toBeGreaterThan(money);
    }
  });
});

describe('dönüm noktaları', () => {
  it('ulaşılan her dönüm noktası geliri katlar', () => {
    expect(milestoneMultiplier(0, MS)).toBe(1);
    expect(milestoneMultiplier(24, MS)).toBe(1);
    expect(milestoneMultiplier(25, MS)).toBe(2);
    expect(milestoneMultiplier(50, MS)).toBe(4);
    expect(milestoneMultiplier(1000, MS)).toBe(8);
  });

  it('bir sonraki dönüm noktasını ve ilerlemeyi verir', () => {
    expect(nextMilestone(0, MS)).toEqual({ level: 25, progress: 0 });
    expect(nextMilestone(10, MS)).toEqual({ level: 25, progress: 0.4 });
    expect(nextMilestone(25, MS)).toEqual({ level: 50, progress: 0 });
    expect(nextMilestone(75, MS)).toEqual({ level: 100, progress: 0.5 });
    expect(nextMilestone(100, MS)).toBeNull();
  });
});
