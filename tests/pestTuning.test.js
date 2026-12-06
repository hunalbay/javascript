import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { createApp } from '../src/ui/app.js';
import { CONFIG } from '../src/data/config.js';
import { pestTuning, TUNING_LIMITS } from '../src/economy/pests.js';
import { sanitizeState } from '../src/systems/save.js';

const T = 1_000_000;
const admin = () => {
  const s = createInitialState(T);
  s.admin.infiniteGems = true;
  return s;
};

describe('haşere ayarları', () => {
  it('varsayılanlar config; yönetici ayarı yalnızca yönetici modunda geçerli', () => {
    const s = createInitialState(T);
    s.admin.tuning = { gold: 3 };
    expect(pestTuning(s, CONFIG).gold).toBe(CONFIG.pests.goldMultiplier); // yönetici değil: yok sayılır
    s.admin.infiniteGems = true;
    expect(pestTuning(s, CONFIG).gold).toBeCloseTo(CONFIG.pests.goldMultiplier * 3);
  });

  it('setPestTuning yönetici ister, sınırlar uygulanır, sıfırlanır', () => {
    const plain = createGame({ state: createInitialState(T), now: () => T });
    expect(plain.setPestTuning('gold', 2).ok).toBe(false);
    const game = createGame({ state: admin(), now: () => T });
    expect(game.setPestTuning('gold', 2)).toEqual({ ok: true, value: 2 });
    expect(game.setPestTuning('gemChance', 99).value).toBe(TUNING_LIMITS.gemChance.max);
    expect(game.setPestTuning('frequency', 0).value).toBe(TUNING_LIMITS.frequency.min);
    expect(game.setPestTuning('uydurma', 1).ok).toBe(false);
    expect(game.setPestTuning('gold', NaN).ok).toBe(false);
    game.resetPestTuning();
    expect(game.state.admin.tuning).toEqual({});
  });

  it('altın ayarı ödülü, elmas ayarı olasılığı değiştirir', () => {
    const s = admin();
    s.units.irgat = 10;
    const game = createGame({ state: s, now: () => T, rng: () => 0.9 });
    const [a] = game.spawnPest('bocek');
    const base = game.hitPest(a.id).money;
    game.setPestTuning('gold', 2);
    const [b] = game.spawnPest('bocek');
    expect(game.hitPest(b.id).money).toBeCloseTo(base * 2);
    // 0.9 rastgele: varsayılan %50 şansla elmas yok, ×2 (%100) ile var
    const [c] = game.spawnPest('altin-bocek');
    expect(game.hitPest(c.id).gems).toBe(0);
    game.setPestTuning('gemChance', 2);
    const [d] = game.spawnPest('altin-bocek');
    expect(game.hitPest(d.id).gems).toBe(1);
  });

  it('sıklık ayarı haşereleri daha sık çıkarır', () => {
    const count = (freq) => {
      const s = admin();
      s.admin.tuning = { frequency: freq };
      const game = createGame({ state: s, now: () => T, rng: () => 0.5 });
      let spawned = 0;
      game.on?.('pestSpawn', () => spawned++);
      for (let i = 0; i < 600; i++) {
        game.updatePests(0.5);
        for (const p of game.pests) while (game.hitPest(p.id).ok && game.pests.some((x) => x.id === p.id));
      }
      return game.state.stats.pestsCleared;
    };
    expect(count(2)).toBeGreaterThan(count(1) * 1.6);
  });

  it('kayıt temizliği bilinmeyenleri atar, sınırlar', () => {
    const s = admin();
    s.admin.tuning = { gold: 100, gemChance: 'çok', frequency: 2, hack: 5 };
    expect(sanitizeState(s, T).admin.tuning).toEqual({ gold: TUNING_LIMITS.gold.max, frequency: 2 });
  });
});

describe('yönetici ayar paneli', () => {
  let root;
  beforeEach(() => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
  });

  it('yalnızca yönetici modunda görünür; kaydırıcı ayarı değiştirir', () => {
    const game = createGame({ state: createInitialState(T), now: () => T });
    const app = createApp(root, { game, autoStart: false, now: () => T });
    const panel = root.querySelector('.tuning');
    expect(panel.hidden).toBe(true);
    game.state.admin.infiniteGems = true;
    app.render();
    expect(panel.hidden).toBe(false);
    const range = panel.querySelector('[data-tuning="gold"]');
    range.value = '2.5';
    range.dispatchEvent(new Event('input'));
    expect(game.state.admin.tuning.gold).toBe(2.5);
    expect(panel.textContent).toContain('×2,5');
    expect(panel.textContent).toContain('Altın Böcek elması %50');
    panel.querySelector('.card__row button').click();
    expect(game.state.admin.tuning).toEqual({});
  });
});
