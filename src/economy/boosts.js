import { CONFIG } from '../data/config.js';
import { SHOP } from '../data/shop/index.js';

// Reklam ödülü (TEST SİMÜLASYONU): belirli süre boyunca bütün kazanç ×multiplier.
// Bitiş anı duvar saatiyle (ms) tutulur; böylece sayfa yenilense de süre devam eder.

export const boostRemainingSeconds = (state, nowMs) => Math.max(0, ((state.boosts?.adEndsAt ?? 0) - nowMs) / 1000);

export const isBoostActive = (state, nowMs) => boostRemainingSeconds(state, nowMs) > 0;

/** Çarktan çıkan çarpan (eski kayıtlarda yoksa varsayılan). */
export const adMultiplier = (state, config = CONFIG) => state.boosts?.adMult ?? config.adBoost.multiplier;

export const boostMultiplier = (state, nowMs, config = CONFIG) =>
  isBoostActive(state, nowMs) ? adMultiplier(state, config) : 1;

/** Çarkı çevirir: dilim seçer, çarpanı kaydeder. */
function spin(state, config, rng) {
  const { wheel } = config.adBoost;
  const index = Math.min(wheel.length - 1, Math.floor(rng() * wheel.length));
  state.boosts.adMult = wheel[index];
  state.boosts.wheelIndex = index;
  return { index, multiplier: wheel[index] };
}

/**
 * [fromMs, toMs] aralığının kaç saniyesinin çarpanlı geçtiği.
 * Süre aralığın ortasında bittiyse yalnızca o kısım sayılır.
 */
export function boostedSecondsBetween(state, fromMs, toMs) {
  const end = state.boosts?.adEndsAt ?? 0;
  if (!(toMs > fromMs) || end <= fromMs) return 0;
  return (Math.min(end, toMs) - fromMs) / 1000;
}

/**
 * Ödülü uygular: süreye `durationSeconds` ekler, toplam `maxSeconds`'ı aşamaz.
 * Süre bitmişse önce çark döner (yeni çarpan, yeniden çevirme hakkı sıfırlanır);
 * süre devam ediyorsa çarpan korunur, yalnızca süre uzar.
 */
export function applyAdBoost(state, nowMs, config = CONFIG, rng = Math.random) {
  const { durationSeconds, maxSeconds } = config.adBoost;
  const remaining = boostRemainingSeconds(state, nowMs);
  const spun = remaining <= 0 ? spin(state, config, rng) : null;
  if (spun) state.boosts.respinsUsed = 0;
  const next = Math.min(remaining + durationSeconds, maxSeconds);
  state.boosts.adEndsAt = nowMs + next * 1000;
  return { addedSeconds: next - remaining, remainingSeconds: next, spun: !!spun, ...(spun ?? {}), multiplier: adMultiplier(state, config) };
}

/** Bir süre içindeki yeniden çevirme hakkı (config: sınırsız; eski market ürünü varsa eklenir). */
export function respinLimit(state, config = CONFIG) {
  let extra = 0;
  for (const item of SHOP) if (item.effect.type === 'respins') extra += item.effect.perLevel * (state.shop?.levels?.[item.id] ?? 0);
  return config.adBoost.respins + extra;
}

/** Bu süre içinde yeniden çevirme hakkı kaldı mı? */
export const canRespin = (state, nowMs, config = CONFIG) =>
  isBoostActive(state, nowMs) && (state.boosts.respinsUsed ?? 0) < respinLimit(state, config);

/** Reklamla yeniden çevirme: süre değişmez, yeni çarpan eskisinin yerine geçer (düşük de çıkabilir). */
export function respinAdBoost(state, nowMs, config = CONFIG, rng = Math.random) {
  if (!canRespin(state, nowMs, config)) return { ok: false, reason: isBoostActive(state, nowMs) ? 'used' : 'inactive' };
  state.boosts.respinsUsed = (state.boosts.respinsUsed ?? 0) + 1;
  return { ok: true, ...spin(state, config, rng) };
}

export const canExtendBoost = (state, nowMs, config = CONFIG) =>
  boostRemainingSeconds(state, nowMs) < config.adBoost.maxSeconds;
