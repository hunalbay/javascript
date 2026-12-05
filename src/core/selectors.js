import { getStage, findUnit } from '../data/stages/index.js';
import { computeModifiers, unitIncome } from '../economy/income.js';
import { nextMilestone } from '../economy/formulas.js';
import { unlockProgress } from '../economy/unlocks.js';

const withMultiplier = (m, multiplier) => (m ? { ...m, multiplier } : null);

// Arayüzün ihtiyaç duyduğu hazır görünüm verisi. Ham sayılar döner;
// biçimlendirme (Türkçe metin) arayüz katmanında yapılır.
export function getUnitViews(game, stageId) {
  const { state, config } = game;
  const stage = getStage(stageId);
  const mods = computeModifiers(state);

  return stage.units.map((unit) => {
    const level = state.units[unit.id] ?? 0;
    const progress = unlockProgress(state, unit.unlock);
    const quote = game.quote(unit.id);
    const effects = (unit.effects ?? []).map((e) => ({
      type: e.type,
      value: e.perLevel * level,
      perLevel: e.perLevel,
      targetName: e.target ? findUnit(e.target)?.unit.name : stage.name,
    }));
    return {
      id: unit.id,
      unit,
      level,
      locked: progress < 1,
      unlock: unit.unlock,
      unlockProgress: progress,
      income: unitIncome(state, stage, unit, config, mods),
      producesIncome: unit.baseIncome > 0,
      effects,
      milestone: withMultiplier(nextMilestone(level, config.milestones), config.milestones.multiplier),
      quote,
    };
  });
}
