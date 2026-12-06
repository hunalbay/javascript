import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { getStage } from '../src/data/stages/index.js';
import { QUESTS } from '../src/data/quests/index.js';
import { pestsForStage } from '../src/data/pests/index.js';
import { pestArt } from '../src/assets/pests/index.js';
import { incidentArt } from '../src/assets/incidents/index.js';
import { bolgeScene } from '../src/assets/scenes/bolge.js';
import { sceneFor } from '../src/assets/scenes/index.js';
import { incomePerSecond } from '../src/economy/income.js';
import { isUnlocked } from '../src/economy/unlocks.js';
import { stageStatuses } from '../src/economy/stages.js';
import { simulate } from '../tools/balance.js';
import { CONFIG as CFG_S } from '../src/data/config.js';
import { getStage as STAGE_S } from '../src/data/stages/index.js';
const S = CFG_S.incomeScale * STAGE_S('bolge').economy.incomeMultiplier; // gelir ölçeği × aşama çarpanı

const bolge = getStage('bolge');
const T = bolge.unlock.of.find((c) => c.type === 'totalEarned').value;
const DAY = 86_400_000;

const openState = () => {
  const s = createInitialState(0);
  s.totalEarned = T;
  Object.assign(s.units, { aga: 1, kaymakam: 1, vali: 1 });
  return s;
};

describe('Bölge verisi', () => {
  it('6 birim; Kalkınma Ajansı üretmez ama bütün Bölge\'yi güçlendirir', () => {
    expect(bolge.units.map((u) => u.id)).toEqual(['muhendis', 'celik', 'otomobil', 'tren', 'konteyner', 'ajans']);
    expect(bolge.units.at(-1)).toMatchObject({ baseIncome: 0, effects: [{ type: 'stageBoost', base: 1, perLevel: 0.25 }] });
  });

  it('fiyatlar ve eşikler sırayla artar; ilk birim İl\'in en iyi üreticisinden çok kazandırır', () => {
    const producers = bolge.units.filter((u) => u.baseIncome > 0);
    for (let i = 1; i < producers.length; i++) expect(producers[i].baseCost).toBeGreaterThan(producers[i - 1].baseCost);
    const thresholds = bolge.units.slice(1).map((u) => u.unlock.value);
    expect([...thresholds].sort((a, b) => a - b)).toEqual(thresholds);
    expect(thresholds[0]).toBeGreaterThan(T);
    expect(bolge.units[0].baseIncome).toBeGreaterThan(getStage('il').units.find((u) => u.id === 'santral').baseIncome);
  });

  it('her üreticinin olayı ve çizimi var; haşerelerin çizimi var', () => {
    for (const u of bolge.units.filter((x) => x.baseIncome > 0)) expect(incidentArt[u.incident.effect], u.id).toMatch(/^<svg/);
    const ids = pestsForStage('bolge').map((p) => p.id);
    expect(ids).toEqual(['sivrisinek', 'marti', 'pas-bocegi', 'altin-bocek']);
    for (const id of ids) expect(pestArt[id], id).toMatch(/^<svg/);
  });

  it('Bölge görevleri İl görevlerinden sonra gelir; elmas ödülü verir', () => {
    const lastIl = QUESTS.findLastIndex((q) => q.id.startsWith('il-'));
    const quests = QUESTS.filter((q) => q.id.startsWith('b-'));
    expect(QUESTS.slice(lastIl + 1, lastIl + 1 + quests.length)).toEqual(quests);
    expect(quests.length).toBeGreaterThanOrEqual(12);
    expect(quests.reduce((n, q) => n + (q.reward.gems ?? 0), 0)).toBeGreaterThanOrEqual(40);
  });
});

describe('Bölge kuralları', () => {
  it('Vali olmadan Bölge açılmaz ve Bölge birimi alınamaz', () => {
    const s = openState();
    s.units.vali = 0;
    s.money = 1e35;
    expect(stageStatuses(s)[3].unlocked).toBe(false);
    expect(isUnlocked(s, bolge.units[0])).toBe(false);
    expect(createGame({ state: s }).buy('muhendis', 1).ok).toBe(false);
    s.units.vali = 1;
    expect(createGame({ state: s }).buy('muhendis', 1).ok).toBe(true);
  });

  it('Konteyner Limanı İl\'deki Kamyonları güçlendirir', () => {
    const s = openState();
    s.units.vali = 0; // Vali İl'i güçlendirmesin: yalnızca kamyon geliri ölçülür
    s.units.kamyon = 10;
    const before = incomePerSecond(s);
    s.units.konteyner = 1;
    const k = bolge.units.find((u) => u.id === 'konteyner');
    expect(incomePerSecond(s) / (before * (1 + (k.effects[0].base ?? k.effects[0].perLevel)) + k.baseIncome * S)).toBeCloseTo(1, 9);
  });

  it('Kalkınma Ajansı yalnızca Bölge birimlerini güçlendirir', () => {
    const s = openState();
    Object.assign(s.units, { muhendis: 1, isci: 1 });
    const before = incomePerSecond(s);
    s.units.ajans = 1;
    expect((incomePerSecond(s) - before) / (bolge.units[0].baseIncome * S * 1)).toBeCloseTo(1, 6);
  });
});

describe('Bölge sahnesi', () => {
  it('her Bölge birimi için bir katman var ve kendi sahnesi kullanılır', () => {
    for (const u of bolge.units) expect(bolgeScene).toContain(`data-requires="${u.id}"`);
    expect(sceneFor('bolge', 3)).toBe(bolgeScene);
  });

  it('animasyon sınıfı, transform özniteliği olan grupta kullanılmaz', () => {
    const conflict = /<g[^>]*transform="[^"]*"[^>]*class="scene-|<g[^>]*class="scene-[^"]*"[^>]*transform=/;
    expect(bolgeScene).not.toMatch(conflict);
  });
});

describe('Bölge temposu', () => {
  const r = simulate({ profile: 'sade', untilStage: 'ulke', days: 20 });

  it('sade oyuncu Ülke\'yi Bölge açıldıktan yaklaşık 4,5 gün sonra (11. gün sabahı) açar', () => {
    expect(r.opened.ulke).not.toBeUndefined();
    const days = (r.opened.ulke - r.opened.bolge) / DAY;
    expect(days).toBeGreaterThan(4.1);
    expect(days).toBeLessThan(4.9);
    expect(r.activeMinutes / (r.opened.ulke / DAY)).toBeLessThan(35); // günde ~20 dk
  });

  it('Bölge birimleri günlere yayılır', () => {
    const firsts = bolge.units.map((u) => r.events.find((e) => e.text === `ilk birim: ${u.name}`)?.at);
    expect(firsts.every((t) => t != null)).toBe(true);
    const days = new Set(firsts.map((t) => Math.floor(t / DAY)));
    expect(days.size).toBeGreaterThanOrEqual(5);
  });

  it('hızlı tıklayan oyuncu Ülke\'yi 10. günden önce açamaz', () => {
    const fast = simulate({ profile: 'sade', untilStage: 'ulke', days: 20, clicksPerSecond: 5 });
    expect(fast.opened.ulke).toBeGreaterThanOrEqual(9 * DAY);
  });
});
