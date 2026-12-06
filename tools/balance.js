// Denge simülasyonu: "örnek oyuncu" Köy'ü ne zaman bitirir?
//
// Örnek oyuncu (hedef: Köy 1 günde):
//   günde 3 oturum (08:00, 13:00, 20:00) × 10 dk = 30 dk aktif oyun,
//   her oturum başında 2 reklam izler, haşerelerin hepsini temizler, olayları hemen çözer,
//   görev ödüllerini alır, elmasları Bereket ve Uzun Mesai'ye harcar, en verimli birimi alır.
// Sıradan oyuncu: günde 1 oturum (20:00) × 10 dk, reklam izlemez.
//
// Komut satırı:  npm run balance                 (örnek oyuncu, İl açılana kadar)
//                npm run balance -- casual       (sıradan oyuncu)
//                npm run balance -- ref ilce     (yalnızca Köy temposu)
import { createGame } from '../src/core/game.js';
import { createInitialState } from '../src/core/state.js';
import { CONFIG } from '../src/data/config.js';
import { STAGES } from '../src/data/stages/index.js';
import { UPGRADES } from '../src/data/upgrades/index.js';
import { QUESTS } from '../src/data/quests/index.js';
import { prestigeReset } from '../src/economy/prestige.js';
import { offlineFromState } from '../src/economy/offline.js';
import { extraBoostSeconds, offlineMaxSeconds } from '../src/economy/shop.js';
import { stageStatuses } from '../src/economy/stages.js';
import { formatNumber } from '../src/economy/numbers.js';

export const PROFILES = {
  ref: { sessions: [[8, 10], [13, 10], [20, 10]], ads: 2, clicksPerSecond: 3, offlineAd: 7 },
  casual: { sessions: [[20, 10]], ads: 0, clicksPerSecond: 3 },
  // Sade oyuncu: günde 20 dk, reklam izlemez, böceklere dokunmaz, elmas harcamaz, hiç sıfırlamaz → ~36 gün
  sade: { sessions: [[8, 10], [20, 10]], ads: 0, clicksPerSecond: 3, pests: false, gems: false },
  // Tam oyuncu: örnek oyuncu gibi oynar, üstüne ustaları ~4 katına çıkınca yeni ülkede başlar → ~12 gün
  tam: { sessions: [[8, 10], [13, 10], [20, 10]], ads: 2, clicksPerSecond: 3, offlineAd: 7, resetRatio: 3 },
};

const DAY = 86_400_000;

// resetRatio: verilirse oyuncu, yeni usta adayı ≥ max(resetMin, resetRatio × mevcut usta) olunca yeni ülkede başlar.
export function simulate({ profile = 'ref', days = 10, clicksPerSecond, seed = 12345, untilStage = 'ilce', prestigeShares = 0, from = null, resetRatio = null, resetMin = 1 } = {}) {
  const p = { pests: true, gems: true, ...PROFILES[profile], ...(clicksPerSecond ? { clicksPerSecond } : {}) };
  if (resetRatio == null && p.resetRatio != null) resetRatio = p.resetRatio;
  let s = seed;
  const rng = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  let now = 0;
  // from: önceki turun son durumu → yeniden kurulup oradan devam edilir (market, elmas, hisseler taşınır)
  let state = from ? prestigeReset(from, 0).state : createInitialState(0);
  if (from) {
    state.boosts = { adEndsAt: 0 }; // önceki turun duvar saatine bağlı süreler sıfırlanır
    for (const k of Object.keys(state.shop.ends)) state.shop.ends[k] = 0;
    state.stats = { ...state.stats, completedAt: 1 };
  } else if (prestigeShares > 0) {
    // Yeniden kuruluş sonrası tur: hisseler, ana görevler alınmış (tekrar görevleri yalnızca para verir)
    state.prestige = { shares: prestigeShares, resets: 1 };
    state.quests.claimed = QUESTS.map((q) => q.id);
  }
  // Çark: dilimleri sırayla dolaşır (şans payı yok, ortalama çarpan tam config ortalaması)
  let spin = 0;
  const wheelRng = () => ((spin++ % CONFIG.adBoost.wheel.length) + 0.5) / CONFIG.adBoost.wheel.length;
  const game = createGame({ state, now: () => now, rng, wheelRng });
  const units = STAGES.flatMap((st) => st.units);
  const events = [];
  const seen = new Set();
  const mark = (key, text) => {
    if (!seen.has(key)) {
      seen.add(key);
      events.push({ at: now, text });
    }
  };
  let activeSeconds = 0;

  function buyGreedy() {
    for (const u of UPGRADES) if (game.buyUpgrade(u.id).ok) mark(`u:${u.id}`, `yükseltme: ${u.name}`);
    for (let n = 0; n < 200; n++) {
      const before = game.baseIncomePerSecond();
      let best = null;
      for (const u of units) {
        const q = game.quote(u.id, 1);
        if (!q.affordable) continue;
        state.units[u.id]++;
        const gain = game.baseIncomePerSecond() - before + (u.id === 'irgat' ? 0.02 * p.clicksPerSecond : 0);
        state.units[u.id]--;
        const score = (gain + 1e-9) / q.cost;
        if (!best || score > best.score) best = { unit: u, score };
      }
      if (!best || !game.buy(best.unit.id, 1).ok) break;
      if (state.units[best.unit.id] === 1) mark(`b:${best.unit.id}`, `ilk birim: ${best.unit.name}`);
    }
  }
  function spendGems() {
    if (!p.gems) return;
    for (const id of ['bereket', 'uzun-mesai']) {
      while (game.canBuyShopItem(id).ok) {
        game.buyShopItem(id);
        mark(`s:${id}:${state.shop.levels[id]}`, `market: ${id} ${state.shop.levels[id]}`);
      }
    }
  }
  let adsToday = 0;
  function grantOffline(until) {
    const from = state.lastSeen;
    const fullSeconds = offlineMaxSeconds(state, CONFIG);
    const amount = offlineFromState(state, game, from, until, CONFIG, { fullSeconds, extraBoostSeconds }).amount;
    game.grantOffline(amount);
    // Dönüş reklamları: örnek oyuncu ×3 ve ardından ×7 teklifini izler
    if (p.offlineAd > 1 && (p.offlineAdsPerDay == null || adsToday < p.offlineAdsPerDay)) {
      game.grantOfflineAd(amount, 1, p.offlineAd);
      adsToday += 1;
    }
  }
  const opened = {}; // aşama kimliği → açıldığı an (ms)
  const resets = [];
  const checkStages = () => {
    for (const st of stageStatuses(state)) {
      if (st.unlocked && st.index > 0 && opened[st.stage.id] == null) {
        opened[st.stage.id] = now;
        mark(`stage:${st.stage.id}`, `${st.stage.name.toLocaleUpperCase('tr')} AÇILDI`);
      }
    }
    // Son hedef: son aşamanın güçlendiricisi (Küresel Patron) ilk kez alındığında oyun tamamlanır
    const booster = STAGES.at(-1).units.at(-1);
    if (opened.son == null && state.units[booster.id] >= 1) {
      opened.son = now;
      mark('son', 'OYUN TAMAMLANDI');
    }
    return opened[untilStage] != null;
  };

  outer: for (let day = 0; day < days; day++) {
    adsToday = 0;
    for (const [hour, minutes] of p.sessions) {
      const start = day * DAY + hour * 3_600_000;
      if (activeSeconds > 0) grantOffline(start);
      now = start;
      for (let a = 0; a < p.ads; a++) game.watchAd();
      game.claimDaily(); // günün ilk oturumunda alınır, sonrakilerde etkisiz
      game.checkAchievements();
      spendGems();
      for (let sec = 0; sec < minutes * 60; sec++) {
        now = start + sec * 1000;
        for (let c = 0; c < p.clicksPerSecond; c++) game.click();
        game.tick(1);
        game.updatePests(1, { active: true });
        // Acil sipariş: örnek oyuncu haberciye dokunup reklamı izler
        if (game.updateOffer(1, { active: true }) && p.ads > 0 && game.takeOffer().ok) game.claimOffer();
        if (p.pests) for (const pest of game.pests) while (game.hitPest(pest.id).ok && game.pests.some((x) => x.id === pest.id));
        const inc = game.updateIncidents();
        if (inc && !inc.autoResolved) while (state.incidents.active) game.tapIncident();
        for (const q of game.activeQuests()) if (q.complete) game.claimQuest(q.quest.id);
        if (sec % 5 === 0) {
          if (resetRatio != null) {
            const cur = state.prestige.shares;
            const pend = game.prestigeInfo().pending;
            if (opened.son == null && pend >= Math.max(resetMin, resetRatio * cur) && game.prestige().ok) {
              state = game.state;
              resets.push({ at: now, gained: pend, total: state.prestige.shares });
              mark(`reset:${resets.length}`, `YENİ ÜLKE (${resets.length}. sıfırlama) +${pend} usta → ${state.prestige.shares}`);
            }
          }
          game.checkAchievements();
          buyGreedy();
          spendGems();
        }
        activeSeconds++;
        if (checkStages()) break outer;
      }
      state.lastSeen = now;
      events.push({
        at: now,
        text: `oturum sonu — toplam ${formatNumber(state.totalEarned)}, ${formatNumber(game.baseIncomePerSecond())}/sn, elmas ${state.gems}`,
      });
    }
  }
  // finishedAt: İlçe'nin açıldığı an (Köy temposu); opened: bütün aşamalar
  return { finishedAt: opened.ilce ?? null, opened, activeMinutes: activeSeconds / 60, events, state, resets };
}

export const formatSimTime = (ms) => {
  const d = Math.floor(ms / DAY);
  const h = Math.floor((ms % DAY) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${d + 1}. gün ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

// Komut satırından çalıştırılınca zaman çizelgesini yazdırır
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('balance.js')) {
  const profile = process.argv[2] ?? 'ref';
  const untilStage = process.argv[3] ?? 'il';
  const r = simulate({ profile, untilStage, days: 45, clicksPerSecond: Number(process.argv[4]) || undefined, prestigeShares: Number(process.argv[5]) || 0 });
  for (const e of r.events) console.log(`${formatSimTime(e.at)}  ${e.text}`);
  const when = (id) => (r.opened[id] == null ? 'açılmadı' : formatSimTime(r.opened[id]));
  console.log(`\nAktif oyun: ${Math.round(r.activeMinutes)} dk · İlçe: ${when('ilce')} · İl: ${when('il')} · Bölge: ${when('bolge')} · Ülke: ${when('ulke')} · Dünya: ${when('dunya')} · Son: ${when('son')}`);
}
