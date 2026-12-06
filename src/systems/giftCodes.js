// Hediye ve yönetici kodları: ECDSA P-256 + SHA-256 ile imzalanır (Web Crypto).
//
// Kod biçimi:  FTH1.<yük (base64url JSON)>.<imza (base64url, 64 bayt)>
// Yük:         { v: 1, t: 'gift' | 'admin', p: oyuncu kodu veya '*' (herkes), g: elmas (gift),
//                n: tekil kimlik, i: üretim zamanı, e?: son kullanma zamanı (ms), l?: kod adı }
//
// Herkese açık hediye kodu ('*') her oyun kaydında bir kez kullanılabilir. Sunucu olmadığı için
// "ilk X kişi" sınırı uygulanamaz; bunun yerine son kullanma zamanı (e) kullanılır.
// Yönetici (sınırsız elmas) kodu her zaman tek bir oyuncuya bağlıdır.
//
// Oyun yalnızca açık anahtarı bilir ve doğrular. İmzalama yalnızca yönetici sayfasında (admin.html),
// yöneticinin tarayıcısındaki gizli anahtarla yapılır.

export const GIFT_PREFIX = 'FTH1';
export const MAX_GIFT_GEMS = 1_000_000;
export const EVERYONE = '*';
export const MAX_LABEL_LENGTH = 24;
const LABEL_RE = /^[\p{L}\p{N} _.!-]+$/u;

/** Kod adını temizler (boşsa null). */
export function cleanLabel(text) {
  const label = String(text ?? '').trim().replace(/\s+/g, ' ');
  return label ? label : null;
}
export const isValidLabel = (l) => typeof l === 'string' && l.length >= 1 && l.length <= MAX_LABEL_LENGTH && LABEL_RE.test(l);
const ALGO = { name: 'ECDSA', namedCurve: 'P-256' };
const SIGN = { name: 'ECDSA', hash: 'SHA-256' };
const PLAYER_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // karışan karakterler (0/O, 1/I) yok
const PLAYER_RE = /^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/;

const subtleOf = (subtle) => subtle ?? globalThis.crypto?.subtle;

function randomBytes(n) {
  const bytes = new Uint8Array(n);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let i = 0; i < n; i++) bytes[i] = Math.floor(Math.random() * 256);
  return bytes;
}

/** Yeni oyuncu kodu: XXXX-XXXX (40 bit). */
export function createPlayerId() {
  const chars = [...randomBytes(8)].map((b) => PLAYER_ALPHABET[b % 32]);
  return `${chars.slice(0, 4).join('')}-${chars.slice(4).join('')}`;
}

export const isPlayerId = (id) => typeof id === 'string' && PLAYER_RE.test(id);

/** Kullanıcının yazdığı oyuncu kodunu düzeltir (küçük harf, boşluk, tiresiz). Geçersizse null. */
export function normalizePlayerId(text) {
  const raw = String(text ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (raw.length !== 8) return null;
  const id = `${raw.slice(0, 4)}-${raw.slice(4)}`;
  return isPlayerId(id) ? id : null;
}

// ——— base64url ———
function toB64url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(text) {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
const enc = (s) => new TextEncoder().encode(s);

/** Kodu parçalarına ayırır. Biçim bozuksa Türkçe mesajlı hata fırlatır. */
export function parseGiftCode(code) {
  const parts = String(code ?? '').trim().replace(/\s+/g, '').split('.');
  if (parts.length !== 3 || parts[0] !== GIFT_PREFIX) throw new Error('Bu bir hediye kodu değil.');
  let payload;
  let signature;
  try {
    payload = JSON.parse(new TextDecoder().decode(fromB64url(parts[1])));
    signature = fromB64url(parts[2]);
  } catch {
    throw new Error('Kod eksik veya bozuk. Tamamını kopyaladığından emin ol.');
  }
  validatePayload(payload);
  return { payload, signature, signed: `${parts[0]}.${parts[1]}` };
}

function validatePayload(p) {
  const ok =
    p &&
    p.v === 1 &&
    (p.t === 'gift' || p.t === 'admin') &&
    (isPlayerId(p.p) || (p.t === 'gift' && p.p === EVERYONE)) &&
    typeof p.n === 'string' &&
    (p.e === undefined || (Number.isInteger(p.e) && p.e > 0)) &&
    (p.l === undefined || isValidLabel(p.l)) &&
    /^[A-Za-z0-9_-]{8,32}$/.test(p.n) &&
    (p.t !== 'gift' || (Number.isInteger(p.g) && p.g > 0 && p.g <= MAX_GIFT_GEMS));
  if (!ok) throw new Error('Kod eksik veya bozuk. Tamamını kopyaladığından emin ol.');
}

/** Açık anahtarı (JWK) doğrulama için içe aktarır. */
export const importPublicKey = (jwk, subtle) => subtleOf(subtle).importKey('jwk', jwk, ALGO, false, ['verify']);
/** Gizli anahtarı (JWK) imzalama için içe aktarır. */
export const importPrivateKey = (jwk, subtle) => subtleOf(subtle).importKey('jwk', jwk, ALGO, false, ['sign']);

/** Yeni anahtar çifti üretir; JWK olarak döner: { publicJwk, privateJwk } */
export async function generateKeyPair(subtle) {
  const s = subtleOf(subtle);
  const pair = await s.generateKey(ALGO, true, ['sign', 'verify']);
  const publicJwk = await s.exportKey('jwk', pair.publicKey);
  const privateJwk = await s.exportKey('jwk', pair.privateKey);
  const clean = ({ kty, crv, x, y, d }) => (d ? { kty, crv, x, y, d } : { kty, crv, x, y });
  return { publicJwk: clean(publicJwk), privateJwk: clean(privateJwk) };
}

/**
 * Kod üretir (yönetici sayfası ve testler).
 * @param data { type: 'gift'|'admin', playerId ('*' = herkes), gems?, expiresAt? (ms), label?, now? }
 */
export async function signGiftCode(data, privateJwk, subtle) {
  const payload = { v: 1, t: data.type, p: data.playerId, n: toB64url(randomBytes(9)), i: data.now ?? Date.now() };
  if (data.type === 'gift') payload.g = data.gems;
  if (data.expiresAt != null) payload.e = Math.floor(data.expiresAt);
  const label = cleanLabel(data.label);
  if (label) payload.l = label;
  validatePayload(payload);
  const key = await importPrivateKey(privateJwk, subtle);
  const signed = `${GIFT_PREFIX}.${toB64url(enc(JSON.stringify(payload)))}`;
  const signature = new Uint8Array(await subtleOf(subtle).sign(SIGN, key, enc(signed)));
  return `${signed}.${toB64url(signature)}`;
}

/**
 * Kodu doğrular; geçerliyse yükü döner, değilse Türkçe mesajlı hata fırlatır.
 * Oyuncu kodu, süre ve tekrar kullanım kontrolü oyunda (game.redeemGift) yapılır.
 */
export async function verifyGiftCode(code, publicJwk, subtle) {
  if (!publicJwk) throw new Error('Hediye kodları henüz etkin değil.');
  if (!subtleOf(subtle)) throw new Error('Bu tarayıcı hediye kodlarını doğrulayamıyor.');
  const { payload, signature, signed } = parseGiftCode(code);
  const key = await importPublicKey(publicJwk, subtle);
  const valid = await subtleOf(subtle).verify(SIGN, key, signature, enc(signed));
  if (!valid) throw new Error('Kod geçersiz.');
  return payload;
}
