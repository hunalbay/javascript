import { getStage, findUnit } from '../data/stages/index.js';
import { computeModifiers, isClickCapped, unitIncome } from '../economy/income.js';
import { nextMilestone, milestonesReached, supportMultiplier, nextSupportStep, supportSteps, effectAmount } from '../economy/formulas.js';
import { isUnlocked, unlockProgress } from '../economy/unlocks.js';
import { UPGRADES } from '../data/upgrades/index.js';
import { upgradeStatus } from '../economy/upgrades.js';

const withMultiplier = (m, multiplier) => (m ? { ...m, multiplier } : null);

// Arayüzün ihtiyaç duyduğu hazır görünüm verisi. Ham sayılar döner;
// biçimlendirme (Türkçe metin) arayüz katmanında yapılır.
export function getUnitViews(game, stageId) {
  const { state, config } = game;
  const stage = getStage(stageId);
  const mods = computeModifiers(state);
  const clickCapped = isClickCapped(state, config, game.baseIncomePerSecond());

  return stage.units.map((unit) => {
    const level = state.units[unit.id] ?? 0;
    const progress = unlockProgress(state, unit.unlock);
    const quote = game.quote(unit.id);
    const support = !(unit.baseIncome > 0);
    const boost = support ? supportMultiplier(level, config.support) : 1;
    const effects = (unit.effects ?? []).map((e) => ({
      type: e.type,
      value: effectAmount(e, level, boost),
      perLevel: e.perLevel,
      base: e.base ?? null,
      targetName: e.target ? findUnit(e.target)?.unit.name : stage.name,
      capped: e.type === 'clickBoost' && clickCapped,
    }));
    const active = state.incidents?.active;
    return {
      id: unit.id,
      incident: active?.unitId === unit.id && unit.incident ? { ...unit.incident, taps: active.taps, required: active.required } : null,
      unit,
      level,
      locked: !isUnlocked(state, unit, stage),
      unlock: unit.unlock,
      unlockProgress: progress,
      income: unitIncome(state, stage, unit, config, mods) * game.boostMultiplier(),
      producesIncome: unit.baseIncome > 0,
      cycle: game.unitCycle(unit.id), // { seconds, fast, progress } | null
      effects,
      support, // destek birimi: yıldızlar bonusu büyütür (×2, ×3, ×4…)
      supportMultiplier: boost,
      milestone: support ? nextSupportStep(level, config.support) : withMultiplier(nextMilestone(level, config.milestones), config.milestones.multiplier),
      stars: support ? supportSteps(level, config.support) : milestonesReached(level, config.milestones),
      quote,
    };
  });
}

const STATUS_ORDER = { available: 0, locked: 1, purchased: 2 };

/** Yükseltme listesi: önce alınabilir/açık olanlar, sonra kilitliler, en sonda alınmışlar (fiyata göre). */
export function getUpgradeViews(game) {
  const { state } = game;
  return UPGRADES.map((upgrade) => {
    const st = upgradeStatus(state, upgrade);
    const status = st.purchased ? 'purchased' : st.locked ? 'locked' : 'available';
    const e = upgrade.effect;
    const targetName = e.target ? findUnit(e.target)?.unit.name : e.stage ? getStage(e.stage)?.name : '';
    return { upgrade, status, ...st, targetName };
  }).sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.upgrade.cost - b.upgrade.cost);
}
