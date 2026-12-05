import { UPGRADES, findUpgrade } from '../data/upgrades/index.js';
import { isMet, unlockProgress } from './unlocks.js';

/** Bir yükseltmenin durumu: purchased | locked | available (+ affordable). */
export function upgradeStatus(state, upgrade) {
  const purchased = state.upgrades.includes(upgrade.id);
  const unlocked = purchased || isMet(state, upgrade.unlock);
  return {
    purchased,
    locked: !unlocked,
    unlockProgress: unlocked ? 1 : unlockProgress(state, upgrade.unlock),
    affordable: unlocked && !purchased && state.money >= upgrade.cost,
  };
}

/** Şu an satın alınabilir (açık, alınmamış, para yeten) yükseltme sayısı. */
export const affordableUpgradeCount = (state) =>
  UPGRADES.filter((u) => upgradeStatus(state, u).affordable).length;

export { findUpgrade };
