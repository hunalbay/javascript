import { adMultiplier } from './boosts.js';
import { CONFIG } from '../data/config.js';
import { SHOP, findShopItem } from '../data/shop/index.js';

// Market etkileri: saf fonksiyonlar. Süreli etkilerin bitiş anı state.shop.ends içinde (duvar saati, ms).

const byType = (type) => SHOP.filter((i) => i.effect.type === type);

/** Kalıcı ürünün sahip olunan seviyesi. */
export const shopLevel = (state, id) => state.shop?.levels?.[id] ?? 0;

/** Ürünün en fazla seviyesi (yalnızca kalıcı ürünlerde anlamlı). */
export const maxLevel = (item) => (item.kind === 'permanent' ? item.prices.length : Infinity);

/** Ürünün şu anki fiyatı (kalıcı üründe seviyeye göre); en üst seviyedeyse null. */
export function shopPrice(state, item) {
  if (item.kind !== 'permanent') return item.price;
  return item.prices[shopLevel(state, item.id)] ?? null;
}

/** Süreli etkinin kalan süresi (saniye). key: potion | bait | steward */
export const timedRemaining = (state, key, nowMs) => Math.max(0, ((state.shop?.ends?.[key] ?? 0) - nowMs) / 1000);

/** Kalıcı gelir çarpanı (Bereket). */
export function permanentIncomeMultiplier(state) {
  let bonus = 0;
  for (const item of byType('incomeBonus')) bonus += item.effect.perLevel * shopLevel(state, item.id);
  return 1 + bonus;
}

/** Çevrimdışı kazancın sayılacağı en uzun süre (saniye): ayar + Uzun Mesai. */
export function offlineMaxSeconds(state, config = CONFIG) {
  let extra = 0;
  for (const item of byType('offlineHours')) extra += item.effect.hours * 3600 * shopLevel(state, item.id);
  return config.offline.fullSeconds + extra; // %100 verimli çevrimdışı süre
}

const potionItem = () => byType('potion')[0];
const potionMultiplier = () => potionItem()?.effect.multiplier ?? 1;

/** Haşere bekleme süresi çarpanı (Haşere Yemi aktifken < 1). */
export function baitFactor(state, nowMs) {
  const item = byType('bait')[0];
  return item && timedRemaining(state, 'bait', nowMs) > 0 ? item.effect.spawnFactor : 1;
}

/** Kâhya aktif mi? */
export const stewardActive = (state, nowMs) => timedRemaining(state, 'steward', nowMs) > 0;

/** Şu anki toplam geçici kazanç çarpanı: reklam × iksir. */
export function totalBoostMultiplier(state, nowMs, config = CONFIG) {
  const ad = (state.boosts?.adEndsAt ?? 0) > nowMs ? adMultiplier(state, config) : 1;
  const potion = timedRemaining(state, 'potion', nowMs) > 0 ? potionMultiplier() : 1;
  return ad * potion;
}

/**
 * [fromMs, toMs] aralığının "çarpanlı süre" karşılığı (saniye).
 * Reklam ve iksir aralığın ortasında bitebilir; ikisi birlikte aktifken çarpanlar çarpılır.
 * Her iki etki de yalnızca bitiş anına kadar sürer, bu yüzden aralığın başından itibaren sayılır.
 */
export function effectiveSecondsBetween(state, fromMs, toMs, config = CONFIG) {
  if (!(toMs > fromMs)) return 0;
  return (toMs - fromMs) / 1000 + extraBoostSeconds(state, fromMs, toMs, config);
}

/** Aralıktaki çarpan katkısı (saniye): effectiveSecondsBetween − gerçek süre. */
export function extraBoostSeconds(state, fromMs, toMs, config = CONFIG) {
  if (!(toMs > fromMs)) return 0;
  const within = (end) => Math.max(0, Math.min(end, toMs) - fromMs) / 1000;
  const a = within(state.boosts?.adEndsAt ?? 0);
  const p = within(state.shop?.ends?.potion ?? 0);
  const A = adMultiplier(state, config) - 1;
  const P = potionMultiplier() - 1;
  return a * A + p * P + Math.min(a, p) * A * P;
}

const TIMED_KEY = { potion: 'potion', bait: 'bait', steward: 'steward' };
/** Süreli ürünün state.shop.ends içindeki anahtarı. */
export const timedKey = (item) => TIMED_KEY[item.effect.type];

/**
 * Satın alınabilir mi?
 * @returns { ok, reason?: 'unknown' | 'max' | 'gems', price }
 */
export function canBuy(state, id, nowMs, { infiniteGems = state.admin?.infiniteGems === true } = {}) {
  const item = findShopItem(id);
  if (!item) return { ok: false, reason: 'unknown' };
  const price = shopPrice(state, item);
  if (price == null) return { ok: false, reason: 'max', price: null };
  if (item.kind === 'timed' && timedRemaining(state, timedKey(item), nowMs) >= item.effect.maxSeconds) {
    return { ok: false, reason: 'max', price };
  }
  if (!infiniteGems && state.gems < price) return { ok: false, reason: 'gems', price };
  return { ok: true, price };
}
