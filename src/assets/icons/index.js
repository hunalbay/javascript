// Arayüz ikonları (SVG). Her ikon bir "görsel yuvası"dır: ileride gerçek illüstrasyon
// geldiğinde yalnızca bu dosyadaki karşılığı değiştirilir, bileşen kodu değişmez.
// Gradyan/ID kullanılmaz; aynı ikon sayfada birden çok kez çakışmadan kullanılabilir.

import { koyIcons } from './units/koy.js';
import { ilceIcons } from './units/ilce.js';
import { ilIcons } from './units/il.js';
import { bolgeIcons } from './units/bolge.js';
import { ulkeIcons } from './units/ulke.js';
import { dunyaIcons } from './units/dunya.js';

const OUTLINE = '#1b2440';

const svg = (body, viewBox = '0 0 32 32') =>
  `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

function gearPath(cx, cy, outer, inner, teeth) {
  const step = (Math.PI * 2) / teeth;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const half = step / 4;
    pts.push([a - half * 1.1, inner], [a - half * 0.6, outer], [a + half * 0.6, outer], [a + half * 1.1, inner]);
  }
  const d = pts
    .map(([a, r], i) => `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`)
    .join(' ');
  return `${d} Z`;
}

export const icons = {
  factory: svg(`
    <circle cx="24.5" cy="3.6" r="2.2" fill="#d6dbe6"/><circle cx="27.6" cy="2.4" r="1.6" fill="#e9edf4"/>
    <rect x="21" y="5" width="5" height="16" rx="1" fill="#e2574c" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="21.7" y="9" width="3.6" height="2.2" fill="#f4f1ea"/>
    <path d="M3.5 28.5V14.5l6 4v-4l6 4v-4l6 4v10z" fill="#f2b84b" stroke="${OUTLINE}" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="20" y="17.5" width="8.5" height="11" rx="1" fill="#8fa3c7" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="6" y="21" width="3" height="2.6" rx=".5" fill="#ffe08a"/><rect x="11" y="21" width="3" height="2.6" rx=".5" fill="#ffe08a"/>
    <rect x="16" y="21" width="2.6" height="2.6" rx=".5" fill="#2c3e66"/>
    <rect x="22.2" y="23" width="4" height="5.5" rx=".6" fill="#2c3e66"/>
    <rect x="2" y="28" width="28" height="2" rx="1" fill="#5aa75a"/>`),

  upgrades: svg(`
    <rect x="4" y="19" width="6" height="10" rx="1.4" fill="#4cc38a" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="13" y="14" width="6" height="15" rx="1.4" fill="#4cc38a" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="22" y="8" width="6" height="21" rx="1.4" fill="#4cc38a" stroke="${OUTLINE}" stroke-width="1.4"/>
    <path d="M4.5 15.5 13 9l4 3 7.5-8" fill="none" stroke="${OUTLINE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.5 15.5 13 9l4 3 7.5-8" fill="none" stroke="#ffd34d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M20.5 3.5h5v5z" fill="#ffd34d" stroke="${OUTLINE}" stroke-width="1.2" stroke-linejoin="round"/>`),

  quests: svg(`
    <rect x="5" y="4.5" width="22" height="25" rx="3" fill="#b9793e" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="8" y="8" width="16" height="19" rx="1.5" fill="#f7f3ea"/>
    <rect x="11" y="2.5" width="10" height="5" rx="1.6" fill="#8fa3c7" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="10.5" y="12" width="11" height="1.8" rx=".9" fill="#c9cfdb"/>
    <rect x="10.5" y="16" width="7" height="1.8" rx=".9" fill="#c9cfdb"/>
    <path d="m12 21.5 3 3 6.5-7" fill="none" stroke="${OUTLINE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="m12 21.5 3 3 6.5-7" fill="none" stroke="#4cc38a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`),

  prestige: svg(`
    <path d="m16 2.8 3.9 8 8.8 1.2-6.4 6.1 1.6 8.7L16 22.6l-7.9 4.2 1.6-8.7-6.4-6.1 8.8-1.2z" fill="#ffc83d" stroke="${OUTLINE}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="m16 7.5 2.4 5 5.2.7" fill="none" stroke="#fff3c4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`),

  more: svg(`
    <rect x="4" y="4" width="10.5" height="10.5" rx="3" fill="#5b8def" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="17.5" y="4" width="10.5" height="10.5" rx="3" fill="#4cc38a" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="4" y="17.5" width="10.5" height="10.5" rx="3" fill="#ffc83d" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="17.5" y="17.5" width="10.5" height="10.5" rx="3" fill="#e2574c" stroke="${OUTLINE}" stroke-width="1.4"/>`),

  coin: svg(`
    <circle cx="16" cy="16" r="13.5" fill="#f5b72e" stroke="#9a5b0f" stroke-width="1.6"/>
    <circle cx="16" cy="16" r="9.5" fill="#ffd45c" stroke="#c9861a" stroke-width="1.4"/>
    <path d="m16 10 1.76 3.57 3.94.57-2.85 2.78.67 3.92L16 19l-3.52 1.84.67-3.92-2.85-2.78 3.94-.57z" fill="#f5b72e" stroke="#b5730f" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M7.5 11.5a10 10 0 0 1 5-5" fill="none" stroke="#fff1c2" stroke-width="2" stroke-linecap="round"/>`),

  gem: svg(`
    <path d="M9 5h14l6 7.5L16 28 3 12.5z" fill="#a855f7" stroke="#3b1470" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M3 12.5h26M9 5l3.5 7.5L16 28l3.5-15.5L23 5M12.5 12.5 16 5l3.5 7.5" fill="none" stroke="#3b1470" stroke-width="1" stroke-linejoin="round" opacity=".55"/>
    <path d="M9 5h7l-3.5 7.5H3z" fill="#d8b4fe"/><path d="M5.5 12.5 16 26 12.5 12.5z" fill="#c084fc"/>`),

  settings: svg(`
    <path d="${gearPath(16, 16, 13, 10, 8)}" fill="#dfe5f0" stroke="${OUTLINE}" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="16" cy="16" r="4.2" fill="#5b6b8c" stroke="${OUTLINE}" stroke-width="1.5"/>`),

  stats: svg(`
    <rect x="5" y="17" width="5" height="11" rx="1.3" fill="#dfe5f0" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="13.5" y="9" width="5" height="19" rx="1.3" fill="#dfe5f0" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="22" y="13" width="5" height="15" rx="1.3" fill="#dfe5f0" stroke="${OUTLINE}" stroke-width="1.4"/>`),

  lock: svg(`
    <path d="M10.5 14v-3.5a5.5 5.5 0 0 1 11 0V14" fill="none" stroke="#9aa6bf" stroke-width="3" stroke-linecap="round"/>
    <rect x="7" y="13.5" width="18" height="14" rx="3" fill="#ffc83d" stroke="${OUTLINE}" stroke-width="1.5"/>
    <circle cx="16" cy="19.5" r="2" fill="${OUTLINE}"/><rect x="15" y="20" width="2" height="4" rx="1" fill="${OUTLINE}"/>`),

  gift: svg(`
    <rect x="4" y="13" width="24" height="16" rx="2" fill="#e2574c" stroke="${OUTLINE}" stroke-width="1.5"/>
    <rect x="2.5" y="9" width="27" height="6" rx="1.6" fill="#f27b70" stroke="${OUTLINE}" stroke-width="1.5"/>
    <rect x="13.5" y="9" width="5" height="20" fill="#ffc83d" stroke="${OUTLINE}" stroke-width="1.3"/>
    <path d="M16 9c-2-5-8-6-8-2.5S13 9 16 9zM16 9c2-5 8-6 8-2.5S19 9 16 9z" fill="#ffc83d" stroke="${OUTLINE}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M6.5 16v10" stroke="#f9a49b" stroke-width="2" stroke-linecap="round"/>`),

  ad: svg(`
    <rect x="3" y="11" width="26" height="17" rx="2.4" fill="#2c3e66" stroke="${OUTLINE}" stroke-width="1.5"/>
    <path d="m3.6 6.4 23.6-3.8.8 5-23.6 3.8z" fill="#f4f1ea" stroke="${OUTLINE}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="m8.4 5.6 2.6 4.4M14.6 4.6l2.6 4.4M20.8 3.6l2.6 4.4" stroke="${OUTLINE}" stroke-width="2.2"/>
    <path d="M13 15.2v8.6l7.4-4.3z" fill="#ffc83d" stroke="${OUTLINE}" stroke-width="1.3" stroke-linejoin="round"/>`),

  check: svg(`
    <circle cx="16" cy="16" r="13" fill="#4cc38a" stroke="${OUTLINE}" stroke-width="1.6"/>
    <path d="m9.5 16.5 4.5 4.5 8.5-9" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`),

  // ——— Market ürünleri ———
  clock: svg(`
    <rect x="13" y="1.8" width="6" height="3.4" rx="1" fill="#8fa3c7" stroke="${OUTLINE}" stroke-width="1.4"/>
    <circle cx="16" cy="18" r="12" fill="#f4f6fb" stroke="${OUTLINE}" stroke-width="1.8"/>
    <path d="M16 18V11" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M16 18l5 3" stroke="#e2574c" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M7.5 9.5l-2-2M24.5 9.5l2-2" stroke="${OUTLINE}" stroke-width="2" stroke-linecap="round"/>
    <path d="M20 8.4a10 10 0 0 1 6 7" stroke="#ffc83d" stroke-width="2.4" stroke-linecap="round" fill="none"/>`),

  potion: svg(`
    <path d="M12 3h8v3h-1v6l7 11a4 4 0 0 1-3.4 6H9.4A4 4 0 0 1 6 23l7-11V6h-1z" fill="#e9edf4" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M9.4 18h13.2l3 5a2.6 2.6 0 0 1-2.2 4H8.6a2.6 2.6 0 0 1-2.2-4z" fill="#e2574c"/>
    <circle cx="13" cy="22" r="1.6" fill="#ffb3a8"/><circle cx="18" cy="24.5" r="1.1" fill="#ffb3a8"/>
    <path d="M17 13l-3 5h3l-2 4 5-6h-3l2-3z" fill="#ffc83d" stroke="${OUTLINE}" stroke-width=".9" stroke-linejoin="round"/>
    <rect x="11.5" y="2" width="9" height="3" rx="1" fill="#b0763f" stroke="${OUTLINE}" stroke-width="1.4"/>`),

  bait: svg(`
    <path d="M4 22h24l-3 7H7z" fill="#b0763f" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M6 22l4-10 13-3 4 13z" fill="#ffc83d" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="13" cy="16" r="1.8" fill="#e0a21f"/><circle cx="20" cy="14" r="1.4" fill="#e0a21f"/><circle cx="19" cy="19" r="1.6" fill="#e0a21f"/>
    <path d="M24 4c2 1 3 3 2 5M27 2c3 2 4 5 3 8" stroke="#aab4cc" stroke-width="1.4" stroke-linecap="round" fill="none"/>`),

  steward: svg(`
    <path d="M5 30c1-6 5-9 11-9s10 3 11 9z" fill="#3c6e91" stroke="${OUTLINE}" stroke-width="1.6"/>
    <circle cx="16" cy="13" r="7" fill="#f2b98d" stroke="${OUTLINE}" stroke-width="1.6"/>
    <path d="M8.5 9.5C9 4 23 4 23.5 9.5z" fill="#2c3e66" stroke="${OUTLINE}" stroke-width="1.4"/>
    <path d="M11 16c2 1.5 8 1.5 10 0" stroke="${OUTLINE}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <circle cx="13" cy="12.5" r="1" fill="${OUTLINE}"/><circle cx="19" cy="12.5" r="1" fill="${OUTLINE}"/>
    <path d="M20 22l2 6 3-6" fill="#ffc83d" stroke="${OUTLINE}" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="25.5" cy="24.5" r="4.5" fill="#4cc38a" stroke="${OUTLINE}" stroke-width="1.4"/>
    <path d="M23.4 24.6l1.5 1.5 2.8-3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`),

  moon: svg(`
    <path d="M20 3a12 12 0 1 0 9 19A10 10 0 0 1 20 3z" fill="#ffe08a" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="12" cy="13" r="1.8" fill="#e8c45a"/><circle cx="15" cy="22" r="2.4" fill="#e8c45a"/>
    <path d="M25 6l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z" fill="#fff"/>`),

  harvest: svg(`
    <path d="M16 30V10M16 30l-6-14M16 30l6-14" stroke="#c98a12" stroke-width="2" stroke-linecap="round"/>
    <g fill="#ffc83d" stroke="${OUTLINE}" stroke-width="1.2">
      <ellipse cx="16" cy="6" rx="2.6" ry="4"/><ellipse cx="16" cy="13" rx="2.6" ry="3.6"/>
      <ellipse cx="9" cy="12" rx="2.4" ry="3.6" transform="rotate(-25 9 12)"/>
      <ellipse cx="23" cy="12" rx="2.4" ry="3.6" transform="rotate(25 23 12)"/>
    </g>
    <path d="M9 22h14" stroke="#e2574c" stroke-width="3" stroke-linecap="round"/>`),

  // Bereket Çarkı (market: Çark Ustası)
  wheel: svg(`
    <circle cx="16" cy="17" r="12" fill="#2a3350" stroke="${OUTLINE}" stroke-width="1.6"/>
    <path d="M16 17V5.4A11.6 11.6 0 0 1 27.6 17z" fill="#ff8a3d"/><path d="M16 17h11.6A11.6 11.6 0 0 1 16 28.6z" fill="#4cc38a"/>
    <path d="M16 17v11.6A11.6 11.6 0 0 1 4.4 17z" fill="#5b8def"/><path d="M16 17H4.4A11.6 11.6 0 0 1 16 5.4z" fill="#4cc38a"/>
    <circle cx="16" cy="17" r="3" fill="#ffd13d" stroke="${OUTLINE}" stroke-width="1.2"/>
    <path d="M16 6.4l-3-5h6z" fill="#e2302d" stroke="${OUTLINE}" stroke-width="1.2" stroke-linejoin="round"/>`),

  // Birim portreleri (aşama dosyalarından)
  ...koyIcons,
  ...ilceIcons,
  ...ilIcons,
  ...bolgeIcons,
  ...ulkeIcons,
  ...dunyaIcons,
};
