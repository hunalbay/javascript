import { describe, it, expect, vi } from 'vitest';
// Bu dosya döngü hız bonusunu ölçmez (bkz. tests/cycleSpeed.test.js): gelir elle hesaplanabilsin diye kapalı.
vi.mock('../src/data/config.js', async (importOriginal) => {
  const m = await importOriginal();
  return { ...m, CONFIG: Object.freeze({ ...m.CONFIG, cycle: Object.freeze({ ...m.CONFIG.cycle, speedBoostsIncome: false }) }) };
});

import { createInitialState, STATE_VERSION } from '../src/core/state.js';
import {
  sanitizeState,
  serializeSave,
  parseSave,
  exportSave,
  importSave,
  createSaveStore,
  checksum,
} from '../src/systems/save.js';
import { migrate } from '../src/systems/migrations.js';
import { CONFIG } from '../src/data/config.js';
import { bootGame } from '../src/core/boot.js';
import { startAutosave } from '../src/systems/autosave.js';
import { createGame } from '../src/core/game.js';
import { CONFIG as CFG_K } from '../src/data/config.js';
import { koy as KOY_K } from '../src/data/stages/koy.js';
import { computeOffline as CO_K } from '../src/economy/offline.js';
const K = CFG_K.incomeScale * KOY_K.economy.incomeMultiplier; // gelir ölçeği × Köy çarpanı


function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

const sample = () => {
  const s = createInitialState(1000);
  Object.assign(s, { money: 1234.5, totalEarned: 99999 });
  Object.assign(s.units, { irgat: 12, ciftci: 3 });
  s.settings.buyMode = 'max';
  s.stats.clicks = 77;
  return s;
};

describe('serileştirme', () => {
  it('kaydet → oku gidiş-dönüşü durumu aynen korur', () => {
    const s = sample();
    expect(parseSave(serializeSave(s, 5000), { now: 6000 })).toEqual(s);
  });

  it('kayıtta biçim, sürüm, zaman ve doğrulama özeti bulunur', () => {
    const w = JSON.parse(serializeSave(sample(), 5000));
    expect(w).toMatchObject({ format: 'fabrika-tycoon', version: STATE_VERSION, savedAt: 5000 });
    expect(w.checksum).toBe(checksum(JSON.stringify(w.state)));
  });

  it('bozuk JSON, yabancı veri ve tutmayan özet reddedilir', () => {
    expect(() => parseSave('{yarım')).toThrow(/bozuk/);
    expect(() => parseSave(JSON.stringify({ hello: 1 }))).toThrow(/Fabrika Tycoon kaydı değil/);
    const w = JSON.parse(serializeSave(sample()));
    w.state.money = 1e15; // elle değiştirilmiş
    expect(() => parseSave(JSON.stringify(w))).toThrow(/doğrulama/);
  });

  it('daha yeni sürümden gelen kayıt reddedilir', () => {
    const w = JSON.parse(serializeSave(sample()));
    w.version = STATE_VERSION + 1;
    expect(() => parseSave(JSON.stringify(w))).toThrow(/daha yeni/);
  });
});

describe('sanitizeState', () => {
  it('negatif, NaN, sonsuz ve yanlış türdeki değerleri temizler', () => {
    const s = sanitizeState(
      {
        money: -50,
        totalEarned: 'çok',
        units: { irgat: -3, ciftci: 4.7, esek: Infinity, bilinmeyen: 9 },
        stats: { clicks: NaN },
        settings: { buyMode: 7 },
      },
      42,
    );
    expect(s.money).toBe(0);
    expect(s.totalEarned).toBe(0);
    expect(s.units).toMatchObject({ irgat: 0, ciftci: 4, esek: 0 });
    expect(s.units.bilinmeyen).toBeUndefined();
    expect(s.stats.clicks).toBe(0);
    expect(s.settings.buyMode).toBe(1);
    expect(s.lastSeen).toBe(42);
  });

  it('eksik alanları varsayılanla doldurur (eski/eksik kayıtlar)', () => {
    const s = sanitizeState({ money: 10 }, 7);
    expect(s.units.aga).toBe(0);
    expect(s.stats.offlineEarned).toBe(0);
    expect(s.totalEarned).toBe(10); // toplam kazanç bakiyeden az olamaz
  });

  it('nesne olmayan girdi hata verir', () => {
    expect(() => sanitizeState(null)).toThrow();
  });
});

describe('sürüm dönüştürme', () => {
  it('adım adım dönüştürür', () => {
    const migrations = { 1: (s) => ({ ...s, a: 1 }), 2: (s) => ({ ...s, b: s.a + 1 }) };
    expect(migrate({}, 1, 3, migrations)).toEqual({ a: 1, b: 2 });
  });

  it('eksik dönüştürücü veya geçersiz sürümde hata verir', () => {
    expect(() => migrate({}, 1, 2, {})).toThrow(/dönüştürücüsü yok/);
    expect(() => migrate({}, 0, 1, {})).toThrow();
    expect(() => migrate({}, 3, 1, {})).toThrow(/daha yeni/);
  });

  it('aynı sürümde veri değişmez', () => {
    const d = { x: 1 };
    expect(migrate(d, 1, 1)).toBe(d);
  });
});

describe('dışa / içe aktarma', () => {
  it('kod FT1: ile başlar ve geri yüklenebilir', () => {
    const s = sample();
    const code = exportSave(s, 5000);
    expect(code.startsWith('FT1:')).toBe(true);
    expect(importSave(code, { now: 6000 })).toEqual(s);
  });

  it('boşluklu yapıştırma da çalışır', () => {
    expect(importSave(`  ${exportSave(sample())}\n`).units.irgat).toBe(12);
  });

  it('tanınmayan veya bozuk kod reddedilir', () => {
    expect(() => importSave('merhaba')).toThrow(/tanınmadı/);
    expect(() => importSave('FT1:%%%')).toThrow(/bozuk/);
    expect(() => importSave('')).toThrow();
  });
});

describe('kayıt deposu', () => {
  it('kayıt yokken boş döner', () => {
    expect(createSaveStore({ storage: memoryStorage() }).load()).toEqual({ state: null, source: 'none' });
  });

  it('kaydeder ve yükler; lastSeen kayıt anına ayarlanır', () => {
    const storage = memoryStorage();
    const store = createSaveStore({ storage });
    const s = sample();
    expect(store.save(s, 9000)).toEqual({ ok: true, savedAt: 9000 });
    const loaded = createSaveStore({ storage }).load({ now: 9500 });
    expect(loaded.source).toBe('main');
    expect(loaded.state).toEqual({ ...s, lastSeen: 9000 });
  });

  it('her kayıtta önceki kayıt yedeğe alınır', () => {
    const storage = memoryStorage();
    const store = createSaveStore({ storage });
    const s = sample();
    store.save(s, 1);
    s.money = 5;
    store.save(s, 2);
    expect(JSON.parse(storage.getItem(CONFIG.save.backupKey)).savedAt).toBe(1);
    expect(JSON.parse(storage.getItem(CONFIG.save.key)).savedAt).toBe(2);
  });

  it('ana kayıt bozuksa yedekten yükler ve bozuk kaydı kurtarma için saklar', () => {
    const storage = memoryStorage();
    const store = createSaveStore({ storage });
    store.save(sample(), 1);
    store.save(sample(), 2);
    storage.setItem(CONFIG.save.key, '{bozuk');
    const r = createSaveStore({ storage }).load();
    expect(r.source).toBe('backup');
    expect(r.state.units.irgat).toBe(12);
    expect(r.error).toBeTruthy();
    expect(storage.getItem(CONFIG.save.recoveryKey)).toBe('{bozuk');
  });

  it('yedekten yüklendikten sonraki ilk kayıt, iyi yedeğin üzerine bozuk ana kaydı yazmaz', () => {
    const storage = memoryStorage();
    const first = createSaveStore({ storage });
    first.save(sample(), 1);
    first.save(sample(), 2);
    const goodBackup = storage.getItem(CONFIG.save.backupKey);
    storage.setItem(CONFIG.save.key, '{bozuk');
    const store = createSaveStore({ storage });
    const { state } = store.load();
    store.save(state, 3);
    expect(storage.getItem(CONFIG.save.backupKey)).toBe(goodBackup);
  });

  it('ikisi de bozuksa boş başlar ve hatayı bildirir', () => {
    const storage = memoryStorage({ [CONFIG.save.key]: 'x', [CONFIG.save.backupKey]: 'y' });
    const r = createSaveStore({ storage }).load();
    expect(r.state).toBeNull();
    expect(r.error).toBeTruthy();
  });

  it('depolama kullanılamıyorsa hata fırlatmaz', () => {
    const throwing = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceeded');
      },
      removeItem: () => {
        throw new Error('x');
      },
    };
    const store = createSaveStore({ storage: throwing });
    expect(store.load().state).toBeNull();
    expect(store.save(sample()).ok).toBe(false);
    expect(store.clear()).toBe(false);
    expect(createSaveStore({ storage: null }).save(sample()).ok).toBe(false);
  });

  it('clear ana kaydı ve yedeği siler', () => {
    const storage = memoryStorage();
    const store = createSaveStore({ storage });
    store.save(sample(), 1);
    store.save(sample(), 2);
    store.clear();
    expect(store.load().state).toBeNull();
  });
});

describe('açılış (bootGame)', () => {
  const savedWith = (units, savedAt) => {
    const storage = memoryStorage();
    const s = createInitialState(0);
    Object.assign(s.units, units);
    s.totalEarned = 1e9;
    createSaveStore({ storage }).save(s, savedAt);
    return createSaveStore({ storage });
  };

  it('kayıt yoksa yeni oyun, çevrimdışı kazanç yok', () => {
    const { game, offline } = bootGame({ saveStore: createSaveStore({ storage: memoryStorage() }), now: 5 });
    expect(game.state.money).toBe(0);
    expect(offline).toBeNull();
  });

  it('10 dakika sonra açılınca tam verimle kazanç eklenir ve bildirilir', () => {
    const store = savedWith({ irgat: 10 }, 0); // 5/sn × K
    const { game, offline } = bootGame({ saveStore: store, now: 600_000 });
    expect(offline.amount).toBeCloseTo(600 * 5 * K);
    expect(game.state.money).toBeCloseTo(600 * 5 * K);
    expect(game.state.stats.offlineEarned).toBeCloseTo(600 * 5 * K);
    expect(offline.notify).toBe(true);
    expect(game.state.lastSeen).toBe(600_000);
  });

  it('1 gün sonra açılınca üretim azalarak da olsa bütün süre sayılır', () => {
    const store = savedWith({ irgat: 10 }, 0);
    const { offline } = bootGame({ saveStore: store, now: 86_400_000 });
    expect(offline.amount).toBeCloseTo(CO_K(86_400, 5 * K).amount);
    expect(offline.amount).toBeGreaterThan(86_400 * 5 * K * CFG_K.offline.floor);
    expect(offline.capped).toBe(true);
    expect(offline.pestGroups).toBe(CFG_K.pests.maxGroups);
  });

  it('kısa sürede (60 sn altı) kazanç sessizce eklenir', () => {
    const store = savedWith({ irgat: 10 }, 0);
    const { game, offline } = bootGame({ saveStore: store, now: 30_000 });
    expect(game.state.money).toBeCloseTo(30 * 5 * K);
    expect(offline.notify).toBe(false);
  });

  it('saat geri alınmışsa kazanç verilmez ve süre bugünden yeniden başlar', () => {
    const store = savedWith({ irgat: 10 }, 1_000_000);
    const { game, offline } = bootGame({ saveStore: store, now: 0 });
    expect(offline.amount).toBe(0);
    expect(game.state.money).toBe(0);
    expect(game.state.lastSeen).toBe(0);
  });
});

describe('otomatik kayıt', () => {
  it('aralıkla, sekme gizlenince ve sayfa kapanırken kaydeder', () => {
    vi.useFakeTimers();
    const save = vi.fn(() => ({ ok: true, savedAt: 1 }));
    const game = createGame();
    const auto = startAutosave({ game, saveStore: { save }, intervalMs: 10_000, now: () => 1 });

    vi.advanceTimersByTime(30_000);
    expect(save).toHaveBeenCalledTimes(3);

    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(save).toHaveBeenCalledTimes(4);

    window.dispatchEvent(new Event('pagehide'));
    expect(save).toHaveBeenCalledTimes(5);

    auto.stop();
    vi.advanceTimersByTime(30_000);
    window.dispatchEvent(new Event('pagehide'));
    expect(save).toHaveBeenCalledTimes(5);

    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    vi.useRealTimers();
  });
});

describe('5. adım alanlarının kaydı', () => {
  it('yükseltmeler, görevler ve 2x süresi kaydedilip geri yüklenir', () => {
    const s = createInitialState(0);
    s.upgrades = ['keskin-orak'];
    s.quests.claimed = ['k-ilk-adim'];
    s.boosts.adEndsAt = 3_600_000;
    expect(parseSave(serializeSave(s, 1), { now: 1000 })).toEqual(s);
  });

  it('bilinmeyen/tekrarlanan kimlikler atılır, 2x bitişi en fazla 4 saat ileride olabilir', () => {
    const s = sanitizeState(
      {
        upgrades: ['keskin-orak', 'keskin-orak', 'yok'],
        quests: { claimed: ['k-ilk-adim', 'uydurma'] },
        boosts: { adEndsAt: 1e15 },
      },
      1000,
    );
    expect(s.upgrades).toEqual(['keskin-orak']);
    expect(s.quests.claimed).toEqual(['k-ilk-adim']);
    expect(s.boosts.adEndsAt).toBe(1000 + 4 * 3600 * 1000);
  });

  it('eski kayıtta (5. adım öncesi) yeni alanlar varsayılanla gelir', () => {
    const s = sanitizeState({ money: 5, units: { irgat: 2 } }, 0);
    expect(s.upgrades).toEqual([]);
    expect(s.quests.claimed).toEqual([]);
    expect(s.boosts.adEndsAt).toBe(0);
  });
});

describe('çevrimdışıyken reklam çarpanı', () => {
  const M = CONFIG.adBoost.multiplier; // çark sonucu olmayan kayıtta varsayılan çarpan
  const store = (adEndsAt) => {
    const storage = memoryStorage();
    const s = createInitialState(0);
    s.units.irgat = 10; // 5/sn
    s.boosts.adEndsAt = adEndsAt;
    createSaveStore({ storage }).save(s, 0);
    return createSaveStore({ storage });
  };

  it('süre çevrimdışıyken bitmediyse bütün sayılan süre katlanır', () => {
    const { offline } = bootGame({ saveStore: store(3_600_000), now: 600_000 }); // 10 dk
    expect(offline.amount).toBeCloseTo(600 * 5 * K * M);
  });

  it('süre çevrimdışıyken bittiyse yalnızca o kısım katlanır', () => {
    const { offline } = bootGame({ saveStore: store(1_800_000), now: 3_600_000 }); // 30 dk 2x, 30 dk normal
    expect(offline.amount).toBeCloseTo((1800 * M + 1800) * 5 * K);
  });

  it('çarpan yalnızca sürdüğü kadar ve o anki verimle sayılır', () => {
    const { offline } = bootGame({ saveStore: store(4 * 3_600_000), now: 10 * 3_600_000 });
    const plain = CO_K(10 * 3600, 5 * K).amount;
    const firstFour = CO_K(4 * 3600, 5 * K).amount; // çarpanın sürdüğü ilk 4 saatin kazancı
    expect(offline.amount).toBeCloseTo(plain + firstFour * (M - 1), -1);
  });

  it('açılıştan sonra oyun canlı saati kullanır (süre ilerler)', () => {
    let t = 0;
    const { game } = bootGame({ saveStore: store(3_600_000), now: 0, clock: () => t });
    expect(game.boostRemainingSeconds()).toBe(3600);
    t = 3_600_000;
    expect(game.boostRemainingSeconds()).toBe(0);
  });
});
