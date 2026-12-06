import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { createApp } from '../src/ui/app.js';
import { ACHIEVEMENTS, ACHIEVEMENT_GROUPS, findAchievement } from '../src/data/achievements.js';
import { conditionValues, totalStars } from '../src/economy/unlocks.js';
import { conditionText } from '../src/ui/conditionText.js';
import { sanitizeState } from '../src/systems/save.js';
import { prestigeReset } from '../src/economy/prestige.js';
import { icons } from '../src/assets/icons/index.js';
import { CONFIG } from '../src/data/config.js';

const fresh = () => createGame({ state: createInitialState(0), now: () => 0 });

describe('başarım verisi', () => {
  it('kimlikler benzersiz, grup/ikon/ödül/koşul geçerli', () => {
    const ids = new Set();
    for (const a of ACHIEVEMENTS) {
      expect(ids.has(a.id)).toBe(false);
      ids.add(a.id);
      expect(ACHIEVEMENT_GROUPS).toContain(a.group);
      expect(icons[a.icon], a.id).toBeTruthy();
      expect(a.reward.gems).toBeGreaterThan(0);
      expect(() => conditionValues(createInitialState(0), a.goal)).not.toThrow();
      expect(conditionText(a.goal)).not.toMatch(/\{|undefined/);
    }
    for (const g of ACHIEVEMENT_GROUPS) expect(ACHIEVEMENTS.some((a) => a.group === g)).toBe(true);
  });

  it('yeni oyunda hiçbir başarım kazanılmış sayılmaz', () => {
    const game = fresh();
    expect(game.checkAchievements()).toEqual([]);
  });
});

describe('başarım koşulları', () => {
  it('istatistik, yıldız, prestij ve günlük koşulları sayılır', () => {
    const s = createInitialState(0);
    s.stats.pestsCleared = 60;
    s.units.irgat = CONFIG.milestones.levels?.[0] ?? 25;
    s.prestige.resets = 2;
    s.daily.claims = 8;
    expect(conditionValues(s, { type: 'stat', stat: 'pestsCleared', value: 50 }).current).toBe(60);
    expect(totalStars(s)).toBeGreaterThanOrEqual(1);
    expect(conditionValues(s, { type: 'stars', value: 1 }).current).toBe(totalStars(s));
    expect(conditionValues(s, { type: 'prestiges', value: 1 }).current).toBe(2);
    expect(conditionValues(s, { type: 'dailyClaims', value: 7 }).current).toBe(8);
  });

  it('checkAchievements elmas verir, bir kez kazandırır', () => {
    const game = fresh();
    game.state.stats.clicks = 1500;
    const gems = game.state.gems;
    const earned = game.checkAchievements().map((a) => a.id);
    expect(earned).toEqual(['tik-100', 'tik-1k']);
    expect(game.state.gems).toBe(gems + findAchievement('tik-100').reward.gems + findAchievement('tik-1k').reward.gems);
    expect(game.checkAchievements()).toEqual([]);
  });

  it('prestijde silinmez; kayıt temizliği bilinmeyenleri ve tekrarları atar', () => {
    const s = createInitialState(0);
    s.achievements = ['tik-100'];
    expect(prestigeReset(s, 0).state.achievements).toEqual(['tik-100']);
    s.achievements = ['tik-100', 'tik-100', 'uydurma', 7];
    expect(sanitizeState(s, 0).achievements).toEqual(['tik-100']);
  });
});

describe('başarım arayüzü', () => {
  let root;
  beforeEach(() => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
  });

  it('Görevler ekranında gruplu liste ve sayaç; kazanılan satır işaretlenir', () => {
    const game = fresh();
    const app = createApp(root, { game, autoStart: false, now: () => 0 });
    const panel = root.querySelector('.achievements');
    expect(panel.querySelectorAll('.ach-group')).toHaveLength(ACHIEVEMENT_GROUPS.length);
    expect(panel.querySelectorAll('.ach')).toHaveLength(ACHIEVEMENTS.length);
    expect(panel.querySelector('.achievements__count').textContent).toBe(`0 / ${ACHIEVEMENTS.length} başarım`);
    game.state.stats.clicks = 150;
    app.render();
    const row = panel.querySelector('[data-achievement="tik-100"]');
    expect(row.classList.contains('is-done')).toBe(true);
    expect(row.textContent).toContain('Kazanıldı');
    expect(panel.querySelector('[data-achievement="tik-1k"] .ach__progress').textContent).toMatch(/150/);
    expect(panel.querySelector('.achievements__count').textContent).toBe(`1 / ${ACHIEVEMENTS.length} başarım`);
    expect(root.textContent).toContain('Başarım kazanıldı');
  });

  it('açılışta biriken başarımlar tek özet bildirimiyle duyurulur', () => {
    const game = fresh();
    game.state.stats.clicks = 20000;
    createApp(root, { game, autoStart: false, now: () => 0 });
    expect(root.textContent).toContain('4 başarım kazanıldı');
    expect(game.state.achievements).toHaveLength(4);
  });
});
