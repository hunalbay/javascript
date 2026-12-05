import { CONFIG } from '../data/config.js';
import { findUnit } from '../data/stages/index.js';
import { costForLevels, growthOf, maxAffordable } from './formulas.js';
import { isUnlocked } from './unlocks.js';

/**
 * Satın alma teklifi: seçili moda göre kaç adet, ne kadara alınabilir.
 * - Sabit modlarda (1/10/100) adet sabittir; para yetmiyorsa affordable=false.
 * - 'max' modunda paranın yettiği kadar; hiç yetmiyorsa 1 adetin fiyatı gösterilir.
 */
export function quoteBuy(state, unitId, mode = 1, config = CONFIG) {
  const entry = findUnit(unitId);
  if (!entry) throw new Error(`Bilinmeyen birim: ${unitId}`);
  const { stage, unit } = entry;
  if (!config.buyModes.includes(mode)) throw new Error(`Geçersiz satın alma modu: ${mode}`);

  const level = state.units[unitId] ?? 0;
  const g = growthOf(unit, stage);
  const locked = !isUnlocked(state, unit);

  let count = mode === 'max' ? maxAffordable(unit.baseCost, g, level, state.money) : mode;
  const maxEmpty = mode === 'max' && count === 0;
  if (maxEmpty) count = 1;

  const cost = costForLevels(unit.baseCost, g, level, count);
  const affordable = !locked && !maxEmpty && cost <= state.money;

  return { unitId, count, cost, affordable, locked };
}
