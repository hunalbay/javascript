import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { getStage } from '../src/data/stages/index.js';
import { QUESTS } from '../src/data/quests/index.js';
import { pestsForStage } from '../src/data/pests/index.js';
import { pestArt } from '../src/assets/pests/index.js';
import { incidentArt } from '../src/assets/incidents/index.js';
import { ilScene } from '../src/assets/scenes/il.js';
import { sceneFor } from '../src/assets/scenes/index.js';
import { incomePerSecond } from '../src/economy/income.js';
import { isUnlocked } from '../src/economy/unlocks.js';
import { stageStatuses } from '../src/economy/stages.js';
import { simulate } from '../tools/balance.js';
import { CONFIG as CFG_S } from '../src/data/config.js';
import { getStage as STAGE_S } from '../src/data/stages/index.js';
const S = CFG_S.incomeScale * STAGE_S('il').economy.incomeMultiplier; // gelir ölçeği × aşama çarpanı

const il = getStage('il');
const IL_T = il.unlock.of.find((c) => c.type === 'totalEarned').value;
const DAY = 86_400_000;

const openState = () => {
  const s = createInitialState(0);
  s.totalEarned = IL_T;
  Object.assign(s.units, { aga: 1, kaymakam: 1 });
  return s;
};

describe('İl verisi', () => {
  it('6 birim; Vali üretmez ama bütün İl\'i güçlendirir', () => {
    expect(il.units.map((u) => u.id)).toEqual(['isci', 'tekstil', 'konserve', 'kamyon', 'santral', 'vali']);
    expect(il.units.at(-1)).toMatchObject({ baseIncome: 0, effects: [{ type: 'stageBoost', base: 1, perLevel: 0.25 }] });
  });

  it('fiyatlar ve eşikler sırayla artar; ilk birim İlçe\'nin en iyi üreticisinden çok kazandırır', () => {
    const producers = il.units.filter((u) => u.baseIncome > 0);
    for (let i = 1; i < producers.length; i++) expect(producers[i].baseCost).toBeGreaterThan(producers[i - 1].baseCost);
    const thresholds = il.units.slice(1).map((u) => u.unlock.value);
    expect([...thresholds].sort((a, b) => a - b)).toEqual(thresholds);
    expect(thresholds[0]).toBeGreaterThan(IL_T);
    expect(il.units[0].baseIncome).toBeGreaterThan(getStage('ilce').units.find((u) => u.id === 'traktor').baseIncome);
  });

  it('her üreticinin olayı ve çizimi var; haşerelerin çizimi var', () => {
    for (const u of il.units.filter((x) => x.baseIncome > 0)) expect(incidentArt[u.incident.effect], u.id).toMatch(/^<svg/);
    const ids = pestsForStage('il').map((p) => p.id);
    expect(ids).toEqual(['sinek', 'yarasa', 'iri-fare', 'altin-bocek']);
    for (const id of ids) expect(pestArt[id], id).toMatch(/^<svg/);
  });

  it('İl görevleri İlçe görevlerinden sonra gelir; elmas ödülü verir', () => {
    const lastIlce = QUESTS.findLastIndex((q) => q.id.startsWith('i-'));
    const ilQuests = QUESTS.filter((q) => q.id.startsWith('il-'));
    expect(QUESTS.slice(lastIlce + 1, lastIlce + 1 + ilQuests.length)).toEqual(ilQuests);
    expect(ilQuests.length).toBeGreaterThanOrEqual(12);
    expect(ilQuests.reduce((n, q) => n + (q.reward.gems ?? 0), 0)).toBeGreaterThanOrEqual(40);
  });
});

describe('İl kuralları', () => {
  it('Kaymakam olmadan İl açılmaz ve İl birimi alınamaz', () => {
    const s = openState();
    s.units.kaymakam = 0;
    s.money = 1e30;
    expect(stageStatuses(s)[2].unlocked).toBe(false);
    expect(isUnlocked(s, il.units[0])).toBe(false);
    expect(createGame({ state: s }).buy('isci', 1).ok).toBe(false);
    s.units.kaymakam = 1;
    expect(createGame({ state: s }).buy('isci', 1).ok).toBe(true);
  });

  it('Elektrik Santrali İlçe\'deki Un Değirmenini güçlendirir', () => {
    const s = openState();
    s.units.kaymakam = 0; // Kaymakam İlçe'yi güçlendirmesin: yalnızca değirmen geliri ölçülür
    s.units.degirmen = 10;
    const before = incomePerSecond(s);
    s.units.santral = 1;
    const santral = il.units.find((u) => u.id === 'santral');
    expect(incomePerSecond(s)).toBeCloseTo(before * (1 + (santral.effects[0].base ?? santral.effects[0].perLevel)) + santral.baseIncome * S, -3);
  });

  it('Vali yalnızca İl birimlerini güçlendirir', () => {
    const s = openState();
    Object.assign(s.units, { isci: 1, cirak: 1 });
    const before = incomePerSecond(s);
    s.units.vali = 1;
    expect((incomePerSecond(s) - before) / (il.units[0].baseIncome * S * 1)).toBeCloseTo(1, 6);
  });
});

describe('İl sahnesi', () => {
  it('her İl birimi için bir katman var ve kendi sahnesi kullanılır', () => {
    for (const u of il.units) expect(ilScene).toContain(`data-requires="${u.id}"`);
    expect(sceneFor('il', 2)).toBe(ilScene);
  });

  it('animasyon sınıfı, transform özniteliği olan grupta kullanılmaz', () => {
    const conflict = /<g[^>]*transform="[^"]*"[^>]*class="scene-|<g[^>]*class="scene-[^"]*"[^>]*transform=/;
    expect(ilScene).not.toMatch(conflict);
  });
});

describe('İl temposu', () => {
  const r = simulate({ profile: 'sade', untilStage: 'bolge', days: 14 });

  it('sade oyuncu Bölge\'yi İl açıldıktan yaklaşık 5 gün sonra (9. gün akşamı) açar', () => {
    expect(r.opened.bolge).not.toBeUndefined();
    const days = (r.opened.bolge - r.opened.il) / DAY;
    expect(days).toBeGreaterThan(4.2);
    expect(days).toBeLessThan(5.4);
    expect(r.activeMinutes / (r.opened.bolge / DAY)).toBeLessThan(35); // günde ~20 dk
  });

  it('İl birimleri günlere yayılır: her gün en az bir yeni İl birimi', () => {
    const firsts = il.units.map((u) => r.events.find((e) => e.text === `ilk birim: ${u.name}`)?.at);
    expect(firsts.every((t) => t != null)).toBe(true);
    const days = new Set(firsts.map((t) => Math.floor(t / DAY)));
    expect(days.size).toBeGreaterThanOrEqual(5);
  });

  it('hızlı tıklayan oyuncu Bölge\'yi 8. günden önce açamaz', () => {
    const fast = simulate({ profile: 'sade', untilStage: 'bolge', days: 14, clicksPerSecond: 5 });
    expect(fast.opened.bolge).toBeGreaterThanOrEqual(7 * DAY);
  });
});
