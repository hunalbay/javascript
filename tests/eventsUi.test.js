import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/ui/app.js';
import { createGame } from '../src/core/game.js';
import { createInitialState } from '../src/core/state.js';

describe('haşere ve olay arayüzü', () => {
  let root;
  let app;
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    const state = createInitialState(0);
    state.units.irgat = 10;
    const game = createGame({ state, now: () => 1_000_000, rng: () => 0.3 }); // 0.3 < altın böceğin elmas olasılığı
    app = createApp(root, { game, autoStart: false, now: () => 1_000_000 });
  });
  const $ = (sel) => root.querySelector(sel);

  it('haşere sahnede düğme olarak görünür, dokununca temizlenir', () => {
    const [b] = app.game.spawnPest('altin-bocek');
    app.render();
    const btn = $(`[data-pest="${b.id}"]`);
    expect(btn).not.toBeNull();
    expect(btn.getAttribute('aria-label')).toContain('Altın Böcek');
    expect($('.pests__penalty').hidden).toBe(false);
    expect($('.pests__penalty').textContent).toContain('−%4');

    btn.click();
    expect(app.game.pests).toHaveLength(0);
    expect($(`[data-pest="${b.id}"]`)).toBeNull();
    expect($('.hud__pill--gems .hud__value').textContent).toBe('1');
    expect($('.pests__penalty').hidden).toBe(true);
  });

  it('çok dokunuşlu haşerede can noktaları azalır', () => {
    const [f] = app.game.spawnPest('fare');
    app.render();
    const full = () => root.querySelectorAll(`[data-pest="${f.id}"] .pest__hp i.is-full`).length;
    expect(full()).toBe(3);
    $(`[data-pest="${f.id}"]`).click();
    expect(full()).toBe(2);
  });

  it('olay satırı kaplar, dokunuşlarla çözülür', () => {
    app.game.startIncident('irgat');
    app.render();
    const row = $('[data-screen="factory"] .unit[data-unit="irgat"]');
    const btn = row.querySelector('.incident');
    expect(row.classList.contains('is-incident')).toBe(true);
    expect(btn.hidden).toBe(false);
    expect(btn.textContent).toContain('Irgatlar kavga ediyor!');
    expect($('[data-tab="factory"] .nav__badge').hidden).toBe(false);

    const need = app.game.state.incidents.active.required;
    btn.click();
    expect(btn.textContent).toContain(`Ayır! 1/${need}`);
    for (let i = 1; i < need; i++) btn.click();
    expect(app.game.state.incidents.active).toBeNull();
    expect(row.classList.contains('is-incident')).toBe(false);
    expect(btn.hidden).toBe(true);
    expect($('[data-tab="factory"] .nav__badge').hidden).toBe(true);
  });
});

describe('market arayüzü', () => {
  let root;
  let app;
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    const state = createInitialState(0);
    state.units.irgat = 10;
    state.gems = 9;
    const game = createGame({ state, now: () => 1_000_000 });
    app = createApp(root, { game, autoStart: false, now: () => 1_000_000 });
  });
  const $ = (sel) => root.querySelector(sel);
  const buy = (id) => $(`.market__item[data-item="${id}"] .market__buy`);

  it('elmas göstergesi marketi açar', () => {
    $('.hud__pill--gems').click();
    expect(app.navigation.active).toBe('more');
    expect($('.market__balance-value').textContent).toBe('9');
  });

  it('yetmeyen ürün kapalı, yetenler satın alınabilir', () => {
    expect(buy('zaman-4').disabled).toBe(true);
    expect(buy('hiz-iksiri').disabled).toBe(false);
    buy('hiz-iksiri').click();
    expect(app.game.state.gems).toBe(1);
    expect($('.market__item[data-item="hiz-iksiri"]').classList.contains('is-active')).toBe(true);
    expect($('.market__item[data-item="hiz-iksiri"] .market__status').textContent).toContain('15:00');
    expect($('.effect-chip--potion').hidden).toBe(false);
    expect(buy('hasere-yemi').disabled).toBe(true);
  });
});

describe('üst çubuk düğmeleri', () => {
  let root;
  let app;
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    const state = createInitialState(0);
    state.stats.pestsCleared = 12;
    app = createApp(root, { game: createGame({ state, now: () => 3_600_000 }), autoStart: false, now: () => 3_600_000 });
  });

  it('İstatistikler penceresi açılır ve değerleri gösterir', () => {
    root.querySelector('.icon-btn[aria-label="İstatistikler"]').click();
    const modal = root.querySelector('.modal');
    expect(modal.querySelector('.modal__title').textContent).toBe('İstatistikler');
    const dts = [...modal.querySelectorAll('dt')].map((d) => d.textContent);
    const i = dts.indexOf('Temizlenen haşere');
    expect(modal.querySelectorAll('dd')[i].textContent).toBe('12');
    expect(modal.textContent).toContain('1 sa önce');
  });

  it('üst barda ayarlar düğmesi yok (Daha Fazla sekmesinde); yerinde satın alma miktarı var', () => {
    expect(root.querySelector('.icon-btn[aria-label="Ayarlar"]')).toBeNull();
    expect(root.querySelector('.hud .buy-mode')).not.toBeNull();
  });
});
