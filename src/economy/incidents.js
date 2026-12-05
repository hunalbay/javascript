import { STAGES } from '../data/stages/index.js';

// Olay hesapları: saf fonksiyonlar (rastgelelik ve saat dışarıdan verilir).

const randomBetween = ([min, max], rng) => min + rng() * (max - min);

/** Olay çıkabilecek birimler: sahip olunan, gelir üreten ve olay tanımı olan birimler. */
export function incidentCandidates(state, stages = STAGES) {
  const list = [];
  for (const stage of stages) {
    for (const unit of stage.units) {
      if (unit.incident && unit.baseIncome > 0 && (state.units?.[unit.id] ?? 0) > 0) list.push(unit);
    }
  }
  return list;
}

/** Birim şu anda bir olay yüzünden duruyor mu? */
export const isUnitStopped = (state, unitId) => state.incidents?.active?.unitId === unitId;

/** Bir olay çözüldükten sonra sıradakine kadar geçecek süre (ms). */
export const nextIncidentDelayMs = (config, rng = Math.random) =>
  randomBetween(config.incidents.intervalHours, rng) * 3_600_000;

/** Çözmek için gereken dokunuş sayısı (tam sayı, sınırlar dahil). */
export function requiredTaps(config, rng = Math.random) {
  const [min, max] = config.incidents.taps;
  return Math.min(max, min + Math.floor(rng() * (max - min + 1)));
}
