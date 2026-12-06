import { describe, it, expect } from 'vitest';
import { createGame } from '../src/core/game.js';
import { createInitialState } from '../src/core/state.js';
import { CONFIG } from '../src/data/config.js';
import { koyPests } from '../src/data/pests/koy.js';
import { pickPestType, nextSpawnDelay, pestReward, pestIncomeMultiplier } from '../src/economy/pests.js';
import { incidentCandidates, requiredTaps, nextIncidentDelayMs } from '../src/economy/incidents.js';
import { incomePerSecond } from '../src/economy/income.js';
import { sanitizeState } from '../src/systems/save.js';

const seq = (...values) => {
  let i = 0;
  return () => values[i++ % values.length];
};
const type = (id) => koyPests.find((p) => p.id === id);

function setup({ units = {}, rng = () => 0.5, t = 1_000_000 } = {}) {
  const state = createInitialState(t);
  Object.assign(state.units, units);
  const clock = { t };
  const game = createGame({ state, rng, now: () => clock.t });
  return { game, state, clock };
}

describe('haşere hesapları', () => {
  it('tür seçimi ağırlıklara uyar', () => {
    const total = koyPests.reduce((s, p) => s + p.weight, 0);
    expect(pickPestType(koyPests, () => 0).id).toBe('bocek');
    expect(pickPestType(koyPests, () => 0.999).id).toBe('altin-bocek');
    expect(pickPestType(koyPests, () => (50 + 1) / total).id).toBe('fare');
  });

  it('bekleme süresi ayar aralığında', () => {
    const [min, max] = CONFIG.pests.spawnDelaySeconds;
    expect(nextSpawnDelay(CONFIG, () => 0)).toBe(min);
    expect(nextSpawnDelay(CONFIG, () => 0.999999)).toBeCloseTo(max, 3);
  });

  it('ödül = gelir saniyesi × gelir + tıklama × tıklama değeri', () => {
    expect(pestReward(type('fare'), { incomePerSecond: 10, clickValue: 2 })).toMatchObject({ money: 45 * 10 + 20 * 2, gems: 0 });
    // altın böceğin elması olasılıklı
    const gold = type('altin-bocek');
    expect(pestReward(gold, { clickValue: 1, rng: () => 0.1 }).gems).toBe(1);
    expect(pestReward(gold, { clickValue: 1, rng: () => 0.9 }).gems).toBe(0);
    expect(pestReward(gold, { clickValue: 1 }).gemChance).toBe(gold.reward.gemChance);
  });

  it('ayarlar: altın çarpanı, en az altın, elmas olasılığı', () => {
    const tuning = { gold: 2, gemChance: 1.5, frequency: 1, minGold: 5 };
    expect(pestReward(type('fare'), { incomePerSecond: 10, clickValue: 2, tuning }).money).toBe(2 * (45 * 10 + 20 * 2));
    expect(pestReward(type('bocek'), { tuning }).money).toBe(5); // gelir yokken bile altın
    expect(pestReward(type('altin-bocek'), { tuning }).gemChance).toBeCloseTo(0.75);
    expect(pestReward(type('altin-bocek'), { tuning: { ...tuning, gemChance: 5 } }).gemChance).toBe(1);
    expect(pestReward(type('bocek'), { tuning: { ...tuning, gold: 0 } }).money).toBe(0);
  });

  it('gelir kaybı grup başına uygulanır ve sınırlıdır', () => {
    const p = (group) => ({ group });
    expect(pestIncomeMultiplier([], CONFIG)).toBe(1);
    expect(pestIncomeMultiplier([p(1), p(1), p(1)], CONFIG)).toBeCloseTo(1 - CONFIG.pests.incomePenaltyPerGroup);
    const many = Array.from({ length: 50 }, (_, i) => p(i));
    expect(pestIncomeMultiplier(many, CONFIG)).toBeCloseTo(1 - CONFIG.pests.maxIncomePenalty);
  });
});

describe('haşereler (oyun)', () => {
  it('ilk haşere firstSpawnSeconds sonra çıkar', () => {
    const { game } = setup({ rng: () => 0 });
    for (let i = 0; i < CONFIG.pests.firstSpawnSeconds * 2 - 1; i++) game.updatePests(0.5);
    expect(game.pests).toHaveLength(0);
    game.updatePests(0.5);
    expect(game.pests).toHaveLength(1);
    expect(game.pests[0].type).toBe('bocek');
  });

  it('sahne görünmüyorsa yeni haşere çıkmaz, var olanlar kaçar', () => {
    const { game } = setup();
    game.spawnPest('bocek');
    for (let i = 0; i < 200; i++) game.updatePests(0.5, { active: false });
    expect(game.pests).toHaveLength(0);
  });

  it('uzun ara tek adımda sınırlanır', () => {
    const { game } = setup();
    game.spawnPest('bocek');
    game.updatePests(3600);
    expect(game.pests[0].age).toBe(CONFIG.pests.maxStepSeconds);
  });

  it('en fazla maxGroups grup aynı anda olur', () => {
    const { game } = setup({ rng: () => 0 });
    for (let i = 0; i < 400; i++) game.updatePests(0.5);
    const groups = new Set(game.pests.map((p) => p.group));
    expect(groups.size).toBeLessThanOrEqual(CONFIG.pests.maxGroups);
  });

  it('fare 3 dokunuşta temizlenir ve ödül verir', () => {
    const { game, state } = setup({ units: { irgat: 10 } });
    const [fare] = game.spawnPest('fare');
    expect(game.hitPest(fare.id)).toMatchObject({ ok: true, killed: false, hp: 2 });
    game.hitPest(fare.id);
    const before = state.money;
    const r = game.hitPest(fare.id);
    expect(r.killed).toBe(true);
    const expected = (45 * game.baseIncomePerSecond() + 20 * game.clickValue()) * CONFIG.pests.goldMultiplier;
    expect(r.money).toBeCloseTo(expected);
    expect(state.money - before).toBeCloseTo(expected);
    expect(state.stats.pestsCleared).toBe(1);
    expect(game.pests).toHaveLength(0);
    expect(game.hitPest(fare.id)).toMatchObject({ ok: false, reason: 'gone' });
  });

  it('altın böcek olasılıkla elmas verir', () => {
    const { game, state } = setup({ rng: () => 0.1 }); // 0.1 < gemChance
    const [b] = game.spawnPest('altin-bocek');
    game.hitPest(b.id);
    expect(state.gems).toBe(1);
    expect(state.stats.gemsEarned).toBe(1);
  });

  it('sürü tamamen temizlenince olasılıklı elmas verir', () => {
    const { game, state } = setup({ rng: seq(0.1) }); // 0.1 < gemChance
    const swarm = game.spawnPest('cekirge');
    expect(swarm).toHaveLength(type('cekirge').swarm);
    swarm.slice(0, -1).forEach((p) => game.hitPest(p.id));
    expect(state.gems).toBe(0);
    const last = game.hitPest(swarm.at(-1).id);
    expect(last.swarmCleared).toBe(true);
    expect(state.gems).toBe(1);
  });

  it('haşereler otomatik geliri düşürür, temizlenince geri gelir', () => {
    const { game } = setup({ units: { irgat: 10 } });
    const full = game.incomePerSecond();
    const [b] = game.spawnPest('bocek');
    expect(game.incomePerSecond()).toBeCloseTo(full * (1 - CONFIG.pests.incomePenaltyPerGroup));
    const before = game.state.money;
    game.tick(1.5); // ırgatın bir üretim döngüsü
    expect(game.state.money - before).toBeCloseTo(1.5 * full * (1 - CONFIG.pests.incomePenaltyPerGroup));
    game.hitPest(b.id);
    expect(game.incomePerSecond()).toBeCloseTo(full);
  });

  it('haşereler kaydedilmez', () => {
    const { game } = setup();
    game.spawnPest('bocek');
    expect(JSON.stringify(game.state)).not.toContain('bocek');
  });
});

describe('olaylar', () => {
  it('yalnızca sahip olunan ve gelir üreten birimler aday olur', () => {
    const s = createInitialState();
    expect(incidentCandidates(s)).toEqual([]);
    s.units.irgat = 1;
    s.units.aga = 3; // geliri yok
    expect(incidentCandidates(s).map((u) => u.id)).toEqual(['irgat']);
  });

  it('dokunuş sayısı ve aralık ayar sınırlarında', () => {
    const [min, max] = CONFIG.incidents.taps;
    expect(requiredTaps(CONFIG, () => 0)).toBe(min);
    expect(requiredTaps(CONFIG, () => 0.99999)).toBe(max);
    const [hMin, hMax] = CONFIG.incidents.intervalHours;
    expect(nextIncidentDelayMs(CONFIG, () => 0)).toBe(hMin * 3_600_000);
    expect(nextIncidentDelayMs(CONFIG, () => 0.99999)).toBeCloseTo(hMax * 3_600_000, -3);
  });

  it('ilk olay planlanır ve zamanı gelince başlar', () => {
    const { game, state, clock } = setup({ units: { irgat: 5 } });
    expect(game.updateIncidents()).toBeNull();
    expect(state.incidents.nextAt).toBe(clock.t + CONFIG.incidents.firstDelayMinutes * 60_000);
    clock.t = state.incidents.nextAt - 1;
    expect(game.updateIncidents()).toBeNull();
    clock.t += 1;
    const inc = game.updateIncidents();
    expect(inc.unitId).toBe('irgat');
    expect(inc.required).toBeGreaterThanOrEqual(CONFIG.incidents.taps[0]);
  });

  it('uygun birim yoksa daha sonra tekrar dener', () => {
    const { game, state, clock } = setup();
    state.incidents.nextAt = clock.t;
    expect(game.updateIncidents()).toBeNull();
    expect(state.incidents.nextAt).toBe(clock.t + CONFIG.incidents.retrySeconds * 1000);
  });

  it('olaydaki birim üretmez (çevrimiçi ve çevrimdışı taban gelir)', () => {
    const { game, state } = setup({ units: { irgat: 10, ciftci: 5 } });
    const full = game.baseIncomePerSecond();
    game.startIncident('irgat');
    const stopped = game.baseIncomePerSecond();
    expect(stopped).toBeLessThan(full);
    const s2 = structuredClone(state);
    s2.units.irgat = 0;
    s2.incidents.active = null;
    expect(stopped).toBeCloseTo(incomePerSecond(s2));
  });

  it('gereken dokunuşla çözülür, sıradaki olay planlanır', () => {
    const { game, state, clock } = setup({ units: { irgat: 10 }, rng: () => 0 });
    const full = game.baseIncomePerSecond();
    game.startIncident('irgat');
    const need = state.incidents.active.required;
    for (let i = 1; i < need; i++) expect(game.tapIncident()).toMatchObject({ resolved: false, taps: i });
    expect(game.tapIncident()).toMatchObject({ resolved: true, unitId: 'irgat' });
    expect(state.incidents.active).toBeNull();
    expect(state.incidents.nextAt).toBe(clock.t + CONFIG.incidents.intervalHours[0] * 3_600_000);
    expect(state.stats.incidentsResolved).toBe(1);
    expect(game.baseIncomePerSecond()).toBeCloseTo(full);
    expect(game.tapIncident()).toMatchObject({ ok: false });
  });

  it('aktif olay varken yeni olay başlamaz', () => {
    const { game, state, clock } = setup({ units: { irgat: 10, ciftci: 2 } });
    game.startIncident('ciftci');
    state.incidents.nextAt = clock.t - 1;
    expect(game.updateIncidents()).toBeNull();
    expect(state.incidents.active.unitId).toBe('ciftci');
  });

  it('kayıt temizliği olayı korur, bozuk değerleri düzeltir', () => {
    const t = 5_000_000;
    const raw = createInitialState(t);
    raw.incidents = { active: { unitId: 'at', taps: 99, required: 999, startedAt: -5 }, nextAt: t + 1e12 };
    const s = sanitizeState(raw, t);
    const [, maxTaps] = CONFIG.incidents.taps;
    expect(s.incidents.active).toEqual({ unitId: 'at', taps: maxTaps - 1, required: maxTaps, startedAt: t });
    expect(s.incidents.nextAt).toBe(t + CONFIG.incidents.intervalHours[1] * 3_600_000);
    raw.incidents.active.unitId = 'aga'; // olay tanımı yok
    expect(sanitizeState(raw, t).incidents.active).toBeNull();
  });

  it('kayıt temizliği elması korur', () => {
    const raw = createInitialState(1);
    raw.gems = 7.9;
    expect(sanitizeState(raw, 1).gems).toBe(7);
    raw.gems = -3;
    expect(sanitizeState(raw, 1).gems).toBe(0);
  });
});
