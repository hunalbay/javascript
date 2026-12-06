import { countryFor, countryLabel } from '../data/countries.js';
import { CONFIG } from '../data/config.js';
import { createInitialState } from './state.js';
import { incomePerSecond, clickValue, unitRates } from '../economy/income.js';
import { advanceCycles, unitCycle } from '../economy/cycles.js';
import { quoteBuy } from '../economy/purchase.js';
import { findUpgrade, upgradeStatus } from '../economy/upgrades.js';
import { activeQuests } from '../economy/quests.js';
import { dailyStatus, claimDaily } from '../economy/daily.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { isMet } from '../economy/unlocks.js';
import { findQuest } from '../data/quests/index.js';
import { stageStatuses } from '../economy/stages.js';
import {
  applyAdBoost,
  boostRemainingSeconds,
  canExtendBoost,
  adMultiplier,
  canRespin,
  respinAdBoost,
  respinLimit,
} from '../economy/boosts.js';
import { pestsForStage, findPestType } from '../data/pests/index.js';
import { findUnit, STAGES } from '../data/stages/index.js';
import { prestigeUnlocked, pendingShares, prestigeMultiplier, earnedForShares, canPrestige, prestigeReset, prestigeProfitable } from '../economy/prestige.js';
import { incidentCandidates, nextIncidentDelayMs, requiredTaps } from '../economy/incidents.js';
import { findShopItem } from '../data/shop/index.js';
import {
  canBuy,
  timedKey,
  timedRemaining,
  totalBoostMultiplier,
  extraBoostSeconds,
  baitFactor,
  stewardActive,
} from '../economy/shop.js';
import { pickPestType, nextSpawnDelay, pestReward, pestGroupCount, pestIncomeMultiplier, pestTuning, TUNING_LIMITS, offerSeconds } from '../economy/pests.js';

const isPositiveNumber = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0;

/**
 * Oyun mantığının tek giriş noktası. Arayüz durumu yalnızca bu nesnenin metotlarıyla değiştirir.
 * @param rules  testlerde ekonomi fonksiyonlarını değiştirmek için
 * @param now    duvar saati (ms); 2x kazanç süresi için. Testlerde sahte saat verilir.
 * @param rng    [0,1) rastgele sayı üreteci (haşereler). Testlerde sabitlenir.
 * @param wheelRng  Bereket Çarkı için ayrı üreteç (varsayılan: rng). Denge aracı burada
 *                  dilimleri sırayla dolaşan adil bir dizi verir.
 */
export function createGame({
  state = createInitialState(),
  config = CONFIG,
  rules = {},
  now = () => Date.now(),
  rng = Math.random,
  wheelRng = rng,
} = {}) {
  const calc = {
    incomePerSecond: rules.incomePerSecond ?? incomePerSecond,
    clickValue: rules.clickValue ?? clickValue,
  };
  const listeners = new Set();
  const emit = (type, payload) => listeners.forEach((fn) => fn(type, payload));

  // Para yalnızca buradan eklenir: geçersiz, negatif veya sonsuz değerler reddedilir.
  function earn(amount) {
    if (!isPositiveNumber(amount)) return 0;
    state.money += amount;
    state.totalEarned += amount;
    return amount;
  }

  function spend(cost) {
    state.money = Math.max(0, state.money - cost);
    state.stats.spent += cost;
  }

  // Taban gelir: birimler + bonuslar + yükseltmeler (reklam çarpanı hariç)
  const baseIps = () => calc.incomePerSecond(state, config);
  // Geçici çarpan: reklam (TEST) × Hız İksiri
  const FINAL_UNIT_ID = STAGES.at(-1).units.at(-1).id;
  const multiplier = () => totalBoostMultiplier(state, now(), config);

  // Haşereler kaydedilmez: sayfa kapanınca kaybolurlar.
  // { id, type, stage, hp, maxHp, age, lifetime, group, seed }
  let pests = [];
  let nextPestId = 1;
  // Üretim döngüsü ilerlemesi (kaydedilmez): unitId → { t, bank }
  const cycles = new Map();
  let spawnIn = config.pests.firstSpawnSeconds;
  const otherDelay = () => {
    const [a, b] = config.pests.otherStagesDelaySeconds ?? [Infinity, Infinity];
    return a + rng() * (b - a);
  };
  let otherSpawnIn = otherDelay();
  // Haşere/haberci çıkabilecek aşamalar: açık ve oynanabilir olanlar
  const playableStageIds = () => stageStatuses(state).filter((s) => s.playable).map((s) => s.stage.id);
  const groupsOn = (stageId) => pestGroupCount(pests.filter((p) => p.stage === stageId));
  const pick = (list) => list[Math.floor(rng() * list.length) % list.length];

  // Acil sipariş (haberci): sahnedeki teklif ve dokunulup reklam onayı bekleyen ödül
  let offer = null;
  let offerSeq = 0;
  let offerIn = config.offer.firstSeconds;
  let pendingOffer = null;
  const nextOfferDelay = () => {
    const [a, b] = config.offer.delaySeconds;
    return a + rng() * (b - a);
  };
  const pestPenalty = () => pestIncomeMultiplier(pests, config);

  function spawnPests(stageId, type = pickPestType(pestsForStage(stageId), rng)) {
    const group = nextPestId;
    const created = [];
    for (let i = 0; i < (type.swarm ?? 1); i++) {
      created.push({
        id: nextPestId++,
        type: type.id,
        stage: stageId,
        hp: type.hp,
        maxHp: type.hp,
        age: 0,
        lifetime: type.lifetime,
        group,
        seed: rng(),
      });
    }
    pests = [...pests, ...created];
    emit('pestSpawn', { pests: created });
    return created;
  }

  return {
    get state() {
      return state;
    },
    get config() {
      return config;
    },
    now,

    baseIncomePerSecond: baseIps,
    /** Ekranda gösterilen saniyelik gelir (aktif 2x ve haşere kaybı dahil). */
    incomePerSecond: () => baseIps() * multiplier() * pestPenalty(),
    boostMultiplier: multiplier,
    /** Tıklama değeri: taban formül (taban gelirle) × aktif 2x. */
    clickValue: () => calc.clickValue(state, config, baseIps()) * multiplier(),

    click() {
      const amount = earn(this.clickValue());
      state.stats.clicks += 1;
      state.stats.clickEarned += amount;
      emit('click', { amount });
      return amount;
    },

    /**
     * dtSeconds: son güncellemeden bu yana geçen gerçek süre (saniye).
     * Reklam/iksir süresi bu aralığın ortasında bittiyse yalnızca çarpanlı kısım katlanır.
     */
    tick(dtSeconds) {
      if (!isPositiveNumber(dtSeconds)) return 0;
      const t = now();
      const effective = dtSeconds + extraBoostSeconds(state, t - dtSeconds * 1000, t, config);
      let amount;
      if (calc.incomePerSecond === incomePerSecond) {
        // Üretim döngüleri: her birim döngüsü dolunca biriktirdiğini öder (ortalama gelir aynı)
        const r = advanceCycles(cycles, unitRates(state, config), dtSeconds, (effective / dtSeconds) * pestPenalty(), config);
        amount = earn(r.paid);
        if (r.completed.length) emit('cycles', { completed: r.completed });
      } else {
        amount = earn(baseIps() * effective * pestPenalty()); // test kuralları: sürekli gelir
      }
      state.stats.autoEarned += amount;
      return amount;
    },

    /** Birimin üretim döngüsü: { seconds, fast, progress 0–1 }. Seviye yoksa null. */
    unitCycle(unitId) {
      const found = findUnit(unitId);
      const level = state.units[unitId] ?? 0;
      if (!found || !level || !(found.unit.baseIncome > 0)) return null;
      const c = unitCycle(found.unit, found.stage, level, config);
      const p = cycles.get(unitId);
      return { ...c, progress: c.fast ? 1 : Math.min(1, (p?.t ?? 0) / c.seconds) };
    },

    // Çevrimdışı kazancı ekler (hesap economy/offline.js'te yapılır).
    grantOffline(amount) {
      const added = earn(amount);
      state.stats.offlineEarned += added;
      if (added) emit('offline', { amount: added });
      return added;
    },

    /**
     * Çevrimdışı kazancı reklamla katlar (TEST SİMÜLASYONU). base: açılışta verilen kazanç,
     * from → to: önceki ve yeni toplam çarpan (ör. 1 → 3, 3 → 7). Aradaki fark eklenir.
     */
    // Reklamla katlanacak taban: çevrimdışı kazanç, en fazla adMaxSeconds'lık üretim
    offlineAdBase(amount) {
      const cap = config.offline.adMaxSeconds;
      return cap > 0 ? Math.min(amount, this.incomePerSecond() * cap) : amount;
    },
    grantOfflineAd(amount, from, to) {
      const base = this.offlineAdBase(amount);
      if (!(base > 0) || !(to > from)) return 0;
      const added = earn(base * (to - from));
      state.stats.offlineEarned += added;
      state.stats.adsWatched += 1;
      emit('offlineAd', { amount: added, multiplier: to });
      return added;
    },

    // Bütün durumu değiştirir (içe aktarma, sıfırlama).
    replaceState(next) {
      state = next;
      pests = [];
      cycles.clear();
      emit('replace', {});
    },

    // ——— Prestij (Yeniden Kuruluş) ———
    prestigeInfo() {
      const shares = state.prestige.shares;
      const pending = pendingShares(state, config);
      return {
        unlocked: prestigeUnlocked(state, config),
        shares,
        resets: state.prestige.resets,
        pending,
        multiplier: prestigeMultiplier(state, config),
        nextMultiplier: prestigeMultiplier(state, config, shares + pending),
        nextShareAt: earnedForShares(pending + 1, config),
        profitable: prestigeProfitable(state, config),
        ratio: shares > 0 ? pending / shares : null,
        profitableRatio: config.prestige.profitableRatio,
        country: countryLabel(countryFor(state.prestige.resets)),
        nextCountry: countryLabel(countryFor(state.prestige.resets + 1)),
        canPrestige: canPrestige(state, config),
      };
    },

    prestige() {
      if (!canPrestige(state, config)) return { ok: false, reason: prestigeUnlocked(state, config) ? 'shares' : 'locked' };
      const { state: next, gained } = prestigeReset(state, now(), config);
      state = next;
      pests = [];
      cycles.clear();
      offer = null;
      pendingOffer = null;
      offerIn = config.offer.firstSeconds;
      emit('prestige', { gained });
      emit('replace', {});
      return { ok: true, gained, shares: state.prestige.shares };
    },

    // ——— Birimler ———
    get buyMode() {
      return state.settings.buyMode;
    },

    setBuyMode(mode) {
      if (!config.buyModes.includes(mode) || mode === state.settings.buyMode) return false;
      state.settings.buyMode = mode;
      emit('buyMode', { mode });
      return true;
    },

    quote(unitId, mode = state.settings.buyMode) {
      return quoteBuy(state, unitId, mode, config);
    },

    // Seçili moda göre birim satın alır. Para yetmiyorsa hiçbir şey değişmez;
    // bakiye hiçbir koşulda negatife düşmez.
    /** Oyun tamamlandı mı (Küresel Patron alındı mı)? */
    get completed() {
      return state.stats.completedAt > 0;
    },

    buy(unitId, mode = state.settings.buyMode) {
      const q = quoteBuy(state, unitId, mode, config);
      if (!q.affordable || !(q.cost > 0)) return { ok: false, ...q };
      spend(q.cost);
      state.units[unitId] += q.count;
      state.stats.unitsBought += q.count;
      emit('buy', { unitId: q.unitId, count: q.count, cost: q.cost });
      // Son aşamanın güçlendiricisi (Küresel Patron) ilk kez alınınca oyun tamamlanır (bir kez)
      const completed = unitId === FINAL_UNIT_ID && !state.stats.completedAt;
      if (completed) state.stats.completedAt = now();
      return { ok: true, ...q, completed };
    },

    // ——— Yükseltmeler ———
    buyUpgrade(id) {
      const upgrade = findUpgrade(id);
      if (!upgrade) return { ok: false, reason: 'unknown' };
      const st = upgradeStatus(state, upgrade);
      if (st.purchased) return { ok: false, reason: 'purchased' };
      if (st.locked) return { ok: false, reason: 'locked' };
      if (!st.affordable) return { ok: false, reason: 'money' };
      spend(upgrade.cost);
      state.upgrades.push(id);
      emit('upgrade', { id });
      return { ok: true };
    },

    // ——— Görevler ———
    activeQuests() {
      return activeQuests(state, { incomePerSecond: baseIps() }, config);
    },

    claimQuest(id) {
      const entry = this.activeQuests().find((q) => q.quest.id === id);
      if (!entry) return { ok: false, reason: findQuest(id) ? 'inactive' : 'unknown' };
      if (!entry.complete) return { ok: false, reason: 'incomplete' };
      const amount = earn(entry.quest.reward.money);
      const gems = Math.max(0, Math.floor(entry.quest.reward.gems ?? 0));
      state.gems += gems;
      state.stats.gemsEarned += gems;
      // Ana ödül bir kez alınır; her alış bu turun listesine de yazılır (aynı turda tekrarı gelmesin)
      if (!entry.repeat) state.quests.claimed.push(id);
      state.quests.run.push(id);
      state.stats.questsClaimed += 1;
      state.stats.questEarned += amount;
      emit('quest', { id, amount, gems, repeat: entry.repeat });
      return { ok: true, amount, gems, repeat: entry.repeat };
    },

    // ——— Günlük ödül ———
    dailyStatus() {
      return dailyStatus(state, now(), config);
    },

    claimDaily() {
      const r = claimDaily(state, now(), baseIps(), config);
      if (!r.ok) return r;
      const money = earn(r.money);
      state.gems += r.gems;
      state.stats.gemsEarned += r.gems;
      emit('daily', { money, gems: r.gems, day: r.day });
      return { ...r, money };
    },

    // ——— Başarımlar ———
    /** Koşulu yeni sağlanan başarımları kazandırır (elmas verir) ve listesini döner. */
    checkAchievements() {
      const owned = new Set(state.achievements);
      const ctx = { incomePerSecond: baseIps() };
      const earned = [];
      for (const ach of ACHIEVEMENTS) {
        if (owned.has(ach.id) || !isMet(state, ach.goal, ctx)) continue;
        state.achievements.push(ach.id);
        const gems = Math.max(0, Math.floor(ach.reward.gems ?? 0));
        state.gems += gems;
        state.stats.gemsEarned += gems;
        earned.push(ach);
      }
      if (earned.length) emit('achievements', { ids: earned.map((x) => x.id) });
      return earned;
    },

    // ——— Aşamalar ———
    stageStatuses: () => stageStatuses(state),

    get currentStage() {
      return state.stages.current;
    },

    /** Görüntülenen aşamayı değiştirir (yalnızca açık aşamalar ve sıradaki kilitli aşama). */
    viewStage(id) {
      const st = stageStatuses(state).find((s) => s.stage.id === id);
      if (!st?.viewable || id === state.stages.current) return false;
      state.stages.current = id;
      emit('stage', { id });
      return true;
    },

    /** Yeni açılmış ama henüz bildirilmemiş aşamaları döner ve bildirildi olarak işaretler. */
    takeNewlyUnlockedStages() {
      const fresh = stageStatuses(state).filter((s) => s.unlocked && !state.stages.announced.includes(s.stage.id));
      for (const s of fresh) state.stages.announced.push(s.stage.id);
      return fresh.map((s) => s.stage);
    },

    // ——— Haşereler ———
    /** Sahnedeki haşereler (salt okunur kopya). */
    get pests() {
      return pests.map((p) => ({ ...p }));
    },
    pestIncomeMultiplier: pestPenalty,

    /**
     * Haşereleri yaşlandırır, ömrü dolanları kaçırır, gerekirse yenisini çıkarır.
     * active=false iken (sahne görünmüyor) yeni haşere çıkmaz ama var olanlar kaçmaya devam eder.
     * Uzun aralar (sekme arka planda) maxStepSeconds ile sınırlanır.
     * @returns kaçan haşereler
     */
    updatePests(dtSeconds, { active = true, stageId = state.stages.current } = {}) {
      if (!isPositiveNumber(dtSeconds)) return [];
      const step = Math.min(dtSeconds, config.pests.maxStepSeconds);
      for (const p of pests) p.age += step;
      const escaped = pests.filter((p) => p.age >= p.lifetime);
      if (escaped.length) {
        pests = pests.filter((p) => p.age < p.lifetime);
        emit('pestEscape', { pests: escaped });
      }
      if (active) {
        spawnIn -= (step * pestTuning(state, config).frequency) / baitFactor(state, now()); // Haşere Yemi ve sıklık ayarı
        if (spawnIn <= 0) {
          if (groupsOn(stageId) < config.pests.maxGroups) {
            spawnPests(stageId);
            spawnIn = nextSpawnDelay(config, rng);
          } else {
            spawnIn = 0; // yer açılınca hemen çıkar
          }
        }
        // Bakılmayan açık aşamalar (aynı anda oralarda da haşere çıkar)
        otherSpawnIn -= (step * pestTuning(state, config).frequency) / baitFactor(state, now());
        if (otherSpawnIn <= 0) {
          otherSpawnIn = otherDelay();
          const others = playableStageIds().filter((id) => id !== stageId && groupsOn(id) < config.pests.maxGroups);
          if (others.length) spawnPests(pick(others));
        }
      }
      return escaped;
    },

    // ——— Acil sipariş (haberci) ———
    /** Sahnedeki haberci (yoksa null). */
    get offer() {
      return offer ? { ...offer } : null;
    },
    /** Postacı ödülünün süresi (sn); yönetici değiştirebilir. */
    offerSeconds: () => offerSeconds(state, config),
    /** Teklifin şu anki ödülü: offerSeconds saniyelik taban gelir. */
    offerReward: () => baseIps() * offerSeconds(state, config),

    /** Yönetici: postacıyı hemen çağırır (deneme için). */
    summonOffer() {
      if (!state.admin.infiniteGems) return { ok: false, reason: 'admin' };
      if (offer || pendingOffer) return { ok: false, reason: 'busy' };
      offerIn = 0;
      return { ok: true };
    },

    /** Haberciyi yaşlandırır, süresi dolanı gönderir, gerekirse yenisini çıkarır (active=false: çıkmaz). */
    updateOffer(dtSeconds, { active = true, stageId = state.stages.current } = {}) {
      if (!isPositiveNumber(dtSeconds)) return null;
      const step = Math.min(dtSeconds, config.pests.maxStepSeconds);
      if (offer) {
        offer.age += step;
        if (offer.age >= offer.lifetime) {
          const gone = offer;
          offer = null;
          offerIn = nextOfferDelay();
          emit('offerMissed', gone);
        }
        return offer;
      }
      if (active && !pendingOffer) {
        offerIn -= step;
        if (offerIn <= 0) {
          // Bazen bakılmayan başka bir açık aşamada çıkar (oraya gitmek için daha uzun kalır)
          const others = playableStageIds().filter((id) => id !== stageId);
          const elsewhere = others.length > 0 && rng() < (config.offer.otherStageChance ?? 0);
          offer = elsewhere
            ? { id: ++offerSeq, age: 0, lifetime: config.offer.otherStageVisibleSeconds ?? config.offer.visibleSeconds, stage: pick(others) }
            : { id: ++offerSeq, age: 0, lifetime: config.offer.visibleSeconds, stage: stageId };
          emit('offer', offer);
        }
      }
      return offer;
    },

    /** Habercinin üstüne dokunuldu: sahneden alınır, ödül reklam onayına kadar bekler. */
    takeOffer() {
      if (!offer) return { ok: false, reason: 'gone' };
      offer = null;
      offerIn = nextOfferDelay();
      pendingOffer = { amount: this.offerReward() };
      return { ok: true, amount: pendingOffer.amount };
    },

    /** Reklam onaylandı: bekleyen ödül ödenir. */
    claimOffer() {
      if (!pendingOffer) return { ok: false, reason: 'none' };
      const amount = earn(pendingOffer.amount);
      pendingOffer = null;
      state.stats.adsWatched += 1;
      emit('offerClaimed', { amount });
      return { ok: true, amount };
    },

    /** Vazgeçildi: ödül kaybolur. */
    cancelOffer() {
      pendingOffer = null;
    },

    /** Haberciyi hemen çıkarır (testler ve geliştirme için). */
    spawnOffer(stageId = state.stages.current) {
      offer = { id: ++offerSeq, age: 0, lifetime: config.offer.visibleSeconds, stage: stageId };
      return { ...offer };
    },

    /** Aşama başına uyarılar: { [stageId]: { pests: grup sayısı, offer: bool } } (bakılan aşama dahil). */
    stageAlerts() {
      const alerts = {};
      for (const p of pests) {
        alerts[p.stage] ??= { pests: 0, offer: false };
      }
      for (const id of Object.keys(alerts)) alerts[id].pests = groupsOn(id);
      if (offer?.stage) {
        alerts[offer.stage] ??= { pests: 0, offer: false };
        alerts[offer.stage].offer = true;
      }
      return alerts;
    },

    /** Belirli türde haşere çıkarır (testler ve geliştirme için). */
    /** Çevrimdışında biriken haşere gruplarını sahneye çıkarır (dönüşte temizlensin diye). */
    spawnReturnPests(groups, stageId = state.stages.current) {
      // ilki bakılan aşamaya, diğerleri açık aşamalara dağılır
      const ids = playableStageIds();
      const created = [];
      for (let i = 0; i < groups; i++) {
        const target = i === 0 || ids.length < 2 ? stageId : pick(ids);
        if (groupsOn(target) < config.pests.maxGroups) created.push(...spawnPests(target));
      }
      return created;
    },

    spawnPest(typeId, stageId = state.stages.current) {
      const type = findPestType(typeId);
      return type ? spawnPests(stageId, type) : [];
    },

    /**
     * Haşereye bir kez dokunur. Canı biterse temizlenir ve ödül verilir.
     * Sürünün son üyesi temizlenince sürü ödülü (olasılıklı elmas) eklenir.
     */
    hitPest(id) {
      const pest = pests.find((p) => p.id === id);
      if (!pest) return { ok: false, reason: 'gone' };
      pest.hp -= 1;
      if (pest.hp > 0) {
        emit('pestHit', { id, hp: pest.hp });
        return { ok: true, killed: false, hp: pest.hp, maxHp: pest.maxHp };
      }
      pests = pests.filter((p) => p !== pest);
      const type = findPestType(pest.type);
      const tuning = pestTuning(state, config);
      const reward = pestReward(type, { incomePerSecond: baseIps() * multiplier(), clickValue: this.clickValue(), tuning, rng });
      let swarmCleared = false;
      if (type.swarm && !pests.some((p) => p.group === pest.group)) {
        swarmCleared = true;
        const bonus = type.swarmBonus;
        if (bonus && rng() < Math.min(1, bonus.gemChance * tuning.gemChance)) reward.gems += bonus.gems;
      }
      const money = earn(reward.money);
      state.gems += reward.gems;
      state.stats.pestsCleared += 1;
      state.stats.pestEarned += money;
      state.stats.gemsEarned += reward.gems;
      const result = { ok: true, killed: true, type: pest.type, money, gems: reward.gems, swarmCleared };
      emit('pestKill', result);
      return result;
    },

    /** Geçerli haşere ayarları (varsayılan × yönetici ayarı). */
    pestTuning: () => pestTuning(state, config),

    /** Yönetici modunda haşere ayarını değiştirir (gold | gemChance | frequency, çarpan). */
    setPestTuning(key, value) {
      if (!state.admin.infiniteGems) return { ok: false, reason: 'admin' };
      const lim = TUNING_LIMITS[key];
      if (!lim || typeof value !== 'number' || !Number.isFinite(value)) return { ok: false, reason: 'invalid' };
      state.admin.tuning = { ...(state.admin.tuning ?? {}), [key]: Math.min(lim.max, Math.max(lim.min, value)) };
      if (key === 'frequency') spawnIn = Math.min(spawnIn, nextSpawnDelay(config, rng) / pestTuning(state, config).frequency);
      return { ok: true, value: state.admin.tuning[key] };
    },

    resetPestTuning() {
      const { offerSeconds: keep, ...rest } = state.admin.tuning ?? {};
      state.admin.tuning = keep == null ? {} : { offerSeconds: keep }; // postacı ayarı ayrı sıfırlanır
      return { ok: true, cleared: Object.keys(rest) };
    },

    /** Yönetici: postacı ödülünü ayarlar (saniye) veya null ile varsayılana döner. */
    setOfferSeconds(seconds) {
      if (!state.admin.infiniteGems) return { ok: false, reason: 'admin' };
      const tuning = { ...(state.admin.tuning ?? {}) };
      if (seconds == null) delete tuning.offerSeconds;
      else {
        const lim = TUNING_LIMITS.offerSeconds;
        if (typeof seconds !== 'number' || !Number.isFinite(seconds)) return { ok: false, reason: 'invalid' };
        tuning.offerSeconds = Math.round(Math.min(lim.max, Math.max(lim.min, seconds)));
      }
      state.admin.tuning = tuning;
      return { ok: true, seconds: offerSeconds(state, config) };
    },

    // ——— Olaylar ———
    /** Aktif olay ve birimin olay tanımı; olay yoksa null. */
    get incident() {
      const a = state.incidents.active;
      if (!a) return null;
      return { ...a, unit: findUnit(a.unitId)?.unit ?? null };
    },

    /**
     * Zamanı geldiyse yeni olay başlatır. Oyun açıkken her karede çağrılır (duvar saati).
     * @returns başlayan olay veya null
     */
    updateIncidents() {
      const t = now();
      const inc = state.incidents;
      if (inc.active) return null;
      if (!inc.nextAt) {
        inc.nextAt = t + config.incidents.firstDelayMinutes * 60_000;
        return null;
      }
      if (t < inc.nextAt) return null;
      const candidates = incidentCandidates(state);
      if (!candidates.length) {
        inc.nextAt = t + config.incidents.retrySeconds * 1000;
        return null;
      }
      const unit = candidates[Math.min(candidates.length - 1, Math.floor(rng() * candidates.length))];
      if (stewardActive(state, t)) {
        // Kâhya sorunu üretim durmadan çözer
        inc.nextAt = t + nextIncidentDelayMs(config, rng);
        state.stats.incidentsAutoResolved += 1;
        emit('incidentAutoResolved', { unitId: unit.id });
        return { unitId: unit.id, unit, autoResolved: true };
      }
      inc.active = { unitId: unit.id, taps: 0, required: requiredTaps(config, rng), startedAt: t };
      emit('incidentStart', { unitId: unit.id });
      return this.incident;
    },

    /** Belirli birimde olay başlatır (testler ve geliştirme için). */
    startIncident(unitId) {
      const unit = findUnit(unitId)?.unit;
      if (!unit?.incident) return null;
      state.incidents.active = { unitId, taps: 0, required: requiredTaps(config, rng), startedAt: now() };
      emit('incidentStart', { unitId });
      return this.incident;
    },

    /** Olaya bir kez dokunur; gereken sayıya ulaşınca olay çözülür ve sıradaki planlanır. */
    tapIncident() {
      const a = state.incidents.active;
      if (!a) return { ok: false, reason: 'none' };
      a.taps += 1;
      if (a.taps < a.required) return { ok: true, resolved: false, taps: a.taps, required: a.required };
      state.incidents.active = null;
      state.incidents.nextAt = now() + nextIncidentDelayMs(config, rng);
      state.stats.incidentsResolved += 1;
      emit('incidentResolved', { unitId: a.unitId });
      return { ok: true, resolved: true, unitId: a.unitId, taps: a.taps, required: a.required };
    },

    // ——— Elmas marketi ———
    canBuyShopItem: (id) => canBuy(state, id, now()),
    shopRemaining: (key) => timedRemaining(state, key, now()),

    /**
     * Market ürünü satın alır (elmasla).
     * @returns { ok, reason?, item, money? (zaman atlama), resolvedIncident? (Kâhya) }
     */
    buyShopItem(id) {
      const t = now();
      const check = canBuy(state, id, t);
      if (!check.ok) return check;
      const item = findShopItem(id);
      if (!state.admin.infiniteGems) state.gems -= check.price; // yönetici: elmas azalmaz
      state.stats.gemsSpent += check.price;
      state.stats.shopPurchases += 1;
      const result = { ok: true, item, price: check.price };
      const e = item.effect;

      if (item.kind === 'permanent') {
        state.shop.levels[id] = (state.shop.levels[id] ?? 0) + 1;
      } else if (item.kind === 'timed') {
        const key = timedKey(item);
        const remaining = timedRemaining(state, key, t);
        state.shop.ends[key] = t + Math.min(remaining + e.seconds, e.maxSeconds) * 1000;
        if (e.type === 'steward' && state.incidents.active) {
          result.resolvedIncident = state.incidents.active.unitId;
          state.incidents.active = null;
          state.incidents.nextAt = t + nextIncidentDelayMs(config, rng);
          state.stats.incidentsAutoResolved += 1;
        }
      } else if (e.type === 'timeSkip') {
        // Taban gelir (reklam/iksir hariç) × süre
        result.money = earn(baseIps() * e.seconds);
      }
      emit('shop', result);
      return result;
    },

    // ——— Hediye ve yönetici kodları ———
    get playerId() {
      return state.player.id;
    },
    get infiniteGems() {
      return state.admin.infiniteGems;
    },

    /**
     * İmzası doğrulanmış kod yükünü uygular (doğrulama: systems/giftCodes.js → verifyGiftCode).
     * @returns { ok, reason?: 'player' | 'used', type, gems }
     */
    redeemGift(payload) {
      if (!payload || (payload.p !== state.player.id && !(payload.t === 'gift' && payload.p === '*'))) {
        return { ok: false, reason: 'player' };
      }
      if (state.gifts.redeemed.includes(payload.n)) return { ok: false, reason: 'used' };
      if (payload.e && now() > payload.e) return { ok: false, reason: 'expired' };
      state.gifts.redeemed.push(payload.n);
      if (payload.t === 'admin') {
        state.admin.infiniteGems = true;
        emit('gift', { type: 'admin' });
        return { ok: true, type: 'admin', gems: 0 };
      }
      const gems = Math.floor(payload.g);
      state.gems += gems;
      state.stats.gemsGifted += gems;
      const label = payload.l ?? null;
      emit('gift', { type: 'gift', gems, label });
      return { ok: true, type: 'gift', gems, label };
    },

    // ——— Reklam ödülü (TEST SİMÜLASYONU) ———
    boostRemainingSeconds: () => boostRemainingSeconds(state, now()),
    canWatchAd: () => canExtendBoost(state, now(), config),

    watchAd() {
      if (!canExtendBoost(state, now(), config)) return { ok: false, reason: 'max' };
      const r = applyAdBoost(state, now(), config, wheelRng);
      state.stats.adsWatched += 1;
      emit('adBoost', r);
      return { ok: true, ...r };
    },

    // Bereket Çarkı: aktif çarpan ve yeniden çevirme (reklamla)
    adMultiplier: () => adMultiplier(state, config),
    wheelIndex: () => state.boosts.wheelIndex ?? null,
    canRespin: () => canRespin(state, now(), config),
    respinLimit: () => respinLimit(state, config),
    respinAd() {
      const r = respinAdBoost(state, now(), config, wheelRng);
      if (r.ok) {
        state.stats.adsWatched += 1;
        emit('adRespin', r);
      }
      return r;
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
