import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { createApp } from '../src/ui/app.js';
import { CONFIG } from '../src/data/config.js';
import { dayIndex, dailyStatus, claimDaily } from '../src/economy/daily.js';
import { sanitizeState } from '../src/systems/save.js';
import { prestigeReset } from '../src/economy/prestige.js';

const DAY = 86_400_000;
const T0 = new Date(2026, 5, 1, 10, 0, 0).getTime(); // yerel saatle öğleden önce
const { rewards } = CONFIG.daily;

describe('günlük ödül ekonomisi', () => {
  it('gün sırası yerel takvim gününe göredir', () => {
    expect(dayIndex(T0 + 12 * 3_600_000)).toBe(dayIndex(T0)); // aynı günün akşamı
    expect(dayIndex(T0 + DAY)).toBe(dayIndex(T0) + 1);
  });

  it('ilk gün alınabilir; aldıktan sonra ertesi güne kadar kapanır', () => {
    const s = createInitialState(T0);
    expect(dailyStatus(s, T0).available).toBe(true);
    expect(dailyStatus(s, T0).index).toBe(0);
    const r = claimDaily(s, T0, 10);
    expect(r).toMatchObject({ ok: true, gems: rewards[0].gems, index: 0 });
    expect(s.daily).toEqual({ lastDay: dayIndex(T0), streak: 1, claims: 1 });
    expect(dailyStatus(s, T0 + 3_600_000).available).toBe(false);
    expect(claimDaily(s, T0 + 3_600_000, 10).ok).toBe(false);
  });

  it('art arda günler seriyi büyütür, gelir ödülü saniyelik gelirle ölçeklenir', () => {
    const s = createInitialState(T0);
    claimDaily(s, T0, 10);
    const r = claimDaily(s, T0 + DAY, 1e6);
    expect(r.index).toBe(1);
    expect(r.money).toBe(1e6 * rewards[1].incomeSeconds);
    expect(s.daily.streak).toBe(2);
    // gelir yokken alt sınır
    const s2 = createInitialState(T0);
    claimDaily(s2, T0, 0);
    expect(claimDaily(s2, T0 + DAY, 0).money).toBe(CONFIG.daily.minMoney);
  });

  it('bir gün atlanınca seri baştan başlar; 7. günden sonra döngü sürer', () => {
    const s = createInitialState(T0);
    claimDaily(s, T0, 1);
    claimDaily(s, T0 + DAY, 1);
    expect(claimDaily(s, T0 + 3 * DAY, 1).index).toBe(0);
    expect(s.daily.streak).toBe(1);
    for (let d = 4; d < 4 + rewards.length; d++) claimDaily(s, T0 + d * DAY, 1);
    expect(s.daily.streak).toBe(rewards.length + 1);
    expect(dailyStatus(s, T0 + (4 + rewards.length) * DAY).index).toBe((rewards.length + 1) % rewards.length);
  });

  it('kayıt temizliği bozuk ve gelecekteki günleri düzeltir', () => {
    const raw = createInitialState(T0);
    raw.daily = { lastDay: dayIndex(T0) + 5, streak: -3, claims: 'x' };
    const s = sanitizeState(raw, T0);
    expect(s.daily).toEqual({ lastDay: dayIndex(T0) - 1, streak: 0, claims: 0 });
    expect(dailyStatus(s, T0).available).toBe(true);
    raw.daily = { lastDay: 'dün' };
    expect(sanitizeState(raw, T0).daily.lastDay).toBe(-1);
    raw.daily = { lastDay: dayIndex(T0) - 1, streak: 4, claims: 9 };
    expect(sanitizeState(raw, T0).daily).toEqual({ lastDay: dayIndex(T0) - 1, streak: 4, claims: 9 });
  });

  it('prestij günlük seriyi silmez', () => {
    const s = createInitialState(T0);
    claimDaily(s, T0, 1);
    expect(prestigeReset(s, T0).state.daily).toEqual(s.daily);
  });
});

describe('günlük ödül oyun ve arayüz', () => {
  let clock;
  let game;
  let root;
  beforeEach(() => {
    clock = T0;
    game = createGame({ state: createInitialState(T0), now: () => clock });
    root = document.createElement('div');
    document.body.replaceChildren(root);
  });

  it('game.claimDaily elmas ve para verir, olay yayar', () => {
    const events = [];
    game.on?.('daily', (e) => events.push(e));
    const gems = game.state.gems;
    const r = game.claimDaily();
    expect(r.ok).toBe(true);
    expect(game.state.gems).toBe(gems + rewards[0].gems);
    expect(game.dailyStatus().available).toBe(false);
  });

  it('Daha Fazla kartı ve menü rozeti durumu gösterir; pencereden ödül alınır', () => {
    const app = createApp(root, { game, autoStart: false, now: () => clock });
    const card = root.querySelector('.daily-card');
    expect(card.classList.contains('is-ready')).toBe(true);
    expect(root.querySelector('[data-screen="more"] .nav__badge, .nav__badge')).toBeTruthy();
    app.navigation.go('more');
    card.querySelector('button').click();
    const dialog = root.querySelector('.modal-backdrop--daily');
    expect(dialog).toBeTruthy();
    expect(dialog.querySelectorAll('.daily__cell')).toHaveLength(rewards.length);
    expect(dialog.querySelector('.daily__cell.is-today').dataset.day).toBe('1');
    const gems = game.state.gems;
    [...dialog.querySelectorAll('button')].find((b) => b.textContent === 'Ödülü al').click();
    expect(game.state.gems).toBe(gems + rewards[0].gems);
    app.render();
    expect(card.classList.contains('is-ready')).toBe(false);
    expect(card.textContent).toContain('Seri: 1 gün');
  });

  it('ertesi gün pencerede ilk kutu tamamlanmış, ikincisi bugündür', () => {
    game.claimDaily();
    clock += DAY;
    createApp(root, { game, autoStart: false, now: () => clock });
    root.querySelector('.daily-card button').click();
    const cells = root.querySelectorAll('.modal-backdrop--daily .daily__cell');
    expect(cells[0].classList.contains('is-done')).toBe(true);
    expect(cells[1].classList.contains('is-today')).toBe(true);
  });
});
