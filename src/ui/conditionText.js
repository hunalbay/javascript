import { tr } from '../i18n/tr.js';
import { fill } from '../i18n/format.js';
import { findUnit } from '../data/stages/index.js';
import { formatMoney, formatNumber } from '../economy/numbers.js';

// Ortak koşulları Türkçe metne çevirir. kind: 'goal' (görev hedefi) | 'unlock' (kilit açıklaması)
export function conditionText(cond, kind = 'goal') {
  const type = cond?.type ?? 'always';
  const entry = tr.conditions[kind][type];
  const template = type === 'stat' ? entry[cond.stat] : entry;
  const isMoney = type === 'totalEarned' || type === 'incomePerSecond';
  return fill(template, {
    value: isMoney ? formatMoney(cond.value) : formatNumber(cond.value ?? 0, { smallDecimals: 0 }),
    unit: cond.unit ? (findUnit(cond.unit)?.unit.name ?? cond.unit) : '',
  });
}

// "12,4 Mn / 50 Mn" gibi ilerleme metni
export function progressText(cond, current, target) {
  const isMoney = cond.type === 'totalEarned' || cond.type === 'incomePerSecond';
  const f = isMoney ? formatMoney : (n) => formatNumber(Math.floor(n), { smallDecimals: 0 });
  return `${f(current)} / ${f(target)}`;
}
