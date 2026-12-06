import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { createApp } from '../src/ui/app.js';
import { CONFIG } from '../src/data/config.js';
import { incomePerSecond } from '../src/economy/income.js';
import { sharesFor, earnedForShares, pendingShares, prestigeMultiplier, canPrestige, prestigeReset, prestigeUnlocked, prestigeProfitable } from '../src/economy/prestige.js';
import { sanitizeState } from '../src/systems/save.js';
import { simulate } from '../tools/balance.js';
import { QUESTS } from '../src/data/quests/index.js';

const DAY = 86_400_000;
const { divisor, exponent, perShare } = CONFIG.prestige;

// Oyunu bitirmiş, Dünya'nın ortasında bir durum
const finished = (totalEarned = 4e38) => {
  const s = createInitialState(0);
  s.stats.completedAt = 1000;
  s.totalEarned = totalEarned;
  s.money = 1e37;
  s.gems = 42;
  Object.assign(s.units, { irgat: 50, aga: 1, holding: 1, diplomat: 80, patron: 1 });
  s.upgrades = ['serbest-ticaret'];
  s.quests.claimed = ['k-irgat'];
  s.shop.levels = { bereket: 2 };
  s.stages = { current: 'dunya', announced: ['koy', 'ilce', 'il', 'bolge', 'ulke', 'dunya'] };
  s.stats.clicks = 1234;
  s.settings.buyMode = 10;
  return s;
};

describe('usta formülleri', () => {
  it('usta adayı = taban((toplam / bölen) ^ üs); sonraki usta eşiği tutarlı', () => {
    expect(sharesFor(0)).toBe(0);
    expect(sharesFor(divisor * 0.99)).toBe(0);
    expect(sharesFor(divisor)).toBe(1);
    expect(sharesFor(4e38)).toBe(Math.floor((4e38 / divisor) ** exponent));
    for (const n of [1, 5, 19, 200]) {
      expect(sharesFor(earnedForShares(n))).toBe(n);
      expect(sharesFor(earnedForShares(n) * 0.999)).toBe(n - 1);
    }
  });

  it('erken açılır: oyun bitmeden, ilk usta adayı çıkınca (İlçe eşiğinden önce)', () => {
    const s = createInitialState(0);
    s.totalEarned = divisor / 2;
    expect(prestigeUnlocked(s)).toBe(false);
    expect(canPrestige(s)).toBe(false);
    s.totalEarned = divisor * 1.01; // örnek oyuncuda ~1. gün, İlçe açılmadan önce
    expect(pendingShares(s)).toBeGreaterThanOrEqual(1);
    expect(prestigeUnlocked(s)).toBe(true);
    expect(canPrestige(s)).toBe(true);
  });

  it('her usta bütün otomatik geliri %5 artırır (toplanır)', () => {
    const s = finished();
    const base = incomePerSecond(s);
    s.prestige.shares = 10;
    expect(perShare).toBe(0.05);
    expect(prestigeMultiplier(s)).toBeCloseTo(1.5, 9);
    expect(incomePerSecond(s) / base).toBeCloseTo(1.5, 9);
    expect(prestigeMultiplier(s, CONFIG, 100)).toBeCloseTo(6, 9);
  });

  it('%25 kuralı zorunlu değil, yalnızca kârlılık önerisi', () => {
    const s = createInitialState(0);
    s.prestige.shares = 100;
    s.totalEarned = earnedForShares(10); // 10 yeni usta = %10
    expect(canPrestige(s)).toBe(true);
    expect(prestigeProfitable(s)).toBe(false);
    s.totalEarned = earnedForShares(25);
    expect(prestigeProfitable(s)).toBe(true);
  });
});

describe('yeni ülkede başla', () => {
  it('ilerlemeyi sıfırlar; ustalar, elmas, market, görevler, istatistikler ve ayarlar kalır', () => {
    const s = finished();
    const expected = sharesFor(s.totalEarned);
    const { state: n, gained } = prestigeReset(s, 5000);
    expect(gained).toBe(expected);
    expect(n.prestige).toEqual({ shares: expected, resets: 1, v: 2 });
    expect(n).toMatchObject({ money: 0, totalEarned: 0, upgrades: [], gems: 42, createdAt: 0, lastSeen: 5000 });
    expect(Object.values(n.units).every((v) => v === 0)).toBe(true);
    expect(n.stages).toEqual({ current: 'koy', announced: ['koy'] });
    expect(n.shop.levels).toEqual({ bereket: 2 });
    expect(n.quests.claimed).toEqual(['k-irgat']);
    expect(n.stats).toMatchObject({ clicks: 1234, completedAt: 1000 });
    expect(n.settings.buyMode).toBe(10);
    expect(n.player.id).toBe(s.player.id);
  });

  it('ustalar ülkeler boyunca birikir', () => {
    const s = createInitialState(0);
    s.totalEarned = earnedForShares(20);
    s.prestige = { shares: 7, resets: 2, v: 2 };
    expect(prestigeReset(s, 0).state.prestige).toEqual({ shares: 27, resets: 3, v: 2 });
  });

  it('oyun API: usta yoksa reddeder, varsa sıfırlar ve haşereleri temizler', () => {
    const s = createInitialState(0);
    s.totalEarned = 1000;
    const game = createGame({ state: s, now: () => 9000 });
    expect(game.prestige()).toMatchObject({ ok: false, reason: 'locked' });
    s.totalEarned = earnedForShares(20);
    const info = game.prestigeInfo();
    expect(info).toMatchObject({ unlocked: true, shares: 0, pending: 20, canPrestige: true, profitable: true });
    expect(info.nextMultiplier).toBeCloseTo(2, 9);
    expect(info).toMatchObject({ country: 'Türkiye', nextCountry: 'Almanya' });
    expect(game.prestige()).toMatchObject({ ok: true, gained: 20, shares: 20 });
    expect(game.state.totalEarned).toBe(0);
    expect(game.pests).toEqual([]);
    expect(game.prestige()).toMatchObject({ ok: false, reason: 'shares' });
  });

  it('ustalar kayıttan geri yüklenir; bozuk değerler sıfırlanır; eski puanlar ustaya çevrilir', () => {
    const s = createInitialState(0);
    s.prestige = { shares: 12, resets: 3, v: 2 };
    expect(sanitizeState(JSON.parse(JSON.stringify(s))).prestige).toEqual({ shares: 12, resets: 3, v: 2 });
    expect(sanitizeState({ prestige: { shares: -4, resets: 'x' } }).prestige).toEqual({ shares: 0, resets: 0, v: 2 });
    expect(sanitizeState({}).prestige).toEqual({ shares: 0, resets: 0, v: 2 });
    // eski kayıt: 20 tecrübe puanı (×1,3) → 6 usta (×1,3)
    expect(sanitizeState({ prestige: { shares: 20, resets: 1 } }).prestige).toEqual({ shares: 6, resets: 1, v: 2 });
  });
});

describe('tekrar görevleri', () => {
  const allClaimed = () => {
    const s = createInitialState(0);
    s.quests.claimed = QUESTS.map((q) => q.id);
    s.quests.run = [...s.quests.claimed];
    return s;
  };

  it('ilk turda ödülü alınan görev tekrar gelmez', () => {
    const game = createGame({ state: allClaimed() });
    expect(game.activeQuests()).toEqual([]);
  });

  it('yeniden kuruluştan sonra görevler bu turda bir kez, yalnızca para ödülüyle gelir', () => {
    const s = allClaimed();
    s.stats.completedAt = 1;
    s.totalEarned = 4e38;
    const game = createGame({ state: s });
    expect(game.prestige().ok).toBe(true);
    const [first] = game.activeQuests();
    expect(first.repeat).toBe(true);
    expect(first.quest.id).toBe(QUESTS[0].id);
    expect(first.quest.reward).toEqual({ money: QUESTS[0].reward.money });
    // Görevi tamamla ve al: para gelir, elmas gelmez, ana liste değişmez
    const target = game.activeQuests()[0];
    game.state.stats.clicks = 1e9;
    game.state.totalEarned = 1e9;
    Object.assign(game.state.units, { irgat: 100 });
    const gems = game.state.gems;
    const r = game.claimQuest(target.quest.id);
    expect(r).toMatchObject({ ok: true, gems: 0, repeat: true });
    expect(game.state.gems).toBe(gems);
    expect(game.state.quests.claimed).toHaveLength(QUESTS.length);
    expect(game.state.quests.run).toEqual([target.quest.id]);
    expect(game.activeQuests().some((q) => q.quest.id === target.quest.id)).toBe(false);
  });

  it('elmaslı görevlerin tekrarı da elmas vermez', () => {
    const s = allClaimed();
    const gemQuest = QUESTS.find((q) => q.reward.gems > 0);
    s.prestige.resets = 1;
    s.quests.run = s.quests.claimed.filter((id) => id !== gemQuest.id);
    const [entry] = createGame({ state: s }).activeQuests();
    expect(entry.quest.id).toBe(gemQuest.id);
    expect(entry.quest.reward).toEqual({ money: gemQuest.reward.money });
  });

  it('ana ödülü hiç alınmamış görev, sonraki turda elmaslı ana hâliyle gelir', () => {
    const s = allClaimed();
    s.quests.claimed = s.quests.claimed.filter((id) => id !== QUESTS[1].id);
    s.prestige.resets = 1;
    s.quests.run = [];
    const active = createGame({ state: s }).activeQuests();
    expect(active[0]).toMatchObject({ repeat: true });
    expect(active[1]).toMatchObject({ repeat: false });
    expect(active[1].quest).toBe(QUESTS[1]);
  });

  it('eski kayıtta tur listesi yoksa ana listeden kurulur; yeniden kuruluş listeyi boşaltır', () => {
    const raw = { quests: { claimed: [QUESTS[0].id, 'bilinmeyen'] } };
    expect(sanitizeState(raw).quests).toEqual({ claimed: [QUESTS[0].id], run: [QUESTS[0].id] });
    const s = finished();
    s.quests.run = [...s.quests.claimed];
    expect(prestigeReset(s, 0).state.quests).toEqual({ claimed: s.quests.claimed, run: [] });
  });
});

describe('prestij ekranı', () => {
  let root;
  let app;
  const $ = (sel) => root.querySelector(sel);
  const screen = () => $('[data-screen="prestige"]');
  const mount = (s) => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    app = createApp(root, { game: createGame({ state: s }), autoStart: false });
  };
  beforeEach(() => mount(createInitialState(0)));

  it('ilk usta adayı çıkmadan kilitli açıklama gösterilir', () => {
    expect(screen().querySelector('.empty-state').hidden).toBe(false);
    expect(screen().querySelector('.prestige').hidden).toBe(true);
    expect(screen().querySelector('.empty-state__text').textContent).toContain('usta');
  });

  it('ustalar ve gelecek ustalar gösterilir; onaylayınca yeni ülkede başlanır', () => {
    const s = finished();
    s.totalEarned = earnedForShares(20);
    mount(s);
    expect(screen().querySelector('.prestige').hidden).toBe(false);
    expect(screen().querySelector('.usta--current .usta__value').textContent).toBe('0');
    expect(screen().querySelector('.usta--pending .usta__value').textContent).toBe('+20');
    expect(screen().querySelector('.usta--pending .usta__sub').textContent).toBe('Yeni ülkede gelirin +%100');
    const button = screen().querySelector('.prestige__button');
    expect(button.disabled).toBe(false);
    expect(button.textContent).toBe('Yeni ülke: Almanya (+20 usta)');
    button.click();
    expect($('.modal__title').textContent).toBe('Yeni ülkeye geçilsin mi?');
    expect($('.modal .modal__text').textContent).toContain('Yeni ülken: Almanya.');
    [...root.querySelectorAll('.modal .btn')].find((b) => b.textContent === 'Vazgeç').click();
    expect(app.game.state.totalEarned).toBe(earnedForShares(20));
    button.click();
    [...root.querySelectorAll('.modal .btn')].find((b) => b.textContent === 'Yeni ülkede başla').click();
    expect(app.game.state.prestige.shares).toBe(20);
    expect(app.game.state.totalEarned).toBe(0);
    expect($('[data-screen="factory"]').hidden).toBe(false);
    expect([...root.querySelectorAll('.toast')].some((t) => t.textContent.includes('Hoş geldin, Almanya!'))).toBe(true);
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe('Henüz usta adayı yok');
    expect(screen().querySelector('.usta--current .usta__value').textContent).toBe('20');
  });

  it('yeni ustalar %25\'in altındaysa uyarır ama yine de izin verir', () => {
    const s = createInitialState(0);
    s.prestige = { shares: 100, resets: 1, v: 2 };
    s.totalEarned = earnedForShares(10);
    mount(s);
    const advice = screen().querySelector('.prestige__advice');
    expect(advice.classList.contains('is-warn')).toBe(true);
    expect(advice.textContent).toContain('Pek kârlı değil');
    const button = screen().querySelector('.prestige__button');
    expect(button.disabled).toBe(false);
    button.click();
    expect($('.modal .prestige__warn')).not.toBeNull();
  });

  it('tekrar görevleri listede ve kartta işaretlenir', () => {
    const s = createInitialState(0);
    s.quests.claimed = QUESTS.map((q) => q.id);
    s.prestige.resets = 1;
    mount(s);
    const row = root.querySelector('.quest');
    expect(row.classList.contains('quest--repeat')).toBe(true);
    expect(row.querySelector('.quest__repeat').textContent).toBe('Tekrar');
    expect(row.querySelector('.quest__reward--gem')).toBeNull();
    expect($('.quest-card__label').textContent).toBe('Tekrar görevi');
    expect($('.quests__repeat-hint').hidden).toBe(false);
  });
});

describe('usta temposu', () => {
  // Ölçüm (çark ×4/×8/×12, iki kat üretim ve döngü hız bonusundan sonra; tempo bilerek yeniden dengelenmedi):
  // sade ~16 gün, örnek ~3,5, tam ~2,3; %25'te aceleci sıfırlayan hiç sıfırlamayandan yavaş.
  it('sade oyuncu en yavaş, her şeyi kullanan en hızlı; ustaları 4 katına çıkınca sıfırlamak kârlı, %25\'te aceleci sıfırlamak değil', () => {
    const sade = simulate({ profile: 'sade', untilStage: 'son', days: 60 });
    const never = simulate({ profile: 'ref', untilStage: 'son', days: 60 });
    const tam = simulate({ profile: 'tam', untilStage: 'son', days: 60 });
    const hasty = simulate({ profile: 'ref', untilStage: 'son', days: 60, resetRatio: 0.25 });
    expect(sade.opened.son / DAY).toBeGreaterThan(13);
    expect(sade.opened.son / DAY).toBeLessThan(19);
    expect(tam.resets.length).toBeGreaterThan(3);
    expect(tam.opened.son / DAY).toBeGreaterThan(1.5);
    expect(tam.opened.son / DAY).toBeLessThan(3.2);
    expect(tam.opened.son).toBeLessThan(never.opened.son - 0.5 * DAY);
    expect(hasty.opened.son ?? Infinity).toBeGreaterThan(never.opened.son + 1 * DAY);
    // ilk usta erken gelir (2. günden önce)
    expect(tam.resets[0].at / DAY).toBeLessThan(2);
  }, 240_000);
});

describe('ülkeler', () => {
  it('her yeniden başlayışta sıradaki ülke; liste bitince tekrar sayılır', async () => {
    const { countryFor, countryLabel, COUNTRIES } = await import('../src/data/countries.js');
    expect(countryLabel(countryFor(0))).toBe('Türkiye');
    expect(countryLabel(countryFor(1))).toBe('Almanya');
    expect(countryLabel(countryFor(COUNTRIES.length + 1))).toBe('Almanya · 2. kez');
  });
});
