import { CONFIG } from '../data/config.js';
import { STAGES } from '../data/stages/index.js';
import { findUpgrade } from '../data/upgrades/index.js';
import { milestoneMultiplier, supportMultiplier, effectAmount } from './formulas.js';
import { isUnitStopped } from './incidents.js';
import { permanentIncomeMultiplier } from './shop.js';
import { prestigeMultiplier } from './prestige.js';
import { cycleSpeedMultiplier } from './cycles.js';

// Etki türleri (aşama verisindeki `effects`):
//   clickBoost  { perLevel }           tıklama geliri × (1 + perLevel · seviye)
//   groupBoost  { target, perLevel }   hedef birimin geliri × (1 + perLevel · seviye)
//   stageBoost  { base?, perLevel }    aynı aşamadaki tüm birimler × (1 + base + perLevel · (seviye − 1))
//               (base yoksa perLevel; destek birimlerinde hepsi ayrıca her 25 seviyede katlanır)
// Aynı hedefe gelen birim bonusları toplanır, farklı kaynak türleri çarpılır.
// Yükseltmeler (data/upgrades) ayrıca çarpan olarak uygulanır.

const levelOf = (state, id) => state.units?.[id] ?? 0;

/** Tüm birimlerin bonuslarından çarpanları hesaplar. */
export function computeModifiers(state, stages = STAGES) {
  const group = new Map(); // unitId → toplam bonus oranı
  const stageBonus = new Map(); // stageId → toplam bonus oranı
  let click = 0;
  const upgradeUnit = new Map(); // unitId → çarpan
  const upgradeStage = new Map(); // stageId → çarpan
  let upgradeClick = 1;

  for (const id of state.upgrades ?? []) {
    const e = findUpgrade(id)?.effect;
    if (!e) continue;
    if (e.type === 'unitMultiplier') upgradeUnit.set(e.target, (upgradeUnit.get(e.target) ?? 1) * e.multiplier);
    else if (e.type === 'stageMultiplier') upgradeStage.set(e.stage, (upgradeStage.get(e.stage) ?? 1) * e.multiplier);
    else if (e.type === 'clickMultiplier') upgradeClick *= e.multiplier;
    else throw new Error(`Bilinmeyen yükseltme etkisi: ${e.type}`);
  }

  for (const stage of stages) {
    for (const unit of stage.units) {
      const level = levelOf(state, unit.id);
      if (!level || !unit.effects) continue;
      // Destek birimi (gelirsiz): bonus her 25 seviyede büyür
      const boost = unit.baseIncome > 0 ? 1 : supportMultiplier(level, CONFIG.support);
      for (const e of unit.effects) {
        const amount = effectAmount(e, level, boost);
        if (e.type === 'clickBoost') click += amount;
        else if (e.type === 'groupBoost') group.set(e.target, (group.get(e.target) ?? 0) + amount);
        else if (e.type === 'stageBoost') stageBonus.set(stage.id, (stageBonus.get(stage.id) ?? 0) + amount);
        else throw new Error(`Bilinmeyen etki türü: ${e.type}`);
      }
    }
  }

  return {
    clickMultiplier: (1 + click) * upgradeClick,
    groupMultiplier: (unitId) => (1 + (group.get(unitId) ?? 0)) * (upgradeUnit.get(unitId) ?? 1),
    stageMultiplier: (stageId) => (1 + (stageBonus.get(stageId) ?? 0)) * (upgradeStage.get(stageId) ?? 1),
  };
}

/** Bir birimin şu anki toplam saniyelik geliri (bütün çarpanlar dahil). */
export function unitIncome(state, stage, unit, config = CONFIG, mods = computeModifiers(state)) {
  const level = levelOf(state, unit.id);
  if (!level || !unit.baseIncome || isUnitStopped(state, unit.id)) return 0;
  return (
    unit.baseIncome *
    (config.incomeScale ?? 1) *
    level *
    milestoneMultiplier(level, config.milestones) *
    (stage.economy.incomeMultiplier ?? 1) *
    mods.groupMultiplier(unit.id) *
    mods.stageMultiplier(stage.id) *
    permanentIncomeMultiplier(state) *
    prestigeMultiplier(state, config) *
    cycleSpeedMultiplier(unit, stage, level, config)
  );
}

/** Gelirli birimlerin tek tek saniyelik geliri (üretim döngüleri için). */
export function unitRates(state, config = CONFIG, stages = STAGES) {
  const mods = computeModifiers(state, stages);
  const out = [];
  for (const stage of stages) {
    for (const unit of stage.units) {
      const level = levelOf(state, unit.id);
      if (level > 0 && unit.baseIncome > 0) out.push({ unit, stage, level, rate: unitIncome(state, stage, unit, config, mods) });
    }
  }
  return out;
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
  const raw = (config.click.base + config.click.incomeShare * ips) * mult;
  const max = config.click.maxIncomeSeconds;
  return max == null ? raw : Math.min(raw, config.click.base * mult + max * ips);
}

/** Tıklama değeri üst sınıra ulaştı mı (tıklama bonusları artık işe yaramaz). */
export function isClickCapped(state, config = CONFIG, ips = incomePerSecond(state, config)) {
  const max = config.click.maxIncomeSeconds;
  if (max == null || !(ips > 0)) return false;
  const mult = state.units ? computeModifiers(state).clickMultiplier : 1;
  return (config.click.base + config.click.incomeShare * ips) * mult > config.click.base * mult + max * ips;
}
