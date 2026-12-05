import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/ui/app.js';
import { createGame } from '../src/core/game.js';

describe('uygulama', () => {
  let root;
  let app;
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    app = createApp(root, { autoStart: false });
  });

  const visibleScreens = () => [...root.querySelectorAll('.screen')].filter((s) => !s.hidden);
  const hudMoney = () => root.querySelector('.hud__pill--money .hud__value').textContent;

  it('HUD, ekran alanı ve alt menüyü oluşturur', () => {
    expect(root.querySelector('header.hud')).not.toBeNull();
    expect(root.querySelector('main.screen-host')).not.toBeNull();
    expect(root.querySelectorAll('nav .nav__item')).toHaveLength(5);
  });

  it('başlangıçta yalnızca Fabrika ekranı görünür ve aktif işaretlidir', () => {
    expect(visibleScreens().map((s) => s.dataset.screen)).toEqual(['factory']);
    expect(root.querySelector('[aria-current="page"]').dataset.tab).toBe('factory');
  });

  it('alt menüden sekme değiştirilebilir', () => {
    root.querySelector('[data-tab="upgrades"]').click();
    expect(visibleScreens().map((s) => s.dataset.screen)).toEqual(['upgrades']);
    const current = root.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0].dataset.tab).toBe('upgrades');
  });

  it('menü metinleri Türkçedir', () => {
    const labels = [...root.querySelectorAll('.nav__label')].map((n) => n.textContent);
    expect(labels).toEqual(['Fabrika', 'Yükseltmeler', 'Görevler', 'Prestij', 'Daha Fazla']);
  });

  it('ÜRETİM YAP butonu bakiyeyi artırır ve HUD hemen güncellenir', () => {
    const btn = root.querySelector('.produce');
    expect(btn.textContent).toContain('ÜRETİM YAP');
    expect(hudMoney()).toBe('0');
    btn.click();
    btn.click();
    btn.click();
    expect(app.game.state.money).toBe(3);
    expect(hudMoney()).toBe('3');
    expect(root.querySelectorAll('.floater').length).toBe(3);
  });

  it('uçuşan yazı sayısı sınırlıdır', () => {
    const btn = root.querySelector('.produce');
    for (let i = 0; i < 50; i++) btn.click();
    expect(root.querySelectorAll('.floater').length).toBeLessThanOrEqual(12);
  });

  it('HUD büyük bakiyeyi kısaltılmış Türkçe biçimde gösterir', () => {
    document.body.innerHTML = '<div id="app"></div>';
    const r = document.getElementById('app');
    const game = createGame({ rules: { incomePerSecond: () => 125600 } });
    game.state.money = 12480750;
    createApp(r, { game, autoStart: false });
    expect(r.querySelector('.hud__pill--money .hud__value').textContent).toBe('12,4 Mn');
    expect(r.querySelector('.hud__rate').textContent).toBe('+125.600 /sn');
    expect(r.querySelector('.produce__value-text').textContent).toBe('+6.281');
  });
});
