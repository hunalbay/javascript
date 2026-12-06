import { respinLimit } from '../economy/boosts.js';
import { CONFIG } from '../data/config.js';
import { createInitialState, STATE_VERSION } from '../core/state.js';
import { migrate, MIGRATIONS } from './migrations.js';
import { findUpgrade } from '../data/upgrades/index.js';
import { findQuest } from '../data/quests/index.js';
import { getStage, findUnit } from '../data/stages/index.js';
import { SHOP } from '../data/shop/index.js';
import { timedKey } from '../economy/shop.js';
import { isPlayerId } from './giftCodes.js';
import { dayIndex } from '../economy/daily.js';
import { TUNING_LIMITS } from '../economy/pests.js';
import { findAchievement } from '../data/achievements.js';

// Kayıt biçimi (localStorage'da JSON):
//   { format: 'fabrika-tycoon', version, savedAt, checksum, state }
// checksum yalnızca bozulmayı (yarım yazma, elle bozma) yakalamak içindir; hileye karşı
// koruma değildir — sunucu olmadan yerel kayıt her zaman düzenlenebilir.

const FORMAT = 'fabrika-tycoon';
// Mağazadan kaldırılan ürünlerin iade edilecek elması
const RETIRED_REFUNDS = Object.freeze({ 'cark-ustasi': 60 });

// FNV-1a 32 bit: küçük ve hızlı bir bütünlük özeti
export function checksum(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const nonNegative = (v, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback);

/**
 * Dışarıdan gelen ham durumu güvenli bir oyun durumuna çevirir.
 * Bilinmeyen alanlar atılır, eksik alanlar varsayılanla doldurulur,
 * negatif / NaN / sonsuz değerler sıfırlanır. Asla hata fırlatmaz (nesne olmayan girdi hariç).
 */
export function sanitizeState(raw, now = Date.now(), config = CONFIG) {
  if (!raw || typeof raw !== 'object') throw new Error('Kayıt verisi geçersiz');
  const s = createInitialState(now);

  s.money = nonNegative(raw.money);
  s.totalEarned = Math.max(nonNegative(raw.totalEarned), s.money);
  s.gems = Math.floor(nonNegative(raw.gems));
  if (isPlayerId(raw.player?.id)) s.player.id = raw.player.id;
  s.gifts.redeemed = [...new Set(Array.isArray(raw.gifts?.redeemed) ? raw.gifts.redeemed : [])]
    .filter((n) => typeof n === 'string' && n.length <= 32)
    .slice(-500);
  s.admin.infiniteGems = raw.admin?.infiniteGems === true;
  // Yönetici haşere ayarları: yalnızca bilinen anahtarlar, sınırlar içinde
  s.admin.tuning = {};
  for (const [key, lim] of Object.entries(TUNING_LIMITS)) {
    const v = raw.admin?.tuning?.[key];
    if (typeof v === 'number' && Number.isFinite(v)) s.admin.tuning[key] = Math.min(lim.max, Math.max(lim.min, v));
  }

  for (const id of Object.keys(s.units)) {
    s.units[id] = Math.floor(nonNegative(raw.units?.[id]));
  }
  for (const key of Object.keys(s.stats)) {
    s.stats[key] = nonNegative(raw.stats?.[key]);
  }
  // Günlük ödül: ileri tarihli gün dünü sayılır (bugünün ödülü kilitlenmesin, seri korunsun)
  const lastDay = raw.daily?.lastDay;
  const today = dayIndex(now);
  s.daily.lastDay = Number.isInteger(lastDay) && lastDay >= -1 ? (lastDay > today ? today - 1 : lastDay) : -1;
  s.daily.streak = Math.floor(nonNegative(raw.daily?.streak));
  s.daily.claims = Math.floor(nonNegative(raw.daily?.claims));
  s.prestige.shares = Math.floor(nonNegative(raw.prestige?.shares));
  // Eski kayıt: "tecrübe puanı" (çarpan 1,0132^puan) → aynı çarpanı veren usta sayısına çevrilir
  if (raw.prestige?.v !== 2 && s.prestige.shares > 0) s.prestige.shares = Math.round((1.0132 ** s.prestige.shares - 1) / 0.05);
  s.prestige.v = 2;
  s.prestige.resets = Math.floor(nonNegative(raw.prestige?.resets));
  if (config.buyModes.includes(raw.settings?.buyMode)) s.settings.buyMode = raw.settings.buyMode;

  // Yalnızca bilinen ve tekrarlanmayan kimlikler kabul edilir
  const knownIds = (list, find) => [...new Set(Array.isArray(list) ? list : [])].filter((id) => find(id));
  s.upgrades = knownIds(raw.upgrades, findUpgrade);
  s.quests.claimed = knownIds(raw.quests?.claimed, findQuest);
  s.achievements = knownIds(raw.achievements, findAchievement);
  // Bu turun listesi; eski kayıtta yoksa ilk tur için ana listeyle aynıdır
  s.quests.run = Array.isArray(raw.quests?.run) ? knownIds(raw.quests.run, findQuest) : [...s.quests.claimed];

  if (getStage(raw.stages?.current)) s.stages.current = raw.stages.current;
  s.stages.announced = [...new Set(['koy', ...knownIds(raw.stages?.announced, getStage)])];

  // Olay: yalnızca bilinen ve olay tanımı olan birim; dokunuş sayıları makul aralıkta
  const a = raw.incidents?.active;
  if (a && findUnit(a.unitId)?.unit.incident) {
    const [, maxTaps] = config.incidents.taps;
    const required = Math.min(maxTaps, Math.max(1, Math.floor(nonNegative(a.required, maxTaps))));
    s.incidents.active = {
      unitId: a.unitId,
      required,
      taps: Math.min(required - 1, Math.floor(nonNegative(a.taps))),
      startedAt: nonNegative(a.startedAt, now),
    };
  }
  const maxNext = now + config.incidents.intervalHours[1] * 3_600_000;
  s.incidents.nextAt = Math.min(nonNegative(raw.incidents?.nextAt), maxNext);

  // Market: yalnızca bilinen kalıcı ürünler (seviye sınırlı); süreli etkiler en fazla izin verilen süre kadar ileride
  for (const item of SHOP) {
    if (item.kind === 'permanent') {
      const lvl = Math.min(item.prices.length, Math.floor(nonNegative(raw.shop?.levels?.[item.id])));
      if (lvl > 0) s.shop.levels[item.id] = lvl;
    } else if (item.kind === 'timed') {
      const key = timedKey(item);
      s.shop.ends[key] = Math.min(nonNegative(raw.shop?.ends?.[key]), now + item.effect.maxSeconds * 1000);
    }
  }
  // Kaldırılan ürün: Çark Ustası (yeniden çevirme artık sınırsız). Alanlara elmasları bir kez iade edilir;
  // ürün kayıttan düştüğü için iade tekrarlanmaz.
  if (Math.floor(nonNegative(raw.shop?.levels?.['cark-ustasi'])) >= 1) s.gems += RETIRED_REFUNDS['cark-ustasi'];

  // 2x kazanç bitişi: en fazla izin verilen süre kadar ileride olabilir
  const maxEnd = now + config.adBoost.maxSeconds * 1000;
  s.boosts.adEndsAt = Math.min(nonNegative(raw.boosts?.adEndsAt), maxEnd);
  // Çark sonucu: yalnızca çarktaki dilimlerden biri kabul edilir
  const wi = raw.boosts?.wheelIndex;
  if (Number.isInteger(wi) && wi >= 0 && wi < config.adBoost.wheel.length) {
    s.boosts.wheelIndex = wi;
    s.boosts.adMult = config.adBoost.wheel[wi];
    s.boosts.respinsUsed = Math.min(respinLimit(s, config), Math.floor(nonNegative(raw.boosts?.respinsUsed)));
  }

  s.createdAt = nonNegative(raw.createdAt, now);
  s.lastSeen = nonNegative(raw.lastSeen, now);
  return s;
}

export function serializeSave(state, now = Date.now()) {
  const body = JSON.stringify(state);
  return JSON.stringify({ format: FORMAT, version: STATE_VERSION, savedAt: now, checksum: checksum(body), state });
}

/** Kayıt metnini çözer, doğrular, gerekirse dönüştürür. Sorunlu kayıtta hata fırlatır. */
export function parseSave(text, { now = Date.now(), config = CONFIG, migrations = MIGRATIONS } = {}) {
  let wrapper;
  try {
    wrapper = JSON.parse(text);
  } catch {
    throw new Error('Kayıt okunamadı (bozuk veri)');
  }
  if (!wrapper || wrapper.format !== FORMAT || typeof wrapper.state !== 'object') {
    throw new Error('Bu bir Fabrika Tycoon kaydı değil');
  }
  if (wrapper.checksum !== checksum(JSON.stringify(wrapper.state))) {
    throw new Error('Kayıt bozulmuş (doğrulama tutmadı)');
  }
  const migrated = migrate(wrapper.state, wrapper.version, STATE_VERSION, migrations);
  return sanitizeState(migrated, now, config);
}

// ——— Dışa / içe aktarma (kopyala-yapıştır için tek satır metin) ———

const toBase64 = (text) => {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
const fromBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));

export function exportSave(state, now = Date.now(), config = CONFIG) {
  return config.save.exportPrefix + toBase64(serializeSave(state, now));
}

export function importSave(code, opts = {}) {
  const config = opts.config ?? CONFIG;
  const trimmed = String(code ?? '').trim();
  if (!trimmed.startsWith(config.save.exportPrefix)) throw new Error('Kayıt kodu tanınmadı');
  let text;
  try {
    text = fromBase64(trimmed.slice(config.save.exportPrefix.length));
  } catch {
    throw new Error('Kayıt kodu bozuk');
  }
  return parseSave(text, opts);
}

// ——— Depolama ———

/**
 * localStorage üzerinde kayıt deposu. Depolama erişilemezse (gizli sekme, kota, engelli
 * site verisi) hata fırlatmaz; sonuç nesnesiyle bildirir ve oyun kayıtsız devam eder.
 */
// Bazı tarayıcılarda (gizli pencere, engellenmiş site verisi) localStorage'a erişmek bile hata fırlatır.
function defaultStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function createSaveStore({ storage = defaultStorage(), config = CONFIG } = {}) {
  const { key, backupKey, recoveryKey } = config.save;

  const read = (k) => {
    try {
      return storage?.getItem(k) ?? null;
    } catch {
      return null;
    }
  };
  const write = (k, v) => {
    if (!storage) throw new Error('Tarayıcı depolaması kullanılamıyor');
    storage.setItem(k, v);
  };
  // Ana kaydın geçerli olduğu biliniyorsa true. Bozuk bir ana kayıt asla yedeğin üzerine yazılmaz.
  let mainValid = false;

  return {
    /**
     * @returns {{ state: object|null, source: 'main'|'backup'|'none', error?: string }}
     */
    load({ now = Date.now() } = {}) {
      const main = read(key);
      if (main == null) return { state: null, source: 'none' };
      try {
        const state = parseSave(main, { now, config });
        mainValid = true;
        return { state, source: 'main' };
      } catch (err) {
        mainValid = false;
        // Ana kayıt bozuk: kurtarma için sakla, yedeği dene
        try {
          write(recoveryKey, main);
        } catch {
          /* yok say */
        }
        const backup = read(backupKey);
        if (backup != null) {
          try {
            return { state: parseSave(backup, { now, config }), source: 'backup', error: err.message };
          } catch {
            /* yedek de bozuk */
          }
        }
        return { state: null, source: 'none', error: err.message };
      }
    },

    /** Durumu kaydeder; önceki geçerli kayıt yedeğe alınır. */
    save(state, now = Date.now()) {
      try {
        state.lastSeen = now;
        const text = serializeSave(state, now);
        const previous = mainValid ? read(key) : null;
        if (previous != null) write(backupKey, previous);
        write(key, text);
        mainValid = true;
        return { ok: true, savedAt: now };
      } catch (err) {
        return { ok: false, error: err?.message ?? 'Kayıt yazılamadı' };
      }
    },

    clear() {
      try {
        if (!storage) return false;
        storage.removeItem(key);
        storage.removeItem(backupKey);
        mainValid = false;
        return true;
      } catch {
        return false;
      }
    },
  };
}
