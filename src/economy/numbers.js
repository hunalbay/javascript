// Türkçe sayı biçimlendirme.
// - Binlik ayırıcı nokta, ondalık ayırıcı virgül: 12.480 · 2,5
// - 1 milyondan itibaren kısaltma: 1,23 Mn · 45,6 Mr · 789 Tn
// - Değerler YUVARLANMAZ, KESİLİR: 9,999 → "9,99". Böylece oyuncu sahip olmadığı
//   bir tutarı görmez (ör. 99,96 para "100" görünüp alım yapılamıyormuş gibi durmaz).
// - Kısaltma listesinin ötesinde bilimsel gösterime geçilir: 1,23e66

export const SUFFIXES = Object.freeze([
  { exp: 6, short: 'Mn', long: 'milyon' },
  { exp: 9, short: 'Mr', long: 'milyar' },
  { exp: 12, short: 'Tn', long: 'trilyon' },
  { exp: 15, short: 'Kt', long: 'katrilyon' },
  { exp: 18, short: 'Kn', long: 'kentilyon' },
  { exp: 21, short: 'Sk', long: 'sekstilyon' },
  { exp: 24, short: 'Sp', long: 'septilyon' },
  { exp: 27, short: 'Ok', long: 'oktilyon' },
  { exp: 30, short: 'Nn', long: 'nonilyon' },
  { exp: 33, short: 'Ds', long: 'desilyon' },
  { exp: 36, short: 'Ud', long: 'undesilyon' },
  { exp: 39, short: 'Dd', long: 'dodesilyon' },
  { exp: 42, short: 'Td', long: 'tredesilyon' },
  { exp: 45, short: 'Kd', long: 'katordesilyon' },
  { exp: 48, short: 'Knd', long: 'kendesilyon' },
  { exp: 51, short: 'Sxd', long: 'seksdesilyon' },
  { exp: 54, short: 'Spd', long: 'septendesilyon' },
  { exp: 57, short: 'Od', long: 'oktodesilyon' },
  { exp: 60, short: 'Nd', long: 'novemdesilyon' },
  { exp: 63, short: 'Vg', long: 'vigintilyon' },
]);

// Göreli tolerans: 1,23 × 100 = 122,999… gibi kayan nokta hatalarını düzeltir,
// ama 999,999999999 gibi gerçekten 1.000'in altındaki değerleri yukarı taşımaz.
const REL_EPS = 1e-14;

// Ondalık kısmı `digits` basamağa keser (yuvarlamaz).
function truncate(value, digits) {
  const f = 10 ** digits;
  return Math.floor(value * f * (1 + REL_EPS)) / f;
}

// floor(log10(n)) — kayan nokta hatasına karşı 10'un kuvvetleriyle düzeltilir.
function decimalExponent(n) {
  let exp = Math.floor(Math.log10(n));
  if (10 ** (exp + 1) <= n) exp += 1;
  else if (10 ** exp > n) exp -= 1;
  return exp;
}

function groupThousands(intString) {
  return intString.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Kesilmiş bir değeri Türkçe biçimde yazar; sondaki gereksiz sıfırları atar.
function toTurkish(value, digits) {
  const fixed = truncate(value, digits).toFixed(digits);
  let [int, frac = ''] = fixed.split('.');
  frac = frac.replace(/0+$/, '');
  int = groupThousands(int);
  return frac ? `${int},${frac}` : int;
}

/**
 * Genel sayı biçimlendirici.
 * @param {number} n
 * @param {{ smallDecimals?: number }} [opts] smallDecimals: 100'ün altındaki değerlerde
 *   gösterilecek en fazla ondalık basamak (varsayılan 1; 0 verilirse tam sayı).
 */
export function formatNumber(n, { smallDecimals = 1 } = {}) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '0';
  if (n === Infinity) return '∞';
  if (n === -Infinity) return '-∞';
  if (n < 0) {
    const s = formatNumber(-n, { smallDecimals });
    return s === '0' ? '0' : `-${s}`;
  }

  if (n < 100) return toTurkish(n, smallDecimals);
  if (n < 1e6) return toTurkish(n, 0);

  const exp = decimalExponent(n);
  const tier = Math.floor(exp / 3) * 3;
  const suffix = SUFFIXES.find((s) => s.exp === tier);

  if (!suffix) {
    // Bilimsel gösterim: 1,23e36
    const mantissa = n / 10 ** exp;
    return `${toTurkish(mantissa, 2)}e${exp}`;
  }

  const scaled = n / 10 ** tier;
  // 3 anlamlı basamak: 1,23 · 12,3 · 123
  const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
  return `${toTurkish(scaled, digits)} ${suffix.short}`;
}

// Para gösterimi: 100'ün altında 1 ondalık basamağa kadar.
export const formatMoney = (n) => formatNumber(n, { smallDecimals: 1 });

// Saniyelik kazanç: küçük değerlerde 1 ondalık (ör. 0,5/sn).
export const formatRate = (n) => formatNumber(n, { smallDecimals: 1 });

// Süre gösterimi: 45 sn · 12 dk · 1 sa 5 dk · 2 sa
export function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  if (s < 60) return `${s} sn`;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h === 0) return `${m} dk`;
  return m ? `${h} sa ${m} dk` : `${h} sa`;
}

// Geri sayım: 59:07 · 1:05:30
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/** Elmas sayısı (HUD için kısa): 9.999'a kadar tam, sonra "12,3 B", milyondan sonra para birimleri gibi. */
export function formatGems(n) {
  if (!(n >= 10_000)) return formatNumber(Math.max(0, Math.floor(n || 0)), { smallDecimals: 0 });
  if (n < 1e6) return `${formatNumber(Math.floor(n / 100) / 10)} B`;
  return formatNumber(n);
}
