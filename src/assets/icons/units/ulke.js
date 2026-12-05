// ÜLKE birimlerinin portreleri (SVG, 48×48). Görsel yuvaları: gerçek illüstrasyon
// geldiğinde yalnızca buradaki karşılığı değiştirilir. Arka plan karesi CSS'te çizilir.

const O = '#1b2440'; // dış çizgi
const SKIN = '#f3c48e';
const SKIN_SHADE = '#e0a76e';

const svg = (body) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

const eyes = (y = 27, dx = 4) =>
  `<circle cx="${24 - dx}" cy="${y}" r="1.4" fill="${O}"/><circle cx="${24 + dx}" cy="${y}" r="1.4" fill="${O}"/>`;

export const ulkeIcons = {
  // Plaza çalışanı: gri ceket, yaka kartı, kulaklık; elinde dizüstü.
  plaza: svg(`
    <path d="M7 48c1-8 7-12 17-12s16 4 17 12z" fill="#5d6577" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M19 36.4 24 42l5-5.6z" fill="#f4efe6" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M24 42v4" stroke="#2f6fbf" stroke-width="1.4"/>
    <rect x="21.6" y="44" width="4.8" height="4" rx=".8" fill="#ffffff" stroke="${O}" stroke-width=".8"/>
    <rect x="20.5" y="31" width="7" height="6" rx="2" fill="${SKIN_SHADE}"/>
    <circle cx="24" cy="26" r="9" fill="${SKIN}" stroke="${O}" stroke-width="1.6"/>
    ${eyes(26, 3.6)}
    <path d="M21 30.2q3 2 6 0" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M15 24c-.6-7 3.6-11.6 9-11.6s9.6 4.6 9 11.6c-1-3.4-3-5.2-5-5.8-2.4 1.6-6 1.8-8.6.4-2 .8-3.8 2.6-4.4 5.4z" fill="#3b2a20" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M14.4 26a9.6 9.6 0 0 1 19.2 0" fill="none" stroke="${O}" stroke-width="1.8"/>
    <rect x="12.4" y="24" width="3.6" height="6" rx="1.6" fill="#2f3342" stroke="${O}" stroke-width="1"/>
    <path d="M14 30c0 3 2 4 5 4" fill="none" stroke="${O}" stroke-width="1.2"/>
    <path d="M30 46l3-9h13l-3 9z" fill="#c9ced8" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="38.6" cy="41.4" r="1.2" fill="#ffffff"/>`),

  // Hava limanı: kalkan uçak ve kontrol kulesi.
  havalimani: svg(`
    <path d="M6 46V24h6v22z" fill="#d4d8e0" stroke="${O}" stroke-width="1.4"/>
    <path d="M3 24h12l-2-6H5z" fill="#5bb8f0" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M9 18v-4" stroke="${O}" stroke-width="1.4"/><circle cx="9" cy="13" r="1.4" fill="#e2574c"/>
    <path d="M2 46h44" stroke="#5d6577" stroke-width="3" stroke-linecap="round"/>
    <path d="M14 46h28" stroke="#f4efe6" stroke-width="1" stroke-dasharray="3 3"/>
    <g transform="rotate(-24 32 22)">
      <path d="M14 22c0-2 2-3 4-3h20l6 3-6 3H18c-2 0-4-1-4-3z" fill="#ffffff" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M26 19l-4-9h4l8 9zM26 25l-4 9h4l8-9z" fill="#2f6fbf" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M16 19l-3-5h3l4 5z" fill="#e2302d" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
      <g fill="#5bb8f0"><circle cx="30" cy="21.6" r="1"/><circle cx="33" cy="21.6" r="1"/><circle cx="36" cy="21.6" r="1"/></g>
    </g>`),

  // Baraj: beton duvar, göl ve akan su.
  baraj: svg(`
    <path d="M2 8c6 2 10-2 16 0v18H2z" fill="#4f9ad8" stroke="${O}" stroke-width="1.2"/>
    <path d="M4 14h10M4 20h12" stroke="#bfe6fb" stroke-width="1.2" opacity=".8"/>
    <path d="M14 6h12l4 40H14z" fill="#c9ced8" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M14 16h13M14 26h14M14 36h15" stroke="#a8afbd" stroke-width="1.2"/>
    <rect x="18" y="38" width="6" height="8" fill="#5d6577" stroke="${O}" stroke-width="1"/>
    <path d="M30 40c4 0 6 2 8 6h8v-8c-6 0-10-2-16 2z" fill="#5bb8f0" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M32 42c3 0 5 1 6 3M36 40c3 0 6 1 8 3" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M38 8l-3 6h3l-2 6 6-8h-3l2-4z" fill="#ffc83d" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`),

  // Tersane: kızakta gemi gövdesi ve vinç.
  tersane: svg(`
    <path d="M30 4h14v3H30zM40 7v26" stroke="${O}" stroke-width="1.2" fill="#f2c14e"/>
    <path d="M42 7v26" stroke="${O}" stroke-width="1.2"/>
    <path d="M32 7v8" stroke="${O}" stroke-width="1"/>
    <path d="M4 26h34l-6 12H10z" fill="#2c3550" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M6 28h30" stroke="#e2302d" stroke-width="2.4"/>
    <path d="M10 26V18h10v8z" fill="#f2efe6" stroke="${O}" stroke-width="1.3"/>
    <path d="M12 21h6" stroke="#5bb8f0" stroke-width="2"/>
    <path d="M16 18v-5h3v5" fill="#c8553d" stroke="${O}" stroke-width="1.1"/>
    <path d="M2 40l44 6" stroke="#7a5134" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M8 38v4M20 39v4M32 41v4" stroke="#7a5134" stroke-width="2"/>`),

  // Teknopark: cam bina, devre izi ve çip.
  teknopark: svg(`
    <path d="M4 46V16l12-6v36z" fill="#7aa7d6" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M6 20h8M6 26h8M6 32h8M6 38h8" stroke="#bfe6fb" stroke-width="1.4"/>
    <rect x="22" y="14" width="20" height="20" rx="3" fill="#2f3342" stroke="${O}" stroke-width="1.6"/>
    <rect x="27" y="19" width="10" height="10" rx="1.4" fill="#4cc38a" stroke="${O}" stroke-width="1.1"/>
    <path d="M26 14v-4M32 14v-4M38 14v-4M26 34v4M32 34v4M38 34v4M22 18h-4M22 24h-4M22 30h-4M42 18h4M42 24h4M42 30h4" stroke="#c9ced8" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M30 22h4v4h-4z" fill="#ffffff" opacity=".7"/>
    <path d="M18 44h28" stroke="#5d6577" stroke-width="2.4" stroke-linecap="round"/>`),

  // Holding başkanı: siyah takım, papyon, altın kol düğmesi; kır favoriler.
  holding: svg(`
    <path d="M6 48c1-8 7-12.5 18-12.5S41 40 42 48z" fill="#141a2e" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M18.5 36.4 24 42l5.5-5.6z" fill="#ffffff" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M20 40l4 1.6 4-1.6v3.6l-4-1.6-4 1.6z" fill="#c0392b" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M18.5 36.4 22 48M29.5 36.4 26 48" stroke="#2c3550" stroke-width="1.4"/>
    <path d="M31.4 41.6h4.6l-.8 2.2h-3z" fill="#ffc83d" stroke="${O}" stroke-width=".8"/>
    <rect x="20.5" y="31" width="7" height="6" rx="2" fill="${SKIN_SHADE}"/>
    <circle cx="24" cy="25.6" r="9" fill="${SKIN}" stroke="${O}" stroke-width="1.6"/>
    ${eyes(25.4, 3.6)}
    <path d="M17.4 22q2.4-1.4 4.6-.4M30.6 22q-2.4-1.4-4.6-.4" fill="none" stroke="#5a4232" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M21 30.4q3 1.6 6 0" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M15.2 26c-1.2-8 3-13 8.8-13s10 5 8.8 13c-.4-2.6-1-4.2-2-5-2.4 1-11.2 1-13.6 0-1 .8-1.6 2.4-2 5z" fill="#3b2a20" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M15.4 24v5M32.6 24v5" stroke="#c9ced8" stroke-width="2" stroke-linecap="round"/>`),
};
