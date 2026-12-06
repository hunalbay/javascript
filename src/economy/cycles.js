import { CONFIG } from '../data/config.js';
import { milestonesReached } from './formulas.js';

// Üretim döngüsü: gelirli birim parasını döngü dolunca topluca öder.
// Döngü ilerlemesi oyun içinde tutulur, kaydedilmez (yeniden açılışta çubuk baştan başlar;
// aradaki süre zaten çevrimdışı kazanç olarak verilir).

/** Birimin aşama içindeki gelirli sırasına göre taban döngü süresi (sn). */
export function baseCycleSeconds(unit, stage, config = CONFIG) {
  if (unit.cycleSeconds) return unit.cycleSeconds;
  const list = config.cycle.baseSeconds;
  const index = stage.units.filter((u) => u.baseIncome > 0).indexOf(unit);
  return list[Math.min(Math.max(index, 0), list.length - 1)];
}

/** Seviyeye göre döngü: her seviye biraz, her yıldız çok kısaltır. { seconds, fast } — fast: tam hız. */
export function unitCycle(unit, stage, level, config = CONFIG) {
  const { starFactor, levelFactor = 1, minSeconds } = config.cycle;
  const steps = Math.max(0, (level ?? 1) - 1);
  const raw =
    baseCycleSeconds(unit, stage, config) * levelFactor ** steps * starFactor ** milestonesReached(level, config.milestones);
  return raw <= minSeconds ? { seconds: minSeconds, fast: true } : { seconds: raw, fast: false };
}

/**
 * Döngüleri dt saniye ilerletir ve ödenecek parayı döner.
 * rates: [{ unit, stage, level, rate }] — rate: o anki saniyelik gelir (0 ise birim durur).
 * factor: geçici çarpanlar (reklam süresi, haşere kaybı) — para çarpılır, hız değişmez.
 * progress: Map unitId → { t, bank } (yerinde güncellenir).
 */
export function advanceCycles(progress, rates, dt, factor = 1, config = CONFIG) {
  let paid = 0;
  const completed = [];
  for (const { unit, stage, level, rate } of rates) {
    if (!(rate > 0)) continue; // durmuş birimin döngüsü bekler
    const due = rate * dt * factor;
    const c = unitCycle(unit, stage, level, config);
    if (c.fast) {
      paid += due;
      progress.delete(unit.id);
      continue;
    }
    const p = progress.get(unit.id) ?? { t: 0, bank: 0 };
    p.t += dt;
    p.bank += due;
    if (p.t >= c.seconds) {
      paid += p.bank;
      completed.push({ unitId: unit.id, amount: p.bank });
      p.bank = 0;
      p.t %= c.seconds;
    }
    progress.set(unit.id, p);
  }
  return { paid, completed };
}
