import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/ui/app.js';

describe('uygulama iskeleti', () => {
  let root;
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    createApp(root);
  });

  const visibleScreens = () => [...root.querySelectorAll('.screen')].filter((s) => !s.hidden);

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
});
