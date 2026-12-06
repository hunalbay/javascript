import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { createApp } from '../src/ui/app.js';
import { CONFIG } from '../src/data/config.js';

const T = 1e9;
// Köy ve İlçe açık, oynanabilir
const twoStages = () => {
  const s = createInitialState(0);
  Object.assign(s, { totalEarned: 6e10, money: 0 });
  Object.assign(s.units, { irgat: 10, aga: 1, cirak: 1 });
  return s;
};
const seq = (values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe('başka aşamalarda haşere ve haberci', () => {
  it('ön koşul: iki aşama oynanabilir', () => {
    const game = createGame({ state: twoStages(), now: () => T });
    expect(game.stageStatuses().filter((s) => s.playable).map((s) => s.stage.id)).toEqual(['koy', 'ilce']);
  });

  it('bakılmayan açık aşamada da haşere çıkar; uyarı o aşamada görünür', () => {
    const game = createGame({ state: twoStages(), now: () => T });
    const [, max] = CONFIG.pests.otherStagesDelaySeconds;
    let seen = false;
    for (let t = 0; t < max + 1 && !seen; t += 0.5) {
      game.updatePests(0.5, { active: true, stageId: 'koy' });
      seen = game.pests.some((p) => p.stage === 'ilce');
    }
    expect(seen).toBe(true);
    expect(game.stageAlerts().ilce.pests).toBeGreaterThan(0);
  });

  it('grup sınırı aşama başınadır', () => {
    const game = createGame({ state: twoStages(), now: () => T });
    for (let i = 0; i < CONFIG.pests.maxGroups; i++) game.spawnPest('bocek', 'koy');
    const before = game.pests.length;
    expect(game.spawnReturnPests(1, 'ilce').length).toBeGreaterThan(0);
    expect(game.pests.length).toBeGreaterThan(before);
    expect(game.spawnReturnPests(1, 'koy')).toEqual([]); // Köy dolu
  });

  it('haberci bazen başka aşamada çıkar ve orada daha uzun kalır', () => {
    // rng: ilk değerler spawn gecikmeleri; 0 → "başka aşama" seçilir
    const game = createGame({ state: twoStages(), now: () => T, rng: () => 0 });
    game.summonOffer?.();
    let o = null;
    for (let i = 0; i < 2000 && !o; i++) o = game.updateOffer(0.5, { active: true, stageId: 'koy' });
    expect(o.stage).toBe('ilce');
    expect(o.lifetime).toBe(CONFIG.offer.otherStageVisibleSeconds);
    expect(game.stageAlerts().ilce.offer).toBe(true);
  });
});

describe('arayüz', () => {
  let root;
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
  });

  it('başka aşamadaki haşere sahnede görünmez; noktada ve okta işaret çıkar', () => {
    const game = createGame({ state: twoStages(), now: () => T });
    const app = createApp(root, { game, autoStart: false, now: () => T });
    game.spawnPest('bocek', 'ilce');
    app.render();
    expect(root.querySelectorAll('.pest').length).toBe(0);
    const dots = root.querySelectorAll('.scene__dot');
    expect(dots[1].classList.contains('is-pest')).toBe(true);
    const alert = root.querySelector('.scene__arrow--next .scene__alert');
    expect(alert.hidden).toBe(false);
    expect(alert.classList.contains('scene__alert--pest')).toBe(true);
    game.viewStage('ilce');
    app.render();
    expect(root.querySelectorAll('.pest').length).toBeGreaterThan(0);
    expect(root.querySelector('.scene__arrow--next .scene__alert').hidden).toBe(true);
  });

  it('başka aşamadaki haberci yalnızca o aşamada görünür', () => {
    const game = createGame({ state: twoStages(), now: () => T });
    const app = createApp(root, { game, autoStart: false, now: () => T });
    game.spawnOffer('ilce');
    app.render();
    expect(root.querySelector('.courier')).toBeNull();
    expect(root.querySelector('.scene__arrow--next .scene__alert--offer')).not.toBeNull();
    game.viewStage('ilce');
    app.render();
    expect(root.querySelector('.courier')).not.toBeNull();
  });
});

describe('çark etkisi görünür', () => {
  let root;
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
  });

  it('çark aktifken gelir yazısının yanında çarpan rozeti çıkar ve gelir gerçekten katlanır', () => {
    const s = createInitialState(0);
    s.units.irgat = 10;
    const game = createGame({ state: s, now: () => T, rng: () => 0.3 }); // çark dilimi 2 → ×3
    const app = createApp(root, { game, autoStart: false, now: () => T });
    app.render();
    const before = game.incomePerSecond();
    expect(root.querySelector('.hud__boost').hidden).toBe(true);
    const r = game.watchAd();
    app.render();
    expect(game.incomePerSecond()).toBeCloseTo(before * r.multiplier);
    expect(root.querySelector('.hud__boost').hidden).toBe(false);
    expect(root.querySelector('.hud__boost').textContent).toBe(`×${String(r.multiplier).replace('.', ',')}`);
  });
});
