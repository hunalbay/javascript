import { CONFIG } from '../data/config.js';
import { STAGES } from '../data/stages/index.js';
import { milestoneMultiplier } from './formulas.js';

// Etki türleri (aşama verisindeki `effects`):
//   clickBoost  { perLevel }           tıklama geliri × (1 + perLevel · seviye)
//   groupBoost  { target, perLevel }   hedef birimin geliri × (1 + perLevel · seviye)
//   stageBoost  { perLevel }           aynı aşamadaki tüm birimler × (1 + perLevel · seviye)
// Aynı hedefe gelen bonuslar toplanır, farklı kaynak türleri çarpılır.

const levelOf = (state, id) => state.units?.[id] ?? 0;

/** Tüm birimlerin bonuslarından çarpanları hesaplar. */
export function computeModifiers(state, stages = STAGES) {
  const group = new Map(); // unitId → toplam bonus oranı
  const stageBonus = new Map(); // stageId → toplam bonus oranı
  let click = 0;

  for (const stage of stages) {
    for (const unit of stage.units) {
      const level = levelOf(state, unit.id);
      if (!level || !unit.effects) continue;
      for (const e of unit.effects) {
        const amount = e.perLevel * level;
        if (e.type === 'clickBoost') click += amount;
        else if (e.type === 'groupBoost') group.set(e.target, (group.get(e.target) ?? 0) + amount);
        else if (e.type === 'stageBoost') stageBonus.set(stage.id, (stageBonus.get(stage.id) ?? 0) + amount);
        else throw new Error(`Bilinmeyen etki türü: ${e.type}`);
      }
    }
  }

  return {
    clickMultiplier: 1 + click,
    groupMultiplier: (unitId) => 1 + (group.get(unitId) ?? 0),
    stageMultiplier: (stageId) => 1 + (stageBonus.get(stageId) ?? 0),
  };
}

/** Bir birimin şu anki toplam saniyelik geliri (bütün çarpanlar dahil). */
export function unitIncome(state, stage, unit, config = CONFIG, mods = computeModifiers(state)) {
  const level = levelOf(state, unit.id);
  if (!level || !unit.baseIncome) return 0;
  return (
    unit.baseIncome *
    level *
    milestoneMultiplier(level, config.milestones) *
    (stage.economy.incomeMultiplier ?? 1) *
    mods.groupMultiplier(unit.id) *
    mods.stageMultiplier(stage.id)
  );
}

/** Toplam saniyelik otomatik gelir: bütün aşamalardaki birimlerin toplamı. */
export function incomePerSecond(state, config = CONFIG, stages = STAGES) {
  const mods = computeModifiers(state, stages);
  let total = 0;
  for (const stage of stages) {
    for (const unit of stage.units) total += unitIncome(state, stage, unit, config, mods);
  }
  return total;
}

/**
 * Tek bir "Üretim Yap" basışının değeri:
 * (taban + saniyelik gelirin payı) × tıklama çarpanı. Otomatik gelirden ayrı hesaplanır.
 */
export function clickValue(state, config = CONFIG, ips = incomePerSecond(state, config)) {
  const mult = state.units ? computeModifiers(state).clickMultiplier : 1;
  return (config.click.base + config.click.incomeShare * ips) * mult;
}
