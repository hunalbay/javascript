import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { createApp } from '../src/ui/app.js';
import { getStage, STAGES } from '../src/data/stages/index.js';
import { ROADMAP } from '../src/data/stages/roadmap.js';
import { QUESTS } from '../src/data/quests/index.js';
import { UPGRADES } from '../src/data/upgrades/index.js';
import { pestsForStage } from '../src/data/pests/index.js';
import { pestArt } from '../src/assets/pests/index.js';
import { incidentArt } from '../src/assets/incidents/index.js';
import { icons } from '../src/assets/icons/index.js';
import { dunyaScene } from '../src/assets/scenes/dunya.js';
import { sceneFor } from '../src/assets/scenes/index.js';
import { incomePerSecond } from '../src/economy/income.js';
import { isUnlocked } from '../src/economy/unlocks.js';
import { stageStatuses } from '../src/economy/stages.js';
import { formatNumber } from '../src/economy/numbers.js';
import { sanitizeState } from '../src/systems/save.js';
import { simulate } from '../tools/balance.js';
import { CONFIG as CFG_S } from '../src/data/config.js';
import { getStage as STAGE_S } from '../src/data/stages/index.js';
const S = CFG_S.incomeScale * STAGE_S('dunya').economy.incomeMultiplier; // gelir ölçeği × aşama çarpanı

const dunya = getStage('dunya');
const T = dunya.unlock.of.find((c) => c.type === 'totalEarned').value;
const DAY = 86_400_000;

const openState = () => {
  const s = createInitialState(0);
  s.totalEarned = T;
  Object.assign(s.units, { aga: 1, kaymakam: 1, vali: 1, ajans: 1, holding: 1 });
  return s;
};

describe('Dünya verisi', () => {
  it('son aşamadır: yol haritası boş, 6 aşamanın hepsi oynanabilir', () => {
    expect(STAGES.at(-1).id).toBe('dunya');
    expect(ROADMAP).toEqual([]);
  });

  it('6 birim; Küresel Patron üretmez ama bütün Dünya\'yı güçlendirir', () => {
    expect(dunya.units.map((u) => u.id)).toEqual(['diplomat', 'uydu', 'kargo', 'uzay', 'yapayzeka', 'patron']);
    expect(dunya.units.at(-1)).toMatchObject({ baseIncome: 0, effects: [{ type: 'stageBoost', base: 1, perLevel: 0.25 }] });
  });

  it('fiyatlar ve eşikler sırayla artar; ilk birim Ülke\'nin en iyi üreticisinden çok kazandırır', () => {
    const producers = dunya.units.filter((u) => u.baseIncome > 0);
    for (let i = 1; i < producers.length; i++) expect(producers[i].baseCost).toBeGreaterThan(producers[i - 1].baseCost);
    const thresholds = dunya.units.slice(1).map((u) => u.unlock.value);
    expect([...thresholds].sort((a, b) => a - b)).toEqual(thresholds);
    expect(thresholds[0]).toBeGreaterThan(T);
    expect(dunya.units[0].baseIncome).toBeGreaterThan(getStage('ulke').units.find((u) => u.id === 'teknopark').baseIncome);
  });

  it('her birimin portresi, her üreticinin olayı ve çizimi var; haşerelerin çizimi var', () => {
    for (const u of dunya.units) expect(icons[u.icon], u.id).toMatch(/^<svg/);
    for (const u of dunya.units.filter((x) => x.baseIncome > 0)) expect(incidentArt[u.incident.effect], u.id).toMatch(/^<svg/);
    const ids = pestsForStage('dunya').map((p) => p.id);
    expect(ids).toEqual(['dron', 'meteor', 'virus', 'altin-bocek']);
    for (const id of ids) expect(pestArt[id], id).toMatch(/^<svg/);
  });

  it('15 yükseltme; Dünya görevleri Ülke görevlerinden sonra gelir ve zinciri bitirir', () => {
    const ids = new Set(dunya.units.map((u) => u.id));
    const ups = UPGRADES.filter((u) => ids.has(u.effect.target) || u.effect.stage === 'dunya' || ids.has(u.unlock.unit));
    expect(ups).toHaveLength(15);
    const lastU = QUESTS.findLastIndex((q) => q.id.startsWith('u-'));
    const quests = QUESTS.filter((q) => q.id.startsWith('d-'));
    expect(QUESTS.slice(lastU + 1)).toEqual(quests);
    expect(quests.length).toBeGreaterThanOrEqual(12);
    expect(quests.at(-1).goal).toEqual({ type: 'unitLevel', unit: 'patron', value: 1 });
    expect(quests.reduce((n, q) => n + (q.reward.gems ?? 0), 0)).toBeGreaterThanOrEqual(40);
  });

  it('büyük sayılar Türkçe kısaltmayla yazılır (Dünya ölçeği)', () => {
    expect(formatNumber(1e36)).toBe('1 Ud');
    expect(formatNumber(3.6e38)).toBe('360 Ud');
  });
});

describe('Dünya kuralları', () => {
  it('Holding Başkanı olmadan Dünya açılmaz ve Dünya birimi alınamaz', () => {
    const s = openState();
    s.units.holding = 0;
    s.money = 1e45;
    expect(stageStatuses(s)[5].unlocked).toBe(false);
    expect(isUnlocked(s, dunya.units[0])).toBe(false);
    expect(createGame({ state: s }).buy('diplomat', 1).ok).toBe(false);
    s.units.holding = 1;
    expect(createGame({ state: s }).buy('diplomat', 1).ok).toBe(true);
  });

  it('Kargo Uçakları Ülke\'deki Hava Limanını güçlendirir', () => {
    const s = openState();
    s.units.holding = 0; // Holding Ülke'yi güçlendirmesin: yalnızca hava limanı geliri ölçülür
    s.units.havalimani = 10;
    const before = incomePerSecond(s);
    s.units.kargo = 1;
    const k = dunya.units.find((u) => u.id === 'kargo');
    expect(incomePerSecond(s) / (before * (1 + (k.effects[0].base ?? k.effects[0].perLevel)) + k.baseIncome * S)).toBeCloseTo(1, 9);
  });

  it('Küresel Patron yalnızca Dünya birimlerini güçlendirir', () => {
    const s = openState();
    Object.assign(s.units, { diplomat: 1, plaza: 1 });
    const before = incomePerSecond(s);
    s.units.patron = 1;
    expect((incomePerSecond(s) - before) / (dunya.units[0].baseIncome * S * 1)).toBeCloseTo(1, 6);
  });
});

describe('oyunun sonu', () => {
  const finalState = () => {
    const s = openState();
    s.totalEarned = dunya.units.at(-1).unlock.value;
    s.money = 1e40;
    s.settings.buyMode = 1;
    return s;
  };

  it('Küresel Patron ilk kez alınınca oyun bir kez tamamlanır', () => {
    let t = 5000;
    const game = createGame({ state: finalState(), now: () => t });
    expect(game.completed).toBe(false);
    expect(game.buy('patron', 1)).toMatchObject({ ok: true, completed: true });
    expect(game.state.stats.completedAt).toBe(5000);
    t = 9000;
    expect(game.buy('patron', 1)).toMatchObject({ ok: true, completed: false });
    expect(game.state.stats.completedAt).toBe(5000);
    expect(game.completed).toBe(true);
  });

  it('tamamlanma anı kayıttan geri yüklenir', () => {
    const s = finalState();
    s.stats.completedAt = 1234;
    expect(sanitizeState(JSON.parse(JSON.stringify(s))).stats.completedAt).toBe(1234);
  });

  it('arayüz tebrik penceresini yalnızca ilk alımda gösterir', () => {
    document.body.innerHTML = '<div id="app"></div>';
    const root = document.getElementById('app');
    const game = createGame({ state: finalState() });
    const app = createApp(root, { game, autoStart: false });
    game.viewStage('dunya');
    app.render();
    const buy = () => root.querySelector('[data-unit="patron"] .unit__buy').click();
    buy();
    const modal = root.querySelector('.modal-backdrop--finale');
    expect(modal).not.toBeNull();
    expect(modal.querySelector('.modal__title').textContent).toBe('Dünyanın patronu oldun!');
    expect(modal.querySelectorAll('.finale__row')).toHaveLength(3);
    modal.querySelector('.btn').click();
    expect(root.querySelector('.modal-backdrop--finale')).toBeNull();
    buy();
    expect(game.state.units.patron).toBe(2);
    expect(root.querySelector('.modal-backdrop--finale')).toBeNull();
  });
});

describe('Dünya sahnesi', () => {
  it('her Dünya birimi için bir katman var ve kendi sahnesi kullanılır', () => {
    for (const u of dunya.units) expect(dunyaScene).toContain(`data-requires="${u.id}"`);
    expect(sceneFor('dunya', 5)).toBe(dunyaScene);
  });

  it('animasyon sınıfı, transform özniteliği olan grupta kullanılmaz', () => {
    const conflict = /<g[^>]*transform="[^"]*"[^>]*class="scene-|<g[^>]*class="scene-[^"]*"[^>]*transform=/;
    expect(dunyaScene).not.toMatch(conflict);
  });
});

describe('Dünya temposu', () => {
  const r = simulate({ profile: 'sade', untilStage: 'son', days: 45 });

  it('sade oyuncu oyunu Dünya açıldıktan yaklaşık 11 gün sonra (36. gün akşamı) bitirir', () => {
    expect(r.opened.son).not.toBeUndefined();
    const days = (r.opened.son - r.opened.dunya) / DAY;
    expect(days).toBeGreaterThan(10.6);
    expect(days).toBeLessThan(11.8);
    expect(r.activeMinutes / (r.opened.son / DAY)).toBeLessThan(35); // günde ~20 dk
  });

  it('Dünya birimleri günlere yayılır', () => {
    const firsts = dunya.units.map((u) => r.events.find((e) => e.text === `ilk birim: ${u.name}`)?.at);
    expect(firsts.every((t) => t != null)).toBe(true);
    const days = new Set(firsts.map((t) => Math.floor(t / DAY)));
    expect(days.size).toBeGreaterThanOrEqual(6);
  });

  it('hızlı tıklayan oyuncu oyunu 31. günden önce bitiremez', () => {
    const fast = simulate({ profile: 'sade', untilStage: 'son', days: 45, clicksPerSecond: 5 });
    expect(fast.opened.son).toBeGreaterThanOrEqual(31 * DAY);
  }, 60_000);
});
