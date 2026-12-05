import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { createApp } from '../src/ui/app.js';
import { STAGE_ORDER, STAGES } from '../src/data/stages/index.js';
import { stageStatuses } from '../src/economy/stages.js';
import { unlockProgress } from '../src/economy/unlocks.js';
import { sanitizeState } from '../src/systems/save.js';
import { koyScene } from '../src/assets/scenes/koy.js';
import { sceneFor } from '../src/assets/scenes/index.js';

const state = (patch = {}) => {
  const s = createInitialState(0);
  Object.assign(s.units, patch.units ?? {});
  delete patch.units;
  return Object.assign(s, patch);
};


// Eşikler veriden okunur; denge değişince testler kırılmasın
const earnedOf = (id) => STAGE_ORDER.find((s) => s.id === id).unlock.of.find((c) => c.type === 'totalEarned').value;
const ILCE_T = earnedOf('ilce');
const IL_T = earnedOf('il');
const DUNYA_T = earnedOf('dunya');
describe('aşama yol haritası', () => {
  it('6 aşama doğru sırada; hepsi oynanabilir', () => {
    expect(STAGE_ORDER.map((s) => s.name)).toEqual(['Köy', 'İlçe', 'İl', 'Bölge', 'Ülke', 'Dünya']);
    expect(STAGES.map((s) => s.id)).toEqual(['koy', 'ilce', 'il', 'bolge', 'ulke', 'dunya']);
    expect(STAGE_ORDER.every((s) => s.playable)).toBe(true);
  });

  it('başlangıçta Köy açık; İlçe görüntülenebilir ama kilitli; sonrakiler görünmez', () => {
    const st = stageStatuses(state());
    expect(st[0]).toMatchObject({ unlocked: true, playable: true, viewable: true });
    expect(st[1]).toMatchObject({ unlocked: false, viewable: true, playable: false });
    expect(st.slice(2).every((s) => !s.viewable)).toBe(true);
  });

  it('İlçe için iki koşul birden gerekir: toplam kazanç eşiği VE Köy Ağası 1. seviye', () => {
    expect(stageStatuses(state({ totalEarned: ILCE_T }))[1].unlocked).toBe(false);
    expect(stageStatuses(state({ units: { aga: 1 } }))[1].unlocked).toBe(false);
    const st = stageStatuses(state({ totalEarned: ILCE_T, units: { aga: 1 } }));
    expect(st[1]).toMatchObject({ unlocked: true, playable: true });
    expect(st[2]).toMatchObject({ unlocked: false, viewable: true }); // sıradaki: İl
  });

  it('"hepsi" koşulunda ilerleme, en geride kalan alt koşuldur', () => {
    const ilce = STAGE_ORDER[1].unlock;
    expect(unlockProgress(state({ totalEarned: ILCE_T / 2 }), ilce)).toBe(0); // Ağa yok
    expect(unlockProgress(state({ totalEarned: ILCE_T / 2, units: { aga: 1 } }), ilce)).toBe(0.5);
  });

  it('İl için toplam kazanç eşiği VE Kaymakam 1. seviye gerekir', () => {
    const base = { totalEarned: IL_T, units: { aga: 1 } };
    expect(stageStatuses(state(base))[2].unlocked).toBe(false);
    const st = stageStatuses(state({ totalEarned: IL_T, units: { aga: 1, kaymakam: 1 } }));
    expect(st[2]).toMatchObject({ unlocked: true, playable: true });
    expect(st[3]).toMatchObject({ unlocked: false, viewable: true });
  });

  it('aşamalar sırayla açılır: önceki kilitliyse sonraki açılamaz', () => {
    const st = stageStatuses(state({ totalEarned: 1e30 })); // Ağa yok → İlçe kilitli
    expect(st[1].unlocked).toBe(false);
    expect(st.slice(2).every((s) => !s.unlocked)).toBe(true);
  });
});

describe('aşama görüntüleme', () => {
  it('yalnızca görüntülenebilir aşamalara geçilir', () => {
    const g = createGame({ state: state() });
    expect(g.viewStage('ilce')).toBe(true);
    expect(g.currentStage).toBe('ilce');
    expect(g.viewStage('il')).toBe(false);
    expect(g.viewStage('yok')).toBe(false);
    expect(g.viewStage('koy')).toBe(true);
  });

  it('yeni açılan aşama yalnızca bir kez bildirilir', () => {
    const g = createGame({ state: state() });
    expect(g.takeNewlyUnlockedStages()).toEqual([]);
    Object.assign(g.state, { totalEarned: ILCE_T });
    g.state.units.aga = 1;
    expect(g.takeNewlyUnlockedStages().map((s) => s.id)).toEqual(['ilce']);
    expect(g.takeNewlyUnlockedStages()).toEqual([]);
    expect(g.state.stages.announced).toEqual(['koy', 'ilce']);
  });

  it('kayıtta görüntülenen aşama ve bildirilenler temizlenerek yüklenir', () => {
    const s = sanitizeState({ stages: { current: 'ilce', announced: ['ilce', 'uydurma', 'ilce'] } }, 0);
    expect(s.stages).toEqual({ current: 'ilce', announced: ['koy', 'ilce'] });
    expect(sanitizeState({ stages: { current: 'yok' } }, 0).stages.current).toBe('koy');
    expect(sanitizeState({}, 0).stages).toEqual({ current: 'koy', announced: ['koy'] });
  });
});

describe('sahne verisi', () => {
  it('animasyon sınıfı, transform özniteliği olan grupta kullanılmaz (konum ezilmesin)', () => {
    const conflict = /<g[^>]*transform="[^"]*"[^>]*class="scene-|<g[^>]*class="scene-[^"]*"[^>]*transform=/;
    expect(koyScene).not.toMatch(conflict);
  });

  it('her Köy birimi için sahnede bir katman var', () => {
    for (const u of STAGES[0].units) expect(koyScene).toContain(`data-requires="${u.id}"`);
  });

  it('sahnesi olmayan aşamalar silüet sahne alır', () => {
    expect(sceneFor('ilce', 1)).toMatch(/^\s*<svg/);
    expect(sceneFor('ilce', 1)).not.toBe(sceneFor('dunya', 5));
  });
});

describe('aşama arayüzü ve bildirimler', () => {
  let root;
  let app;
  const $ = (s) => root.querySelector(s);
  const mount = (s = state()) => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    app = createApp(root, { game: createGame({ state: s }), autoStart: false });
  };
  beforeEach(() => mount());

  it('sahne aşama adını gösterir; Köy\'de geri oku gizli, ileri oku açık', () => {
    expect($('.scene__name').textContent).toBe('Köy');
    expect($('.scene__subtitle').textContent).toBe('Geleneksel üretim');
    expect($('.scene__arrow--prev').disabled).toBe(true);
    expect($('.scene__arrow--next').disabled).toBe(false);
    expect(root.querySelectorAll('.scene__dot')).toHaveLength(6);
  });

  it('ileri ok kilitli İlçe\'yi açılma koşullarıyla gösterir; birim listesi gizlenir', () => {
    $('.scene__arrow--next').click();
    expect($('.scene__name').textContent).toBe('İlçe');
    expect($('.scene').classList.contains('is-locked')).toBe(true);
    expect($('[data-stage="koy"]').hidden).toBe(true);
    expect($('.buy-mode').disabled).toBe(true);
    expect($('.stage-info').hidden).toBe(false);
    expect($('.stage-info .card__title').textContent).toBe('İlçe nasıl açılır?');
    const reqs = [...root.querySelectorAll('.requirement__text')].map((n) => n.textContent);
    expect(reqs).toEqual(['Toplam 50 Mr para kazan', 'Köy Ağası: 1. seviyeye ulaş']);
    expect(root.querySelectorAll('.requirement__progress')[0].textContent).toBe('0 / 50 Mr');
    expect($('.scene__arrow--next').disabled).toBe(true); // İl henüz görünmez
  });

  it('kilitli aşamadayken de Üretim Yap çalışır; geri okla Köy\'e dönülür', () => {
    $('.scene__arrow--next').click();
    $('.produce').click();
    expect(app.game.state.money).toBe(1);
    $('.scene__arrow--prev').click();
    expect($('.scene__name').textContent).toBe('Köy');
    expect($('[data-stage="koy"]').hidden).toBe(false);
  });

  it('sahne yatay kaydırmayla değişir, kısa hareket yok sayılır', () => {
    const art = $('.scene__art');
    const swipe = (from, to) => {
      art.dispatchEvent(new PointerEvent('pointerdown', { clientX: from, clientY: 100 }));
      art.dispatchEvent(new PointerEvent('pointerup', { clientX: to, clientY: 100 }));
    };
    swipe(200, 180);
    expect(app.game.currentStage).toBe('koy');
    swipe(300, 150); // sola kaydır → sonraki
    expect(app.game.currentStage).toBe('ilce');
    swipe(100, 260); // sağa kaydır → önceki
    expect(app.game.currentStage).toBe('koy');
  });

  it('sahne katmanları birime sahip olunca görünür', () => {
    const layer = () => $('.scene [data-requires="irgat"]');
    expect(layer().classList.contains('is-owned')).toBe(false);
    app.game.state.units.irgat = 1;
    app.render();
    expect(layer().classList.contains('is-owned')).toBe(true);
  });

  it('görev tamamlanınca ve yeni birim açılınca bildirim çıkar', () => {
    for (let i = 0; i < 10; i++) $('.produce').click();
    const texts = () => [...root.querySelectorAll('.toast')].map((t) => t.textContent.trim());
    expect(texts()).toContain('Görev tamamlandıİlk adım');
    app.game.state.totalEarned = 60;
    app.render();
    expect(texts()).toContain('Yeni birim açıldıÇiftçiler');
  });

  it('yeni aşama açılınca bir kez bildirilir; İlçe birimleri listelenir', () => {
    app.game.state.totalEarned = ILCE_T;
    app.game.state.units.aga = 1;
    app.render();
    app.render();
    const stageToasts = [...root.querySelectorAll('.toast')].filter((t) => t.textContent.includes('Yeni aşama açıldı!'));
    expect(stageToasts).toHaveLength(1);
    expect(stageToasts[0].textContent).toContain('İlçe');

    $('.scene__arrow--next').click();
    expect($('.scene').classList.contains('is-soon')).toBe(false);
    expect($('.scene').classList.contains('is-locked')).toBe(false);
    expect($('[data-stage="ilce"]').hidden).toBe(false);
    expect($('[data-stage="koy"]').hidden).toBe(true);
    expect($('.stage-info').hidden).toBe(true);
    const names = [...root.querySelectorAll('[data-stage="ilce"] .unit__name')].map((n) => n.textContent);
    expect(names).toEqual(['Çıraklar', 'Demirci Ocağı', 'Marangozhane', 'Un Değirmeni', 'Traktörler', 'Kaymakam']);
  });

  it('son aşama (Dünya) açılınca "yakında" kartı değil, birimleri gösterilir', () => {
    Object.assign(app.game.state, { totalEarned: DUNYA_T });
    Object.assign(app.game.state.units, { aga: 1, kaymakam: 1, vali: 1, ajans: 1, holding: 1 });
    app.render();
    app.game.viewStage('dunya');
    app.render();
    expect($('.scene').classList.contains('is-soon')).toBe(false);
    expect(root.querySelector('[data-unit="diplomat"] .unit__name').textContent).toBe('Diplomatlar');
  });

  it('açılışta zaten tamamlanmış şeyler için bildirim yağmuru olmaz', () => {
    const s = state({ totalEarned: 1e6 });
    s.stats.clicks = 500;
    mount(s);
    const texts = [...root.querySelectorAll('.toast')].map((t) => t.textContent.trim());
    expect(texts.filter((t) => t.startsWith('Görev') || t.startsWith('Yeni birim'))).toEqual([]);
  });
});

describe('görev ödülleri ve aşama eşikleri', () => {
  it('hiçbir görev ödülü, sıradaki aşamanın kazanç eşiğinin %5\'ini geçmez (ödül aşamayı açmasın)', async () => {
    const { QUESTS } = await import('../src/data/quests/index.js');
    const { findUnit } = await import('../src/data/stages/index.js');
    const stageIndex = (q) => {
      // Görevin aşaması: hedef birimi varsa o birimin aşaması, yoksa kimlik önekinden
      if (q.goal.unit) return STAGE_ORDER.findIndex((s) => s.id === findUnit(q.goal.unit).stage.id);
      return { k: 0, i: 1, il: 2, b: 3, u: 4, d: 5 }[q.id.split('-')[0]];
    };
    for (const q of QUESTS) {
      const next = STAGE_ORDER[stageIndex(q) + 1];
      // Son aşamada sıradaki aşama yok: sınır, son güçlendiricinin (Küresel Patron) açılma eşiği
      const t = next
        ? (next.unlock.of?.find((c) => c.type === 'totalEarned')?.value ?? next.unlock.value)
        : STAGE_ORDER.at(-1).units.at(-1).unlock.value;
      expect(q.reward.money, q.id).toBeLessThanOrEqual(0.05 * t);
    }
  });
});
