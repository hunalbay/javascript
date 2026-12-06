import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { STAGES, getStage } from '../src/data/stages/index.js';
import { UPGRADES } from '../src/data/upgrades/index.js';
import { QUESTS } from '../src/data/quests/index.js';
import { pestsForStage } from '../src/data/pests/index.js';
import { icons } from '../src/assets/icons/index.js';
import { pestArt } from '../src/assets/pests/index.js';
import { incidentArt } from '../src/assets/incidents/index.js';
import { ilceScene } from '../src/assets/scenes/ilce.js';
import { sceneFor } from '../src/assets/scenes/index.js';
import { incomePerSecond } from '../src/economy/income.js';
import { isUnlocked } from '../src/economy/unlocks.js';
import { simulate } from '../tools/balance.js';
import { CONFIG as CFG_S } from '../src/data/config.js';
import { getStage as STAGE_S } from '../src/data/stages/index.js';
const S = CFG_S.incomeScale * STAGE_S('ilce').economy.incomeMultiplier; // gelir ölçeği × aşama çarpanı

const ilce = getStage('ilce');
const ILCE_T = ilce.unlock.of.find((c) => c.type === 'totalEarned').value;
const DAY = 86_400_000;
const HOUR = 3_600_000;

const openState = () => {
  const s = createInitialState(0);
  s.totalEarned = ILCE_T;
  s.units.aga = 1;
  return s;
};

describe('İlçe verisi', () => {
  it('6 birim; Kaymakam üretmez ama bütün İlçe\'yi güçlendirir', () => {
    expect(ilce.units.map((u) => u.id)).toEqual(['cirak', 'demirci', 'marangoz', 'degirmen', 'traktor', 'kaymakam']);
    const k = ilce.units.at(-1);
    expect(k.baseIncome).toBe(0);
    expect(k.effects).toEqual([{ type: 'stageBoost', base: 1, perLevel: 0.25 }]);
  });

  it('birim fiyatları ve açılma eşikleri sırayla artar; ilk birim Köy\'ün son birimlerinden pahalı', () => {
    const units = ilce.units;
    for (let i = 1; i < units.length; i++) expect(units[i].baseCost).toBeGreaterThan(units[i - 1].baseCost);
    const thresholds = units.slice(1).map((u) => u.unlock.value);
    expect([...thresholds].sort((a, b) => a - b)).toEqual(thresholds);
    expect(thresholds[0]).toBeGreaterThan(ILCE_T);
    expect(units[0].baseCost).toBeGreaterThan(getStage('koy').units.at(-1).baseCost);
  });

  it('her üretici birimin bir olayı, her olayın bir efekt çizimi var', () => {
    for (const u of ilce.units.filter((x) => x.baseIncome > 0)) {
      expect(u.incident, u.id).toBeTruthy();
      expect(incidentArt[u.incident.effect], u.incident.effect).toMatch(/^<svg/);
    }
  });

  it('bütün birimlerin, yükseltmelerin ve görev hedeflerinin geçerli simgesi/birimi var', () => {
    for (const st of STAGES) for (const u of st.units) expect(icons[u.icon], u.id).toMatch(/^<svg/);
    for (const up of UPGRADES) expect(icons[up.icon], up.id).toMatch(/^<svg/);
    const unitIds = new Set(STAGES.flatMap((st) => st.units.map((u) => u.id)));
    for (const q of QUESTS) if (q.goal.unit) expect(unitIds.has(q.goal.unit), q.id).toBe(true);
    for (const up of UPGRADES) if (up.effect.target) expect(unitIds.has(up.effect.target), up.id).toBe(true);
  });

  it('İlçe görevleri Köy görevlerinden sonra gelir ve elmas ödülü verir', () => {
    const firstIlce = QUESTS.findIndex((q) => q.id.startsWith('i-'));
    expect(QUESTS.slice(0, firstIlce).every((q) => q.id.startsWith('k-'))).toBe(true);
    const ilceQuests = QUESTS.filter((q) => q.id.startsWith('i-'));
    expect(ilceQuests.length).toBeGreaterThanOrEqual(12);
    expect(ilceQuests.reduce((n, q) => n + (q.reward.gems ?? 0), 0)).toBeGreaterThanOrEqual(40);
  });

  it('İlçe\'de kendi haşereleri çıkar; hepsinin çizimi var', () => {
    const ids = pestsForStage('ilce').map((p) => p.id);
    expect(ids).toEqual(['hamam-bocegi', 'sican', 'guve', 'altin-bocek']);
    for (const id of ids) expect(pestArt[id], id).toMatch(/^<svg/);
  });
});

describe('İlçe kuralları', () => {
  it('para ve kazanç yetse bile İlçe açılmadan İlçe birimi alınamaz', () => {
    const s = createInitialState(0);
    s.totalEarned = 1e20;
    s.money = 1e20; // Ağa yok → İlçe kilitli
    const g = createGame({ state: s });
    expect(isUnlocked(s, ilce.units[0])).toBe(false);
    expect(g.buy('cirak', 1).ok).toBe(false);
    expect(g.quote('cirak', 1).locked).toBe(true);
    s.units.aga = 1;
    expect(g.buy('cirak', 1).ok).toBe(true);
  });

  it('Çıraklar İlçe açılınca hemen, sonrakiler kendi eşiklerinde açılır', () => {
    const s = openState();
    expect(isUnlocked(s, ilce.units[0])).toBe(true);
    expect(isUnlocked(s, ilce.units[1])).toBe(false);
    s.totalEarned = ilce.units[1].unlock.value;
    expect(isUnlocked(s, ilce.units[1])).toBe(true);
  });

  it('İlçe birimleri toplam gelire eklenir; Köy birimleri üretmeye devam eder', () => {
    const s = openState();
    s.units.irgat = 10;
    const before = incomePerSecond(s);
    s.units.cirak = 1;
    expect(incomePerSecond(s)).toBeCloseTo(before + ilce.units[0].baseIncome * S, 3);
  });

  it('Traktörler Köy\'deki Çiftçileri güçlendirir', () => {
    const s = openState();
    s.units.ciftci = 10;
    const before = incomePerSecond(s);
    s.units.traktor = 1;
    const traktor = ilce.units.find((u) => u.id === 'traktor');
    const ciftciGain = before * traktor.effects[0].perLevel; // yalnızca Çiftçi geliri vardı
    expect(incomePerSecond(s)).toBeCloseTo(before + ciftciGain + traktor.baseIncome * S, 3);
  });

  it('Kaymakam yalnızca İlçe birimlerini güçlendirir', () => {
    const s = openState();
    s.units.cirak = 1;
    s.units.irgat = 1;
    const before = incomePerSecond(s);
    s.units.kaymakam = 1;
    expect(incomePerSecond(s) - before).toBeCloseTo(ilce.units[0].baseIncome * S * 1, 3);
  });

  it('İlçe görüntülenirken İlçe haşereleri çıkar', () => {
    const g = createGame({ state: openState(), rng: () => 0 });
    g.viewStage('ilce');
    const spawned = g.spawnPest('sican');
    expect(spawned.length).toBe(1);
    expect(g.pests[0].type).toBe('sican');
  });
});

describe('İlçe sahnesi', () => {
  it('her İlçe birimi için bir katman var ve kendi sahnesi kullanılır', () => {
    for (const u of ilce.units) expect(ilceScene).toContain(`data-requires="${u.id}"`);
    expect(sceneFor('ilce', 1)).toBe(ilceScene);
  });

  it('animasyon sınıfı, transform özniteliği olan grupta kullanılmaz', () => {
    const conflict = /<g[^>]*transform="[^"]*"[^>]*class="scene-|<g[^>]*class="scene-[^"]*"[^>]*transform=/;
    expect(ilceScene).not.toMatch(conflict);
  });
});

describe('İlçe temposu', () => {
  it('sade oyuncu İl\'i İlçe açıldıktan yaklaşık 3 gün sonra (4. gün akşamı) açar', () => {
    const r = simulate({ profile: 'sade', untilStage: 'il', days: 8 });
    expect(r.opened.il).not.toBeUndefined();
    const days = (r.opened.il - r.opened.ilce) / DAY;
    expect(days).toBeGreaterThan(2.6);
    expect(days).toBeLessThan(3.4);
    expect(r.opened.il).toBeGreaterThanOrEqual(3 * DAY + 13 * HOUR + 10 * 60_000);
    // günde ~20 dk aktif oyun
    expect(r.activeMinutes / ((r.opened.il) / DAY)).toBeLessThan(35);
  });

  it('hızlı tıklayan oyuncu da İl\'i 4. günden önce açamaz', () => {
    const r = simulate({ profile: 'sade', untilStage: 'il', days: 8, clicksPerSecond: 5 });
    expect(r.opened.il).toBeGreaterThanOrEqual(3 * DAY);
  });

  it('İlçe birimlerinin hepsi İl açılmadan önce alınır', () => {
    const r = simulate({ profile: 'sade', untilStage: 'il', days: 8 });
    for (const u of ilce.units) expect(r.state.units[u.id], u.id).toBeGreaterThan(0);
  });
});
