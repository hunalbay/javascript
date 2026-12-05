import { CONFIG } from '../data/config.js';

// Reklam ödülü (TEST SİMÜLASYONU): belirli süre boyunca bütün kazanç ×multiplier.
// Bitiş anı duvar saatiyle (ms) tutulur; böylece sayfa yenilense de süre devam eder.

export const boostRemainingSeconds = (state, nowMs) => Math.max(0, ((state.boosts?.adEndsAt ?? 0) - nowMs) / 1000);

export const isBoostActive = (state, nowMs) => boostRemainingSeconds(state, nowMs) > 0;

export const boostMultiplier = (state, nowMs, config = CONFIG) =>
  isBoostActive(state, nowMs) ? config.adBoost.multiplier : 1;

/**
 * [fromMs, toMs] aralığının kaç saniyesinin çarpanlı geçtiği.
 * Süre aralığın ortasında bittiyse yalnızca o kısım sayılır.
 */
export function boostedSecondsBetween(state, fromMs, toMs) {
  const end = state.boosts?.adEndsAt ?? 0;
  if (!(toMs > fromMs) || end <= fromMs) return 0;
  return (Math.min(end, toMs) - fromMs) / 1000;
}

/** Ödülü uygular: süreye `durationSeconds` ekler, toplam `maxSeconds`'ı aşamaz. */
export function applyAdBoost(state, nowMs, config = CONFIG) {
  const { durationSeconds, maxSeconds } = config.adBoost;
  const remaining = boostRemainingSeconds(state, nowMs);
  const next = Math.min(remaining + durationSeconds, maxSeconds);
  state.boosts.adEndsAt = nowMs + next * 1000;
  return { addedSeconds: next - remaining, remainingSeconds: next };
}

export const canExtendBoost = (state, nowMs, config = CONFIG) =>
  boostRemainingSeconds(state, nowMs) < config.adBoost.maxSeconds;
