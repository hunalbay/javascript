import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/ui/app.js';
import { createGame } from '../src/core/game.js';
import { CONFIG as CFG_K } from '../src/data/config.js';
import { koy as KOY_K } from '../src/data/stages/koy.js';
import { formatMoney as FM_K, formatRate as FR_K } from '../src/economy/numbers.js';
const K = CFG_K.incomeScale * KOY_K.economy.incomeMultiplier; // gelir ölçeği × Köy çarpanı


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

  describe('Köy birimleri', () => {
    const row = (id) => root.querySelector(`[data-unit="${id}"]`);
    const buyBtn = (id) => row(id).querySelector('.unit__buy');
    const produce = () => root.querySelector('.produce');

    it('6 birim satırı onaylanan sırada listelenir', () => {
      const names = [...root.querySelectorAll('[data-screen="factory"] [data-stage="koy"] .unit__name')].map((n) => n.textContent);
      expect(names).toEqual(['Irgatlar', 'Çiftçiler', 'Eşekler', 'Atlar', 'Öküz Arabaları', 'Köy Ağası']);
    });

    it('başlangıçta Irgatlar açık ama para yetmiyor; diğerleri kilitli', () => {
      expect(row('irgat').classList.contains('is-poor')).toBe(true);
      expect(buyBtn('irgat').disabled).toBe(true);
      expect(row('irgat').querySelector('.unit__buy-cost').textContent).toBe('10');
      for (const id of ['ciftci', 'esek', 'at', 'okuz', 'aga']) {
        expect(row(id).classList.contains('is-locked')).toBe(true);
      }
      expect(row('ciftci').querySelector('.unit__desc').textContent).toBe('Toplam 60 kazançta açılır');
      expect(row('aga').querySelector('.unit__desc').textContent).toBe('Toplam 500.000 kazançta açılır');
    });

    it('10 tıklamadan sonra Irgat alınabilir; alınca seviye ve saniyelik gelir güncellenir', () => {
      for (let i = 0; i < 10; i++) produce().click();
      expect(row('irgat').classList.contains('is-affordable')).toBe(true);
      expect(buyBtn('irgat').disabled).toBe(false);
      buyBtn('irgat').click();
      expect(app.game.state.units.irgat).toBe(1);
      expect(app.game.state.money).toBe(0);
      expect(row('irgat').querySelector('.unit__level').textContent).toBe('Sv. 1');
      expect(row('irgat').querySelector('.unit__income').textContent).toBe(`+${FM_K(0.5 * K * 1.5)} / 1,5 sn`); // döngü başına ödeme
      expect(root.querySelector('.hud__rate').textContent).toBe(`+${FR_K(0.5 * K)} /sn`);
      expect(row('irgat').querySelector('.unit__buy-cost').textContent).toBe('12'); // 10 × 1,2
    });

    it('toplam kazanç eşiğine gelince kilit açılır', () => {
      app.game.state.totalEarned = 60;
      app.render();
      expect(row('ciftci').classList.contains('is-locked')).toBe(false);
      expect(row('ciftci').querySelector('.unit__desc').textContent).toBe('Tarlalardan düzenli tarımsal üretim.');
    });

    it('satın alma miktarı düğmesi dokundukça x1 → x10 → x100 → Maks döner ve fiyatları gösterir', () => {
      const mode = () => root.querySelector('.hud .buy-mode');
      expect(mode().dataset.mode).toBe('1');
      expect(mode().textContent).toContain('x1');
      mode().click();
      expect(mode().dataset.mode).toBe('10');
      expect(row('irgat').querySelector('.unit__buy-count').textContent).toBe('x10');
      expect(row('irgat').querySelector('.unit__buy-cost').textContent).toBe('259'); // 10·(1,2¹⁰−1)/0,2 = 259,6

      app.game.state.money = 100;
      mode().click(); // x100
      mode().click(); // Maks
      expect(mode().dataset.mode).toBe('max');
      expect(mode().textContent).toContain('Maks');
      expect(row('irgat').querySelector('.unit__buy-count').textContent).toBe('x6');
      buyBtn('irgat').click();
      expect(app.game.state.units.irgat).toBe(6);
      expect(app.game.state.money).toBeGreaterThanOrEqual(0);
      mode().click();
      expect(mode().dataset.mode).toBe('1');
    });

    it('dönüm noktasında yıldız rozeti çıkar ve bildirim gösterilir', () => {
      app.game.state.units.irgat = 24;
      app.game.state.money = 1e9;
      app.render();
      const stars = row('irgat').querySelector('.unit__stars');
      expect(stars.hidden).toBe(true);
      expect(row('irgat').querySelector('.unit__milestone-label').textContent).toBe('25. sv. ×2');
      buyBtn('irgat').click();
      expect(app.game.state.units.irgat).toBe(25);
      expect(stars.hidden).toBe(false);
      expect(stars.textContent).toBe('1');
      expect(stars.classList.contains('is-new')).toBe(true);
      expect(row('irgat').querySelector('.unit__milestone-label').textContent).toBe('50. sv. ×2');
      const toast = [...root.querySelectorAll('.toast')].find((t) => t.textContent.includes('Yeni yıldız!'));
      expect(toast.textContent).toContain('Irgatlar 25. seviye: gelir ×2');
    });

    it('Köy Ağası doğrudan üretmediğini ve bonusunu gösterir', () => {
      Object.assign(app.game.state, { totalEarned: 1e7, money: 0 });
      app.game.state.units.aga = 2;
      app.render();
      expect(row('aga').querySelector('.unit__income').textContent).toBe('Doğrudan üretmez');
      expect(row('aga').querySelector('.unit__effect').textContent).toBe('Tüm Köy +%125');
    });

    it('seviye yokken bonus, seviye başına değer olarak gösterilir', () => {
      expect(row('irgat').querySelector('.unit__effect').textContent).toBe('Tıklama +%2 / seviye');
    });
  });
});
