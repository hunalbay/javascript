import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import {
  generateKeyPair,
  signGiftCode,
  verifyGiftCode,
  parseGiftCode,
  createPlayerId,
  isPlayerId,
  normalizePlayerId,
} from '../src/systems/giftCodes.js';
import { createGame } from '../src/core/game.js';
import { createInitialState } from '../src/core/state.js';
import { sanitizeState } from '../src/systems/save.js';
import { createApp } from '../src/ui/app.js';
import { redeemGiftCode } from '../src/ui/components/giftPanel.js';
import { createAdminStore, keysMatch } from '../src/admin/store.js';

let keys;
let otherKeys;
beforeAll(async () => {
  keys = await generateKeyPair();
  otherKeys = await generateKeyPair();
});

const memoryStorage = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};

describe('oyuncu kodu', () => {
  it('XXXX-XXXX biçiminde ve karışan karakter içermez', () => {
    for (let i = 0; i < 50; i++) {
      const id = createPlayerId();
      expect(isPlayerId(id)).toBe(true);
      expect(id).not.toMatch(/[01OI]/);
    }
  });

  it('yazım farklarını düzeltir', () => {
    expect(normalizePlayerId(' k7q2 9xmp ')).toBe('K7Q2-9XMP');
    expect(normalizePlayerId('K7Q29XMP')).toBe('K7Q2-9XMP');
    expect(normalizePlayerId('K7Q2-9XM')).toBeNull();
    expect(normalizePlayerId('K7Q2-9XM0')).toBeNull(); // 0 kullanılmaz
  });

  it('her yeni oyunda farklı kod üretilir, kayıtta korunur', () => {
    const a = createInitialState(1);
    const b = createInitialState(1);
    expect(a.player.id).not.toBe(b.player.id);
    expect(sanitizeState(a, 1).player.id).toBe(a.player.id);
    expect(isPlayerId(sanitizeState({ player: { id: 'kötü' } }, 1).player.id)).toBe(true);
  });
});

describe('kod imzalama ve doğrulama', () => {
  it('geçerli hediye kodu doğrulanır', async () => {
    const code = await signGiftCode({ type: 'gift', playerId: 'K7Q2-9XMP', gems: 50 }, keys.privateJwk);
    expect(code.startsWith('FTH1.')).toBe(true);
    const p = await verifyGiftCode(code, keys.publicJwk);
    expect(p).toMatchObject({ v: 1, t: 'gift', p: 'K7Q2-9XMP', g: 50 });
  });

  it('başka anahtarla imzalanmış kod reddedilir', async () => {
    const code = await signGiftCode({ type: 'gift', playerId: 'K7Q2-9XMP', gems: 50 }, otherKeys.privateJwk);
    await expect(verifyGiftCode(code, keys.publicJwk)).rejects.toThrow('Kod geçersiz.');
  });

  it('elmas miktarı değiştirilmiş kod reddedilir', async () => {
    const code = await signGiftCode({ type: 'gift', playerId: 'K7Q2-9XMP', gems: 50 }, keys.privateJwk);
    const [prefix, body, sig] = code.split('.');
    const payload = JSON.parse(atob(body.replace(/-/g, '+').replace(/_/g, '/')));
    payload.g = 999999;
    const forged = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    await expect(verifyGiftCode(`${prefix}.${forged}.${sig}`, keys.publicJwk)).rejects.toThrow('Kod geçersiz.');
  });

  it('bozuk veya yanlış biçimli kod anlaşılır hata verir', async () => {
    expect(() => parseGiftCode('merhaba')).toThrow('Bu bir hediye kodu değil.');
    expect(() => parseGiftCode('FTH1.@@@.@@@')).toThrow('Kod eksik veya bozuk');
    await expect(verifyGiftCode('FTH1.a.b', null)).rejects.toThrow('henüz etkin değil');
  });

  it('kopyalarken araya giren boşluklar sorun olmaz', async () => {
    const code = await signGiftCode({ type: 'admin', playerId: 'K7Q2-9XMP' }, keys.privateJwk);
    const spaced = `  ${code.slice(0, 40)}\n${code.slice(40)}  `;
    expect((await verifyGiftCode(spaced, keys.publicJwk)).t).toBe('admin');
  });

  it('geçersiz miktar imzalanamaz', async () => {
    await expect(signGiftCode({ type: 'gift', playerId: 'K7Q2-9XMP', gems: 0 }, keys.privateJwk)).rejects.toThrow();
    await expect(signGiftCode({ type: 'gift', playerId: 'yanlış', gems: 5 }, keys.privateJwk)).rejects.toThrow();
  });
});

describe('kodu oyunda kullanma', () => {
  const setup = () => {
    const state = createInitialState(1);
    state.player.id = 'K7Q2-9XMP';
    return createGame({ state, now: () => 1 });
  };
  const opts = () => ({ verify: verifyGiftCode, publicKey: keys.publicJwk });

  it('hediye kodu elmas ekler ve bir kez kullanılır', async () => {
    const game = setup();
    const code = await signGiftCode({ type: 'gift', playerId: 'K7Q2-9XMP', gems: 120 }, keys.privateJwk);
    const r = await redeemGiftCode(game, code, opts());
    expect(r).toMatchObject({ ok: true, gems: 120, message: '120 elmas eklendi!' });
    expect(game.state.gems).toBe(120);
    expect(game.state.stats.gemsGifted).toBe(120);
    const again = await redeemGiftCode(game, code, opts());
    expect(again).toMatchObject({ ok: false, message: 'Bu kod daha önce kullanılmış.' });
    expect(game.state.gems).toBe(120);
  });

  it('başka oyuncunun kodu çalışmaz', async () => {
    const game = setup();
    const code = await signGiftCode({ type: 'gift', playerId: 'AAAA-BBBB', gems: 120 }, keys.privateJwk);
    expect(await redeemGiftCode(game, code, opts())).toMatchObject({ ok: false, message: 'Bu kod başka bir oyuncu için üretilmiş.' });
    expect(game.state.gems).toBe(0);
  });

  it('yönetici kodu sınırsız elmas açar: harcama elmas azaltmaz', async () => {
    const game = setup();
    const code = await signGiftCode({ type: 'admin', playerId: 'K7Q2-9XMP' }, keys.privateJwk);
    expect(await redeemGiftCode(game, code, opts())).toMatchObject({ ok: true, type: 'admin' });
    expect(game.infiniteGems).toBe(true);
    expect(game.buyShopItem('zaman-4').ok).toBe(true);
    expect(game.buyShopItem('bereket').ok).toBe(true);
    expect(game.state.gems).toBe(0);
    expect(game.state.shop.levels.bereket).toBe(1);
  });

  it('herkese açık kod her oyuncuda bir kez çalışır ve adıyla görünür', async () => {
    const code = await signGiftCode({ type: 'gift', playerId: '*', gems: 1000, label: 'ONUR1993' }, keys.privateJwk);
    const a = setup();
    const b = createGame({ state: { ...createInitialState(1), player: { id: 'ZZZZ-2222' } }, now: () => 1 });
    expect(await redeemGiftCode(a, code, opts())).toMatchObject({ ok: true, gems: 1000, message: 'ONUR1993: 1000 elmas eklendi!' });
    expect(await redeemGiftCode(b, code, opts())).toMatchObject({ ok: true, gems: 1000 });
    expect(await redeemGiftCode(a, code, opts())).toMatchObject({ ok: false, message: 'Bu kod daha önce kullanılmış.' });
    expect(a.state.gems).toBe(1000);
    expect(b.state.gems).toBe(1000);
  });

  it('süresi dolmuş kod çalışmaz', async () => {
    const code = await signGiftCode({ type: 'gift', playerId: '*', gems: 50, expiresAt: 1000 }, keys.privateJwk);
    const late = createGame({ state: createInitialState(1), now: () => 2000 });
    expect(await redeemGiftCode(late, code, opts())).toMatchObject({ ok: false, message: 'Bu kodun süresi dolmuş.' });
    const early = createGame({ state: createInitialState(1), now: () => 500 });
    expect(await redeemGiftCode(early, code, opts())).toMatchObject({ ok: true, gems: 50 });
  });

  it('yönetici kodu herkese açık üretilemez; geçersiz ad reddedilir', async () => {
    await expect(signGiftCode({ type: 'admin', playerId: '*' }, keys.privateJwk)).rejects.toThrow();
    await expect(signGiftCode({ type: 'gift', playerId: '*', gems: 5, label: 'x'.repeat(30) }, keys.privateJwk)).rejects.toThrow();
  });

  it('kullanılmış kodlar ve yönetici modu kayıtta korunur', () => {
    const s = createInitialState(1);
    s.gifts.redeemed = ['abcdefgh1', 'abcdefgh1', 42];
    s.admin.infiniteGems = true;
    const clean = sanitizeState(s, 1);
    expect(clean.gifts.redeemed).toEqual(['abcdefgh1']);
    expect(clean.admin.infiniteGems).toBe(true);
    expect(sanitizeState({ admin: { infiniteGems: 'evet' } }, 1).admin.infiniteGems).toBe(false);
  });
});

describe('hediye kodu arayüzü', () => {
  let root;
  let app;
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    const state = createInitialState(0);
    state.player.id = 'K7Q2-9XMP';
    app = createApp(root, { game: createGame({ state, now: () => 1 }), autoStart: false, now: () => 1, giftPublicKey: keys.publicJwk });
  });
  const $ = (s) => root.querySelector(s);

  it('oyuncu kodu görünür; kod kullanılınca elmas ve HUD güncellenir', async () => {
    expect($('.gift__id').textContent).toBe('K7Q2-9XMP');
    $('.gift textarea').value = await signGiftCode({ type: 'gift', playerId: 'K7Q2-9XMP', gems: 7 }, keys.privateJwk);
    $('.gift .btn--primary').click();
    await new Promise((r) => setTimeout(r, 50));
    expect(app.game.state.gems).toBe(7);
    expect($('.gift .card__row .card__feedback').textContent).toBe('7 elmas eklendi!');
    expect($('.hud__pill--gems .hud__value').textContent).toBe('7');
    expect($('.gift textarea').value).toBe('');
  });

  it('yönetici modunda elmas ∞ görünür', async () => {
    $('.gift textarea').value = await signGiftCode({ type: 'admin', playerId: 'K7Q2-9XMP' }, keys.privateJwk);
    $('.gift .btn--primary').click();
    await new Promise((r) => setTimeout(r, 50));
    expect($('.hud__pill--gems .hud__value').textContent).toBe('∞');
    expect($('.market__balance-value').textContent).toBe('∞');
    expect($('.market__item[data-item="bereket"] .market__buy').disabled).toBe(false);
  });

  it('hatalı kodda hata mesajı görünür', async () => {
    $('.gift textarea').value = 'yanlış';
    $('.gift .btn--primary').click();
    await new Promise((r) => setTimeout(r, 20));
    expect($('.gift .card__feedback.is-error').textContent).toBe('Bu bir hediye kodu değil.');
  });
});

describe('yönetici deposu', () => {
  it('anahtar kaydedilir, yedeklenir ve yedekten geri yüklenir', () => {
    const store = createAdminStore(memoryStorage());
    expect(store.loadKeys()).toBeNull();
    store.saveKeys(keys);
    expect(keysMatch(store.loadKeys().publicJwk, keys.publicJwk)).toBe(true);
    const backup = store.backupText();
    const other = createAdminStore(memoryStorage());
    other.saveKeys(other.parseBackup(backup));
    expect(other.loadKeys().privateJwk.d).toBe(keys.privateJwk.d);
    expect(() => other.parseBackup('{"format":"x"}')).toThrow('yedeği değil');
    store.clearKeys();
    expect(store.loadKeys()).toBeNull();
  });

  it('anahtar eşleşme kontrolü', () => {
    expect(keysMatch(keys.publicJwk, otherKeys.publicJwk)).toBe(false);
    expect(keysMatch(null, keys.publicJwk)).toBe(false);
  });
});
