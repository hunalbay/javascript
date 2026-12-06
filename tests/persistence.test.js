import { describe, it, expect, beforeEach, vi } from 'vitest';
// Bu dosya döngü hız bonusunu ölçmez (bkz. tests/cycleSpeed.test.js): gelir elle hesaplanabilsin diye kapalı.
vi.mock('../src/data/config.js', async (importOriginal) => {
  const m = await importOriginal();
  return { ...m, CONFIG: Object.freeze({ ...m.CONFIG, cycle: Object.freeze({ ...m.CONFIG.cycle, speedBoostsIncome: false }) }) };
});

import { bootGame } from '../src/core/boot.js';
import { createSaveStore, exportSave } from '../src/systems/save.js';
import { createApp } from '../src/ui/app.js';
import { createInitialState } from '../src/core/state.js';
import { CONFIG as CFG_K } from '../src/data/config.js';
import { koy as KOY_K } from '../src/data/stages/koy.js';
import { computeOffline as CO_K } from '../src/economy/offline.js';
import { formatMoney as FMT_K } from '../src/economy/numbers.js';
const K = CFG_K.incomeScale * KOY_K.economy.incomeMultiplier; // gelir ölçeği × Köy çarpanı


function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

// Sayfayı açmayı taklit eder: kayıttan yükle, uygulamayı kur.
function openPage(storage, nowMs) {
  document.body.innerHTML = '<div id="app"></div>';
  const root = document.getElementById('app');
  const saveStore = createSaveStore({ storage });
  const { game, offline, load } = bootGame({ saveStore, now: nowMs });
  const app = createApp(root, { game, saveStore, offline, load, autoStart: false, now: () => nowMs });
  return { root, app };
}

describe('sayfa yenileme', () => {
  let storage;
  beforeEach(() => {
    storage = memoryStorage();
  });

  it('ilerleme, satın alma modu ve istatistikler yenilemeden sonra korunur', () => {
    const first = openPage(storage, 0);
    const produce = first.root.querySelector('.produce');
    for (let i = 0; i < 25; i++) produce.click();
    first.root.querySelector('[data-unit="irgat"] .unit__buy').click();
    first.root.querySelector('.buy-mode').click(); // x1 → x10
    first.app.saveNow();

    const second = openPage(storage, 1000); // 1 sn sonra
    const s = second.app.game.state;
    expect(s.units.irgat).toBe(1);
    expect(s.stats.clicks).toBe(25);
    expect(s.settings.buyMode).toBe(10);
    expect(second.root.querySelector('.buy-mode').dataset.mode).toBe('10');
    expect(second.root.querySelector('[data-unit="irgat"] .unit__level').textContent).toBe('Sv. 1');
    // 1 sn çevrimdışı: tam verim, pencere açılmaz
    expect(s.money).toBeCloseTo(15 + 0.5 * K);
    expect(second.root.querySelector('.modal')).toBeNull();
  });

  it('uzun aradan sonra "Tekrar hoş geldin" penceresi kazancı gösterir', () => {
    const first = openPage(storage, 0);
    first.app.game.state.units.irgat = 10; // 5/sn
    first.app.game.state.totalEarned = 1000;
    first.app.saveNow();

    const second = openPage(storage, 3 * 3600 * 1000); // 3 saat sonra
    const modal = second.root.querySelector('.modal');
    expect(modal).not.toBeNull();
    expect(modal.getAttribute('role')).toBe('dialog');
    expect(modal.textContent).toContain('Tekrar hoş geldin!');
    expect(modal.textContent).toContain('3 sa boyunca uzaktaydın.');
    expect(modal.querySelector('.reward__amount').textContent).toBe(`+${FMT_K(CO_K(3 * 3600, 5 * K).amount)}`);
    expect(modal.textContent).toContain('İlk 2 sa tam verim, sonrası %50');
    expect(modal.textContent).toContain('1 grup haşere');
    expect(modal.querySelector('.offline__quip').textContent.length).toBeGreaterThan(10);
    modal.querySelector('.btn').click();
    expect(second.root.querySelector('.modal')).toBeNull();
    expect(second.app.game.state.money).toBeCloseTo(CO_K(3 * 3600, 5 * K).amount);
  });

  it('dönüşte reklamla ×3, ardından bir reklam daha ile ×7 (toplam) alınır', () => {
    const first = openPage(storage, 0);
    first.app.game.state.units.irgat = 10;
    first.app.game.state.totalEarned = 1000;
    first.app.saveNow();
    const second = openPage(storage, 3 * 3600 * 1000);
    const base = CO_K(3 * 3600, 5 * K).amount;
    const adBase = Math.min(base, second.app.game.incomePerSecond() * 600); // en fazla 10 dk'lık üretim katlanır
    expect(adBase).toBeLessThan(base);
    expect(second.root.querySelector('.offline__adnote').textContent).toContain('10');
    const press = (label) => [...second.root.querySelectorAll('.modal .btn')].find((b) => b.textContent === label).click();
    press('Reklam izle: ×3');
    expect(second.root.querySelector('.modal').textContent).toContain('TEST');
    press('Ödülü al');
    expect(second.app.game.state.money).toBeCloseTo(base + adBase * 2);
    expect(second.root.querySelector('.modal__title').textContent).toBe('×3 kazandın!');
    expect(second.root.querySelector('.offline__more').textContent).toBe('Bir reklam daha izle, ×7 olsun!');
    press('Bir reklam daha: ×7');
    press('Ödülü al');
    expect(second.app.game.state.money).toBeCloseTo(base + adBase * 6);
    expect(second.root.querySelector('.modal__title').textContent).toBe('×7 kazandın!');
    press('Topla');
    expect(second.root.querySelector('.modal')).toBeNull();
    expect(second.app.game.state.money).toBeCloseTo(base + adBase * 6);
  });

  it('reklamdan vazgeçen normal kazancı alır', () => {
    const first = openPage(storage, 0);
    first.app.game.state.units.irgat = 10;
    first.app.game.state.totalEarned = 1000;
    first.app.saveNow();
    const second = openPage(storage, 3 * 3600 * 1000);
    const press = (label) => [...second.root.querySelectorAll('.modal .btn')].find((b) => b.textContent === label).click();
    press('Reklam izle: ×3');
    press('Vazgeç');
    expect(second.root.querySelector('.modal')).toBeNull();
    expect(second.app.game.state.money).toBeCloseTo(CO_K(3 * 3600, 5 * K).amount);
  });

  it('bozuk kayıtta kullanıcı bilgilendirilir, oyun açılır', () => {
    storage.setItem('fabrika-tycoon:save', '{bozuk');
    const { root, app } = openPage(storage, 0);
    expect(root.querySelector('.modal').textContent).toContain('Kayıt okunamadı');
    expect(app.game.state.money).toBe(0);
  });
});

describe('Daha Fazla ekranı', () => {
  let page;
  beforeEach(() => {
    page = openPage(memoryStorage(), 50_000);
    page.root.querySelector('[data-tab="more"]').click();
  });
  const more = () => page.root.querySelector('[data-screen="more"]');
  const btn = (text) => [...more().querySelectorAll('button')].find((b) => b.textContent === text);

  it('kayıt durumunu gösterir ve elle kaydeder', () => {
    expect(more().querySelector('.card__status').textContent).toBe('Henüz kaydedilmedi');
    btn('Şimdi kaydet').click();
    expect(more().textContent).toContain('Kaydedildi');
    expect(more().querySelector('.card__status').textContent).toBe('Son kayıt: az önce');
  });

  it('dışa aktarılan kod içe aktarılınca ilerleme geri gelir', () => {
    page.app.game.state.units.irgat = 7;
    btn('Kodu oluştur').click();
    const code = more().querySelector('textarea[readonly]').value;
    expect(code.startsWith('FT1:')).toBe(true);

    page.app.game.state.units.irgat = 0;
    more().querySelector('.card:not(.gift) textarea:not([readonly])').value = code;
    btn('Yükle').click();
    expect(page.app.game.state.units.irgat).toBe(7);
    expect(more().textContent).toContain('Kayıt yüklendi');
    expect(page.root.querySelector('[data-unit="irgat"] .unit__level').textContent).toBe('Sv. 7');
  });

  it('geçersiz kod hata mesajı gösterir, ilerlemeyi bozmaz', () => {
    page.app.game.state.money = 500;
    more().querySelector('.card:not(.gift) textarea:not([readonly])').value = 'yanlış kod';
    btn('Yükle').click();
    expect(more().querySelector('.card__feedback.is-error').textContent).toBe('Kayıt kodu tanınmadı');
    expect(page.app.game.state.money).toBe(500);
  });

  it('sıfırlama onay ister; vazgeçince bir şey değişmez, onaylayınca baştan başlar', () => {
    page.app.game.state.money = 999;
    btn('Sıfırla').click();
    let modal = page.root.querySelector('.modal');
    expect(modal.textContent).toContain('Emin misin?');
    [...modal.querySelectorAll('button')].find((b) => b.textContent === 'Vazgeç').click();
    expect(page.app.game.state.money).toBe(999);

    btn('Sıfırla').click();
    modal = page.root.querySelector('.modal');
    [...modal.querySelectorAll('button')].find((b) => b.textContent === 'Evet, sıfırla').click();
    // Sıfırlama yeni bir oyuncu kodu üretir; geri kalan her şey başlangıç durumudur
    const { player, ...rest } = page.app.game.state;
    const { player: _p, ...fresh } = createInitialState(50_000);
    expect(rest).toEqual(fresh);
    expect(player.id).toMatch(/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
    expect(page.root.querySelector('.hud__pill--money .hud__value').textContent).toBe('0');
  });

  it('içe aktarılan kayıttaki satın alma modu seçiciye yansır', () => {
    const s = createInitialState(0);
    s.settings.buyMode = 100;
    more().querySelector('.card:not(.gift) textarea:not([readonly])').value = exportSave(s);
    btn('Yükle').click();
    expect(page.root.querySelector('.buy-mode').dataset.mode).toBe('100');
  });

  it('Esc tuşu pencereyi kapatır', () => {
    btn('Sıfırla').click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(page.root.querySelector('.modal')).toBeNull();
  });
});
