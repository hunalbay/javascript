import { findUnit, allUnits } from '../data/stages/index.js';
import { CONFIG } from '../data/config.js';
import { milestonesReached } from './formulas.js';

// Ortak koşul sistemi: birim kilitleri, yükseltme kilitleri ve görev hedefleri aynı yapıyı kullanır.
// Koşullar yalnızca artan değerlere bağlıdır; bu yüzden karşılanan bir koşul geri dönmez
// (saniyelik gelir hariç; bu yüzden birim kilitlerinde kullanılmaz).
//   { type: 'always' }
//   { type: 'totalEarned', value }        toplam (ömür boyu) kazanç
//   { type: 'unitLevel', unit, value }    bir birimin seviyesi
//   { type: 'clicks', value }             toplam "Üretim Yap" sayısı
//   { type: 'upgradesBought', value }     satın alınan yükseltme sayısı
//   { type: 'incomePerSecond', value }    saniyelik taban gelir (reklam çarpanı hariç)
//   { type: 'stat', stat, value }         istatistik sayacı (başarımlar)
//   { type: 'stars', value }              bütün birimlerdeki toplam yıldız
//   { type: 'prestiges', value }          yeniden kuruluş sayısı
//   { type: 'dailyClaims', value }        alınan günlük ödül sayısı
//   { type: 'all', of: [koşul, …] }       bütün alt koşullar sağlanmalı (ilerleme = en düşük alt ilerleme)

/** Koşulun mevcut ve hedef değeri. ctx.incomePerSecond yalnızca o tür için gerekir. */
export function conditionValues(state, cond, ctx = {}) {
  switch (cond?.type ?? 'always') {
    case 'always':
      return { current: 1, target: 1 };
    case 'totalEarned':
      return { current: state.totalEarned, target: cond.value };
    case 'unitLevel':
      return { current: state.units[cond.unit] ?? 0, target: cond.value };
    case 'clicks':
      return { current: state.stats.clicks, target: cond.value };
    case 'upgradesBought':
      return { current: state.upgrades?.length ?? 0, target: cond.value };
    case 'stat':
      return { current: state.stats?.[cond.stat] ?? 0, target: cond.value };
    case 'stars':
      return { current: totalStars(state), target: cond.value };
    case 'prestiges':
      return { current: state.prestige?.resets ?? 0, target: cond.value };
    case 'dailyClaims':
      return { current: state.daily?.claims ?? 0, target: cond.value };
    case 'all':
      // Bileşik koşul: ilerleme oranı olarak (0–1) verilir
      return { current: unlockProgress(state, cond, ctx), target: 1 };
    case 'incomePerSecond':
      return { current: ctx.incomePerSecond ?? 0, target: cond.value };
    default:
      throw new Error(`Bilinmeyen koşul: ${cond.type}`);
  }
}

/** Bütün birimlerdeki toplam yıldız (dönüm noktası) sayısı. */
export const totalStars = (state, config = CONFIG) =>
  allUnits().reduce((n, { unit }) => n + milestonesReached(state.units[unit.id] ?? 0, config.milestones), 0);

export function unlockProgress(state, cond, ctx) {
  if (cond?.type === 'all') return Math.min(...cond.of.map((c) => unlockProgress(state, c, ctx)));
  const { current, target } = conditionValues(state, cond, ctx);
  return target > 0 ? Math.min(1, current / target) : 1;
}

export const isMet = (state, cond, ctx) => unlockProgress(state, cond, ctx) >= 1;
/**
 * Birim satın alınabilir mi: kendi koşulu VE bulunduğu aşamanın açılma koşulu sağlanmalı.
 * (Örn. İlçe birimleri, toplam kazanç yetse bile İlçe açılmadan alınamaz.)
 */
export const isUnlocked = (state, unit, stage = findUnit(unit.id)?.stage) =>
  isMet(state, unit.unlock) && (!stage || isMet(state, stage.unlock));
