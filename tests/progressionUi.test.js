import { CONFIG as CONFIG_CYCLE_ROOT } from '../src/data/config.js';
const CONFIG_CYCLE = CONFIG_CYCLE_ROOT.cycle;
import { QUESTS } from '../src/data/quests/index.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';
// Bu dosya döngü hız bonusunu ölçmez (bkz. tests/cycleSpeed.test.js): gelir elle hesaplanabilsin diye kapalı.
vi.mock('../src/data/config.js', async (importOriginal) => {
  const m = await importOriginal();
  return { ...m, CONFIG: Object.freeze({ ...m.CONFIG, cycle: Object.freeze({ ...m.CONFIG.cycle, speedBoostsIncome: false }) }) };
});

import { createApp } from '../src/ui/app.js';
import { createGame } from '../src/core/game.js';
import { createInitialState } from '../src/core/state.js';
import { findUpgrade } from '../src/data/upgrades/index.js';
import { formatMoney } from '../src/economy/numbers.js';
import { CONFIG as CFG_K } from '../src/data/config.js';
import { koy as KOY_K } from '../src/data/stages/koy.js';
import { formatMoney as FM_K, formatRate as FR_K } from '../src/economy/numbers.js';
const K = CFG_K.incomeScale * KOY_K.economy.incomeMultiplier; // gelir ölçeği × Köy çarpanı


describe('görev, yükseltme ve reklam arayüzü', () => {
  let root;
  let app;
  let t;
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    t = 1_000_000;
    wheelPick = 0; // çark ilk dilimde (×8) durur; testler değiştirebilir
    const game = createGame({ state: createInitialState(0), now: () => t, wheelRng: () => wheelPick });
    app = createApp(root, { game, autoStart: false, now: () => t });
  });
  let wheelPick = 0;
  const slice = (i) => (i + 0.5) / 8;
  const press = (label) => [...$('.modal').querySelectorAll('button')].find((b) => b.textContent === label).click();
  const $ = (sel) => root.querySelector(sel);
  const badge = (tab) => $(`[data-tab="${tab}"] .nav__badge`);

  describe('görev kartı ve Görevler ekranı', () => {
    it('kart ilk görevi ve ilerlemesini gösterir', () => {
      expect($('.quest-card__goal').textContent).toBe('10 kez Üretim Yap');
      expect($('.quest-card__progress').textContent).toBe('0 / 10');
      expect($('.quest-card__claim').hidden).toBe(true);
    });

    it('görev tamamlanınca kartta "Ödülü al" çıkar, menüde rozet görünür', () => {
      for (let i = 0; i < 10; i++) $('.produce').click();
      expect($('.quest-card').classList.contains('is-complete')).toBe(true);
      expect($('.quest-card__claim').hidden).toBe(false);
      expect(badge('quests').hidden).toBe(false);
      expect(badge('quests').textContent).toBe('1');

      $('.quest-card__claim').click();
      expect(app.game.state.money).toBe(10 + 25);
      expect($('.quest-card__goal').textContent).toBe('Irgatlar: 5. seviyeye ulaş');
      expect(badge('quests').hidden).toBe(true);
    });

    it('karta basmak Görevler sekmesini açar', () => {
      $('.quest-card').click();
      expect(app.navigation.active).toBe('quests');
    });

    it('Görevler ekranı 3 aktif görevi listeler; ödül alınınca liste ilerler', () => {
      const ids = () => [...root.querySelectorAll('.quest')].map((q) => q.dataset.quest);
      expect(ids()).toEqual(['k-ilk-adim', 'k-ilk-isci', 'k-tarla']);
      expect($('.quests__summary').textContent).toBe(`0 / ${QUESTS.length} görev tamamlandı`);
      expect($('[data-quest="k-ilk-adim"] .quest__claim').disabled).toBe(true);

      app.game.state.stats.clicks = 10;
      app.render();
      $('[data-quest="k-ilk-adim"] .quest__claim').click();
      expect(ids()).toEqual(['k-ilk-isci', 'k-tarla', 'k-nasir']);
      expect($('.quests__summary').textContent).toBe(`1 / ${QUESTS.length} görev tamamlandı`);
    });
  });

  describe('Yükseltmeler ekranı', () => {
    const row = (id) => $(`[data-upgrade="${id}"]`);

    it('kilitli yükseltme koşulunu gösterir', () => {
      expect(row('keskin-orak').classList.contains('is-locked')).toBe(true);
      const orak = findUpgrade('keskin-orak');
      expect(row('keskin-orak').querySelector('.upgrade__desc').textContent).toBe(`Irgatlar ${orak.unlock.value}. seviyede açılır`);
      expect(row('keskin-orak').querySelector('.unit__buy-cost').textContent).toBe(formatMoney(orak.cost));
      expect(row('keskin-orak').querySelector('.upgrade__effect').textContent).toBe('Irgatlar geliri ×2');
      expect(row('imece').querySelector('.upgrade__effect').textContent).toBe('Tüm Köy geliri ×1,5');
    });

    it('açılıp para yetince alınabilir; alınca "Alındı" olur ve listenin sonuna gider', () => {
      const orak = findUpgrade('keskin-orak');
      app.game.state.units.irgat = orak.unlock.value; // 25 → dönüm noktası ×2 dahil 25/sn
      app.game.state.money = orak.cost + 100;
      app.render();
      expect(row('keskin-orak').classList.contains('is-affordable')).toBe(true);
      expect(badge('upgrades').textContent).toBe('1');

      row('keskin-orak').querySelector('.unit__buy').click();
      expect(app.game.state.upgrades).toEqual(['keskin-orak']);
      expect(app.game.state.money).toBe(100);
      const before = 25 * 0.5 * 2 * K; // 25 seviye, 25'te dönüm noktası ×2
      expect(row('keskin-orak').classList.contains('is-purchased')).toBe(true);
      const list = [...root.querySelectorAll('[data-upgrade]')];
      expect(list.at(-1).dataset.upgrade).toBe('keskin-orak');
      expect(badge('upgrades').hidden).toBe(true);
      // Gelir yükseltmeyle ikiye katlandı
      expect(app.game.incomePerSecond()).toBeCloseTo(before * 2);
      expect($('.hud__rate').textContent).toBe(`+${formatMoney(before * 2)} /sn`);
    });
  });

  describe('reklam düğmesi (TEST SİMÜLASYONU)', () => {
    it('üzerinde TEST etiketi ve ödül bilgisi vardır', () => {
      expect($('.ad-btn__tag').textContent).toBe('TEST');
      expect($('.ad-btn__sub').textContent).toBe('Bereket Çarkı · 60 dk');
      expect($('.ad-btn').getAttribute('aria-label')).toContain('TEST');
    });

    it('basınca simülasyon olduğunu açıkça söyleyen onay penceresi açılır; vazgeçince bir şey olmaz', () => {
      $('.ad-btn').click();
      const modal = $('.modal');
      expect(modal.textContent).toContain('Reklam simülasyonu');
      expect(modal.textContent).toContain('TEST SİMÜLASYONUDUR');
      expect(modal.textContent).toContain('Gerçek reklam gösterilmez');
      expect(modal.textContent).toContain('×4–×12) 60 dakika boyunca bütün kazanca');
      [...modal.querySelectorAll('button')].find((b) => b.textContent === 'Vazgeç').click();
      expect(app.game.boostRemainingSeconds()).toBe(0);
    });

    it('onaylanınca çark ×8 verir; HUD ve tıklama 8 kat, düğmede geri sayım', () => {
      app.game.state.units.irgat = 10; // 5/sn
      app.render();
      $('.ad-btn').click();
      press('Ödülü al');
      expect($('.modal .modal__title').textContent).toBe('Bereket Çarkı');
      expect($('.modal .wheel__mult').textContent).toBe('×8');
      press('Tamam');
      expect($('.ad-btn').classList.contains('is-active')).toBe(true);
      expect($('.ad-btn__title').textContent).toBe('×8 AKTİF');
      expect($('.ad-btn__sub').textContent).toBe('1:00:00');
      expect($('.hud__rate').textContent).toBe(`+${FR_K(40 * K)} /sn`);
      const secs = 1.5 * CONFIG_CYCLE.levelFactor ** 9; // 10. seviyede döngü kısalmış
      expect($('[data-unit="irgat"] .unit__income').textContent).toBe(`+${FM_K(40 * K * secs)} / ${(Math.round(secs * 10) / 10).toLocaleString('tr-TR')} sn`);

      t += 25 * 60_000 + 7000;
      app.render();
      expect($('.ad-btn__sub').textContent).toBe('34:53');

      t += 35 * 60_000;
      app.render();
      expect($('.ad-btn').classList.contains('is-active')).toBe(false);
      expect($('.hud__rate').textContent).toBe(`+${FR_K(5 * K)} /sn`);
    });

    it('çark ×12 çıkarsa gelir 12 katı; aktifken düğme çarkı açar, uzatma çarpanı korur', () => {
      app.game.state.units.irgat = 10; // 5/sn
      wheelPick = slice(2); // ×12
      app.render();
      $('.ad-btn').click();
      press('Ödülü al');
      press('Tamam');
      expect($('.ad-btn__title').textContent).toBe('×12 AKTİF');
      expect($('.hud__rate').textContent).toBe(`+${FR_K(60 * K)} /sn`);

      wheelPick = slice(1); // uzatma çarkı çevirmemeli
      $('.ad-btn').click();
      expect($('.modal .modal__title').textContent).toBe('Bereket Çarkı');
      press('+60 dk uzat (reklam)');
      expect($('.modal').textContent).toContain('×12 korunur');
      press('Ödülü al');
      expect(app.game.boostRemainingSeconds()).toBe(7200);
      expect(app.game.adMultiplier()).toBe(12);
    });

    it('reklam izledikçe sınırsız yeniden çevrilir; yeni sonuç eskisinin yerine geçer', () => {
      $('.ad-btn').click();
      press('Ödülü al');
      expect(app.game.adMultiplier()).toBe(8);
      wheelPick = slice(1); // ×4
      press('Yeniden çevir (reklam)');
      expect($('.modal').textContent).toContain('daha düşük de çıkabilir');
      press('Ödülü al');
      expect(app.game.adMultiplier()).toBe(4);
      expect(app.game.boostRemainingSeconds()).toBe(3600);
      // hak bitmez: düğme yine var, istediği kadar çevirebilir
      const labels = [...$('.modal').querySelectorAll('button')].map((b) => b.textContent);
      expect(labels).toContain('Yeniden çevir (reklam)');
      wheelPick = slice(2);
      for (let i = 0; i < 20; i++) expect(app.game.respinAd().ok).toBe(true);
      expect(app.game.adMultiplier()).toBe(12);
    });

    it('Çark Ustası marketten kalktı; alanlara 60 elmas bir kez iade edilir', async () => {
      const { sanitizeState } = await import('../src/systems/save.js');
      expect(app.game.buyShopItem('cark-ustasi').ok).toBe(false);
      const raw = JSON.parse(JSON.stringify(app.game.state));
      raw.gems = 5;
      raw.shop.levels['cark-ustasi'] = 1;
      const s = sanitizeState(raw, t);
      expect(s.gems).toBe(65);
      expect(s.shop.levels['cark-ustasi']).toBeUndefined();
      expect(sanitizeState(JSON.parse(JSON.stringify(s)), t).gems).toBe(65);
    });

    it('çark sonucu kayda yazılır ve geri yüklenir', async () => {
      const { sanitizeState } = await import('../src/systems/save.js');
      wheelPick = slice(2);
      app.game.watchAd();
      expect(app.game.state.boosts).toMatchObject({ adMult: 12, wheelIndex: 2, respinsUsed: 0 });
      const s = sanitizeState(JSON.parse(JSON.stringify(app.game.state)), t);
      expect(s.boosts).toMatchObject({ adMult: 12, wheelIndex: 2, respinsUsed: 0 });
      // Çarkta olmayan bir çarpan kabul edilmez
      const bad = sanitizeState({ ...JSON.parse(JSON.stringify(app.game.state)), boosts: { adEndsAt: t + 1000, adMult: 50, wheelIndex: 99 } }, t);
      expect(bad.boosts.adMult).toBeUndefined();
    });
  });

  describe('acil sipariş (bisikletli haberci)', () => {
    it('zamanı gelince haberci çıkar, süresi dolunca gider', () => {
      const game = app.game;
      expect(game.offer).toBeNull();
      // Adım 0,5 sn ile sınırlı (sekme arka plandan dönünce bir anda çıkmasın)
      for (let i = 0; i < (game.config.offer.firstSeconds - 1) * 2; i++) game.updateOffer(0.5);
      expect(game.offer).toBeNull();
      for (let i = 0; i < 4; i++) game.updateOffer(0.5);
      expect(game.offer).not.toBeNull();
      app.render();
      expect($('.courier')).not.toBeNull();
      for (let i = 0; i < game.config.offer.visibleSeconds * 2 + 2; i++) game.updateOffer(0.5);
      expect(game.offer).toBeNull();
      app.render();
      expect($('.courier')).toBeNull();
    });

    it('dokununca reklam penceresi açılır; onaylanınca 3 dakikalık taban gelir ödenir', () => {
      app.game.state.units.irgat = 10; // 5/sn
      app.game.spawnOffer();
      app.render();
      $('.courier').click();
      expect($('.courier')).toBeNull();
      expect($('.modal').textContent).toContain('Kasabadan acil sipariş geldi');
      expect($('.modal').textContent).toContain(`+${FM_K(900 * K)}`);
      const before = app.game.state.money;
      press('Ödülü al');
      expect(app.game.state.money - before).toBeCloseTo(900 * K);
      expect([...root.querySelectorAll('.toast')].some((t) => t.textContent.includes('Acil sipariş teslim edildi'))).toBe(true);
    });

    it('vazgeçilince ödül verilmez ve sonra da alınamaz', () => {
      app.game.state.units.irgat = 10;
      app.game.spawnOffer();
      app.render();
      $('.courier').click();
      const before = app.game.state.money;
      press('Vazgeç');
      expect(app.game.state.money).toBe(before);
      expect(app.game.claimOffer().ok).toBe(false);
    });

    it('haberci yalnızca Fabrika sekmesinde çıkar (active=false iken sayaç işlemez)', () => {
      const game = app.game;
      for (let i = 0; i < 2000; i++) game.updateOffer(0.5, { active: false });
      expect(game.offer).toBeNull();
    });
  });
});
