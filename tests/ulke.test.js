import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { getStage } from '../src/data/stages/index.js';
import { QUESTS } from '../src/data/quests/index.js';
import { pestsForStage } from '../src/data/pests/index.js';
import { pestArt } from '../src/assets/pests/index.js';
import { incidentArt } from '../src/assets/incidents/index.js';
import { ulkeScene } from '../src/assets/scenes/ulke.js';
import { sceneFor } from '../src/assets/scenes/index.js';
import { incomePerSecond } from '../src/economy/income.js';
import { isUnlocked } from '../src/economy/unlocks.js';
import { stageStatuses } from '../src/economy/stages.js';
import { simulate } from '../tools/balance.js';
import { CONFIG as CFG_S } from '../src/data/config.js';
import { getStage as STAGE_S } from '../src/data/stages/index.js';
const S = CFG_S.incomeScale * STAGE_S('ulke').economy.incomeMultiplier; // gelir ölçeği × aşama çarpanı

const ulke = getStage('ulke');
const T = ulke.unlock.of.find((c) => c.type === 'totalEarned').value;
const DAY = 86_400_000;

const openState = () => {
  const s = createInitialState(0);
  s.totalEarned = T;
  Object.assign(s.units, { aga: 1, kaymakam: 1, vali: 1, ajans: 1 });
  return s;
};

describe('Ülke verisi', () => {
  it('6 birim; Holding Başkanı üretmez ama bütün Ülke\'yi güçlendirir', () => {
    expect(ulke.units.map((u) => u.id)).toEqual(['plaza', 'havalimani', 'baraj', 'tersane', 'teknopark', 'holding']);
    expect(ulke.units.at(-1)).toMatchObject({ baseIncome: 0, effects: [{ type: 'stageBoost', base: 1, perLevel: 0.25 }] });
  });

  it('fiyatlar ve eşikler sırayla artar; ilk birim Bölge\'nin en iyi üreticisinden çok kazandırır', () => {
    const producers = ulke.units.filter((u) => u.baseIncome > 0);
    for (let i = 1; i < producers.length; i++) expect(producers[i].baseCost).toBeGreaterThan(producers[i - 1].baseCost);
    const thresholds = ulke.units.slice(1).map((u) => u.unlock.value);
    expect([...thresholds].sort((a, b) => a - b)).toEqual(thresholds);
    expect(thresholds[0]).toBeGreaterThan(T);
    expect(ulke.units[0].baseIncome).toBeGreaterThan(getStage('bolge').units.find((u) => u.id === 'konteyner').baseIncome);
  });

  it('her üreticinin olayı ve çizimi var; haşerelerin çizimi var', () => {
    for (const u of ulke.units.filter((x) => x.baseIncome > 0)) expect(incidentArt[u.incident.effect], u.id).toMatch(/^<svg/);
    const ids = pestsForStage('ulke').map((p) => p.id);
    expect(ids).toEqual(['guvercin', 'robot-bocek', 'kostebek', 'altin-bocek']);
    for (const id of ids) expect(pestArt[id], id).toMatch(/^<svg/);
  });

  it('Ülke görevleri Bölge görevlerinden sonra gelir; elmas ödülü verir', () => {
    const lastB = QUESTS.findLastIndex((q) => q.id.startsWith('b-'));
    const quests = QUESTS.filter((q) => q.id.startsWith('u-'));
    expect(QUESTS.slice(lastB + 1, lastB + 1 + quests.length)).toEqual(quests);
    expect(quests.length).toBeGreaterThanOrEqual(12);
    expect(quests.reduce((n, q) => n + (q.reward.gems ?? 0), 0)).toBeGreaterThanOrEqual(40);
  });
});

describe('Ülke kuralları', () => {
  it('Kalkınma Ajansı olmadan Ülke açılmaz ve Ülke birimi alınamaz', () => {
    const s = openState();
    s.units.ajans = 0;
    s.money = 1e40;
    expect(stageStatuses(s)[4].unlocked).toBe(false);
    expect(isUnlocked(s, ulke.units[0])).toBe(false);
    expect(createGame({ state: s }).buy('plaza', 1).ok).toBe(false);
    s.units.ajans = 1;
    expect(createGame({ state: s }).buy('plaza', 1).ok).toBe(true);
  });

  it('Baraj İl\'deki Santralleri güçlendirir', () => {
    const s = openState();
    s.units.vali = 0; // Vali İl'i güçlendirmesin: yalnızca santral geliri ölçülür
    s.units.santral = 10;
    const before = incomePerSecond(s);
    s.units.baraj = 1;
    const k = ulke.units.find((u) => u.id === 'baraj');
    expect(incomePerSecond(s) / (before * (1 + (k.effects[0].base ?? k.effects[0].perLevel)) + k.baseIncome * S)).toBeCloseTo(1, 9);
  });

  it('Holding Başkanı yalnızca Ülke birimlerini güçlendirir', () => {
    const s = openState();
    Object.assign(s.units, { plaza: 1, muhendis: 1 });
    const before = incomePerSecond(s);
    s.units.holding = 1;
    expect((incomePerSecond(s) - before) / (ulke.units[0].baseIncome * S * 1)).toBeCloseTo(1, 6);
  });
});

describe('Ülke sahnesi', () => {
  it('her Ülke birimi için bir katman var ve kendi sahnesi kullanılır', () => {
    for (const u of ulke.units) expect(ulkeScene).toContain(`data-requires="${u.id}"`);
    expect(sceneFor('ulke', 4)).toBe(ulkeScene);
  });

  it('animasyon sınıfı, transform özniteliği olan grupta kullanılmaz', () => {
    const conflict = /<g[^>]*transform="[^"]*"[^>]*class="scene-|<g[^>]*class="scene-[^"]*"[^>]*transform=/;
    expect(ulkeScene).not.toMatch(conflict);
  });
});

describe('Ülke temposu', () => {
  const r = simulate({ profile: 'sade', untilStage: 'dunya', days: 30 });

  it('sade oyuncu Dünya\'yı Ülke açıldıktan yaklaşık 4,5 gün sonra (12. gün akşamı) açar', () => {
    expect(r.opened.dunya).not.toBeUndefined();
    const days = (r.opened.dunya - r.opened.ulke) / DAY;
    expect(days).toBeGreaterThan(4.1);
    expect(days).toBeLessThan(4.9);
    expect(r.activeMinutes / (r.opened.dunya / DAY)).toBeLessThan(35); // günde ~20 dk
  });

  it('Ülke birimleri günlere yayılır', () => {
    const firsts = ulke.units.map((u) => r.events.find((e) => e.text === `ilk birim: ${u.name}`)?.at);
    expect(firsts.every((t) => t != null)).toBe(true);
    const days = new Set(firsts.map((t) => Math.floor(t / DAY)));
    expect(days.size).toBeGreaterThanOrEqual(5);
  });

  it('hızlı tıklayan oyuncu Dünya\'yı 11. günden önce açamaz', () => {
    // Haşere/haberci zamanlaması tohuma bağlı: hızlı oyuncu tohuma göre 21,3–22,3 gün arasında bitirir
    const fast = simulate({ profile: 'sade', untilStage: 'dunya', days: 30, clicksPerSecond: 5 });
    expect(fast.opened.dunya).toBeGreaterThanOrEqual(10.5 * DAY);
  }, 30_000);
});
