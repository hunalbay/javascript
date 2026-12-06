import { describe, it, expect } from 'vitest';
import { CONFIG } from '../src/data/config.js';
import { STAGES } from '../src/data/stages/index.js';
import { createInitialState } from '../src/core/state.js';
import { unitIncome } from '../src/economy/income.js';
import { unitCycle, baseCycleSeconds, cycleSpeedMultiplier } from '../src/economy/cycles.js';

// Kural: birim yükseltildikçe döngü kısalır VE tur başına ödeme her seviyede artar.
const producers = STAGES.flatMap((stage) => stage.units.filter((u) => u.baseIncome > 0).map((unit) => ({ stage, unit })));
const at = (unit, level) => {
  const s = createInitialState(0);
  s.units[unit.id] = level;
  return s;
};

describe('döngü hızı geliri artırır', () => {
  it('açık: kısalan süre saniyelik geliri aynı oranda artırır (taban süre / şu anki süre)', () => {
    expect(CONFIG.cycle.speedBoostsIncome).toBe(true);
    const { stage, unit } = producers[2];
    const c = unitCycle(unit, stage, 60);
    expect(cycleSpeedMultiplier(unit, stage, 60)).toBeCloseTo(baseCycleSeconds(unit, stage) / c.seconds);
    expect(cycleSpeedMultiplier(unit, stage, 1)).toBe(1);
  });

  it('bütün aşamalarda, bütün birimlerde 1–400. seviye: süre hiç uzamaz, tur başına ödeme ve saniyelik gelir her seviyede artar', () => {
    for (const { stage, unit } of producers) {
      let prevPay = 0;
      let prevIps = 0;
      let prevSecs = Infinity;
      for (let level = 1; level <= 400; level++) {
        const c = unitCycle(unit, stage, level);
        const ips = unitIncome(at(unit, level), stage, unit);
        const pay = ips * c.seconds;
        expect(c.seconds, `${unit.id} ${level}`).toBeLessThanOrEqual(prevSecs);
        expect(pay, `${unit.id} ${level}`).toBeGreaterThan(prevPay);
        expect(ips, `${unit.id} ${level}`).toBeGreaterThan(prevIps);
        prevPay = pay;
        prevIps = ips;
        prevSecs = c.seconds;
      }
    }
  });

  it('tur başına ödeme = hız bonusu olmadan taban süredeki ödeme (yalnızca seviye ve yıldızla büyür)', () => {
    const off = { ...CONFIG, cycle: { ...CONFIG.cycle, speedBoostsIncome: false } };
    const { stage, unit } = producers[1];
    for (const level of [1, 24, 25, 99, 100, 150]) {
      const s = at(unit, level);
      const pay = unitIncome(s, stage, unit) * unitCycle(unit, stage, level).seconds;
      expect(pay).toBeCloseTo(unitIncome(s, stage, unit, off) * baseCycleSeconds(unit, stage));
    }
  });

  it('tam hızda bonus sabitlenir: taban süre / en kısa süre', () => {
    const { stage, unit } = producers[0];
    expect(unitCycle(unit, stage, 300).fast).toBe(true);
    expect(cycleSpeedMultiplier(unit, stage, 300)).toBeCloseTo(baseCycleSeconds(unit, stage) / CONFIG.cycle.minSeconds);
  });

  it('kapatılabilir: speedBoostsIncome false iken bonus 1', () => {
    const off = { ...CONFIG, cycle: { ...CONFIG.cycle, speedBoostsIncome: false } };
    const { stage, unit } = producers[0];
    expect(cycleSpeedMultiplier(unit, stage, 100, off)).toBe(1);
  });
});
