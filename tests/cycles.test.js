import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { createApp } from '../src/ui/app.js';
import { CONFIG } from '../src/data/config.js';
import { STAGES, findUnit } from '../src/data/stages/index.js';
import { unitCycle, baseCycleSeconds, advanceCycles } from '../src/economy/cycles.js';
import { incomePerSecond } from '../src/economy/income.js';

const { baseSeconds, starFactor, levelFactor, minSeconds } = CONFIG.cycle;
const { levels } = CONFIG.milestones;
const irgat = findUnit('irgat');

describe('üretim döngüsü süreleri', () => {
  it('her aşamada gelirli birimler sırayla taban süreleri alır; gelirsiz birim döngüsüzdür', () => {
    for (const stage of STAGES) {
      const earners = stage.units.filter((u) => u.baseIncome > 0);
      earners.forEach((u, i) => expect(baseCycleSeconds(u, stage)).toBe(baseSeconds[Math.min(i, baseSeconds.length - 1)]));
    }
    const game = createGame({ state: createInitialState(0), now: () => 0 });
    game.state.units.aga = 5;
    expect(game.unitCycle('aga')).toBeNull();
    expect(game.unitCycle('irgat')).toBeNull(); // seviye yok
  });

  it('her seviyede süre kısalır, yıldızda ayrıca kısalır; alt sınırda tam hıza geçer', () => {
    const at = (level) => unitCycle(irgat.unit, irgat.stage, level);
    expect(at(1)).toEqual({ seconds: baseSeconds[0], fast: false });
    for (let l = 2; l < levels[0]; l++) expect(at(l).seconds).toBeLessThan(at(l - 1).seconds);
    expect(at(10).seconds).toBeCloseTo(baseSeconds[0] * levelFactor ** 9);
    expect(at(levels[0]).seconds).toBeCloseTo(baseSeconds[0] * levelFactor ** (levels[0] - 1) * starFactor);
    expect(at(levels[0]).seconds).toBeLessThan(at(levels[0] - 1).seconds * 0.8);
    expect(at(levels[1]).seconds).toBeLessThan(at(levels[0]).seconds);
    const fastLevel = levels.find((l) => at(l).fast);
    expect(fastLevel).toBeDefined();
    expect(at(fastLevel).seconds).toBe(minSeconds);
    expect(at(levels.at(-1)).fast).toBe(true);
  });
});

describe('döngü ödemesi', () => {
  const rates = (rate, level = 1) => [{ unit: irgat.unit, stage: irgat.stage, level, rate }];

  it('döngü dolmadan para gelmez, dolunca birikmiş ödenir; ortalama gelir aynıdır', () => {
    const progress = new Map();
    expect(advanceCycles(progress, rates(10), 1).paid).toBe(0);
    expect(advanceCycles(progress, rates(10), 0.5).paid).toBeCloseTo(15);
    let total = 0;
    for (let i = 0; i < 300; i++) total += advanceCycles(progress, rates(10), 0.1).paid;
    expect(total).toBeCloseTo(300, 0); // 30 sn × 10/sn (artık yalnızca yarım döngü kadar bekleyebilir)
  });

  it('durmuş birim (gelir 0) bekler; çarpan parayı büyütür, hızı değiştirmez', () => {
    const progress = new Map();
    advanceCycles(progress, rates(10), 1);
    advanceCycles(progress, rates(0), 5);
    expect(progress.get('irgat').t).toBe(1);
    expect(advanceCycles(progress, rates(10), 0.5, 2).paid).toBeCloseTo(10 + 10);
  });

  it('tam hızda para her adımda akar', () => {
    const progress = new Map();
    expect(advanceCycles(progress, rates(10, levels.at(-1)), 0.1).paid).toBeCloseTo(1);
  });
});

describe('oyun ve arayüz', () => {
  let root;
  beforeEach(() => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
  });

  it('game.tick döngüyle öder ve ilerlemeyi raporlar', () => {
    const s = createInitialState(0);
    s.units.irgat = 10;
    const game = createGame({ state: s, now: () => 1e9 }); // reklam/iksir süresi yok
    const ips = incomePerSecond(s);
    expect(game.tick(1)).toBe(0);
    const secs = unitCycle(irgat.unit, irgat.stage, 10).seconds;
    expect(game.unitCycle('irgat').progress).toBeCloseTo(1 / secs);
    expect(game.tick(secs - 1)).toBeCloseTo(ips * secs);
    expect(game.unitCycle('irgat').progress).toBeCloseTo(0);
  });

  it('çubuk döngüyle dolar; tam hızda dolu ve çizgili', () => {
    const s = createInitialState(0);
    s.units.irgat = 10;
    s.units.ciftci = levels.at(-1);
    s.totalEarned = 1e9;
    const game = createGame({ state: s, now: () => 1e9 });
    const app = createApp(root, { game, autoStart: false, now: () => 1e9 });
    game.tick(unitCycle(irgat.unit, irgat.stage, 10).seconds / 2);
    app.render();
    const bar = root.querySelector('[data-unit="irgat"] .unit__cycle');
    expect(bar.querySelector('.unit__cycle-fill').style.transform).toBe('scaleX(0.5)');
    expect(bar.classList.contains('is-fast')).toBe(false);
    const fast = root.querySelector('[data-unit="ciftci"] .unit__cycle');
    expect(fast.classList.contains('is-fast')).toBe(true);
    expect(root.querySelector('[data-unit="ciftci"] .unit__income').textContent).toMatch(/\/sn$/);
    expect(root.querySelector('[data-unit="aga"] .unit__cycle')).toBeNull();
  });
});
