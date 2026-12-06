import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { createApp } from '../src/ui/app.js';
import { CONFIG } from '../src/data/config.js';
import { supportMultiplier, nextSupportStep, unitStars } from '../src/economy/formulas.js';
import { computeModifiers } from '../src/economy/income.js';
import { getUnitViews } from '../src/core/selectors.js';
import { findUnit, STAGES } from '../src/data/stages/index.js';

const S = CONFIG.support;

describe('destek birimleri: her 25 seviyede bonus büyür', () => {
  it('çarpan 25’te ×2, 50’de ×3, 75’te ×4, 100’de ×5', () => {
    expect([0, 24, 25, 49, 50, 75, 100].map((l) => supportMultiplier(l, S))).toEqual([1, 1, 2, 2, 3, 4, 5]);
    expect(nextSupportStep(60, S)).toEqual({ level: 75, progress: 10 / 25, multiplier: 4 });
  });

  it('bütün aşamaların destek birimine uygulanır; gelirli birimler değişmez', () => {
    for (const stage of STAGES) {
      const support = stage.units.filter((u) => !(u.baseIncome > 0));
      expect(support.length).toBeGreaterThan(0);
      for (const unit of support) {
        const s = createInitialState(0);
        s.units[unit.id] = 50;
        const { base, perLevel } = unit.effects[0];
        expect(computeModifiers(s).stageMultiplier(stage.id)).toBeCloseTo(1 + (base + perLevel * 49) * 3);
      }
    }
    const irgat = findUnit('irgat').unit;
    expect(unitStars(irgat, 50, CONFIG)).toBe(2); // dönüm noktası yıldızı (25, 50)
    expect(unitStars(findUnit('aga').unit, 75, CONFIG)).toBe(3);
  });

  it('görünüm: bonus değeri, yıldız ve sıradaki adım', () => {
    const s = createInitialState(0);
    s.units.aga = 30;
    const game = createGame({ state: s, now: () => 1e9 });
    const v = getUnitViews(game, 'koy').find((x) => x.id === 'aga');
    expect(v.support).toBe(true);
    expect(v.stars).toBe(1);
    expect(v.effects[0].value).toBeCloseTo((1 + 0.25 * 29) * 2);
    expect(v.milestone).toMatchObject({ level: 50, multiplier: 3 });
  });
});

describe('arayüz', () => {
  let root;
  beforeEach(() => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
  });

  it('etiket ve satın alma bildirimi destek çarpanını gösterir', () => {
    const s = createInitialState(0);
    s.units.aga = 49;
    s.money = 1e40;
    s.totalEarned = 1e40;
    const game = createGame({ state: s, now: () => 1e9 });
    const app = createApp(root, { game, autoStart: false, now: () => 1e9 });
    const row = () => root.querySelector('[data-unit="aga"]');
    expect(row().textContent).toContain('50. sv. ×3');
    row().querySelector('.unit__buy').click();
    app.render();
    expect(game.state.units.aga).toBe(50);
    expect(root.textContent).toContain('Köy Ağası 50. seviye: bonus ×3');
    expect(row().textContent).toContain('75. sv. ×4');
  });
});
