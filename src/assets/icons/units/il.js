// İL birimlerinin portreleri (SVG, 48×48). Görsel yuvaları: gerçek illüstrasyon
// geldiğinde yalnızca buradaki karşılığı değiştirilir. Arka plan karesi CSS'te çizilir.

const O = '#1b2440'; // dış çizgi
const SKIN = '#f3c48e';
const SKIN_SHADE = '#e0a76e';

const svg = (body) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

const eyes = (y = 27, dx = 4) =>
  `<circle cx="${24 - dx}" cy="${y}" r="1.4" fill="${O}"/><circle cx="${24 + dx}" cy="${y}" r="1.4" fill="${O}"/>`;

const head = (y = 26) => `
  <rect x="20.5" y="${y + 5}" width="7" height="6" rx="2" fill="${SKIN_SHADE}"/>
  <circle cx="24" cy="${y}" r="9" fill="${SKIN}" stroke="${O}" stroke-width="1.6"/>`;

export const ilIcons = {
  // Fabrika işçisi: sarı baret, mavi tulum, elinde İngiliz anahtarı.
  isci: svg(`
    <path d="M7 48c1-8 7-12 17-12s16 4 17 12z" fill="#2f6fbf" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M17 37v11M31 37v11" stroke="#1f4f8f" stroke-width="2.2"/>
    <rect x="19" y="41" width="10" height="5" rx="1" fill="#1f4f8f" stroke="${O}" stroke-width="1"/>
    ${head(27)}
    ${eyes(27.4, 3.6)}
    <path d="M21 31.4q3 2.2 6 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M14 22c0-7 4.4-11 10-11s10 4 10 11z" fill="#ffc83d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M12 22h24" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    <path d="M12 22h24" stroke="#f2b01e" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M24 11v11" stroke="#f2b01e" stroke-width="2.4"/>
    <path d="M39 46 34 34" stroke="#9aa3b5" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M31 33.4c-1.4-3 .4-5.6 3-6l-.6 3 2.4 1 1.8-2.4c1.4 2.4.4 5.4-2.6 6z" fill="#9aa3b5" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`),

  // Tekstil fabrikası: testere dişi çatı, iplik makarası ve kumaş topu.
  tekstil: svg(`
    <path d="M3 44V22l8-6v6l8-6v6l8-6v28z" fill="#c8553d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M11 16v6M19 16v6" stroke="${O}" stroke-width="1.2"/>
    <g fill="#ffd36b" stroke="${O}" stroke-width=".9"><rect x="6" y="28" width="5" height="5"/><rect x="14" y="28" width="5" height="5"/><rect x="6" y="36" width="5" height="5"/></g>
    <rect x="14" y="36" width="6" height="8" fill="#7a5134" stroke="${O}" stroke-width=".9"/>
    <path d="M31 46V14h5v32z" fill="#8a8f9c" stroke="${O}" stroke-width="1.4"/>
    <circle cx="33.5" cy="9" r="3" fill="#c9ced8" opacity=".9"/><circle cx="37" cy="5" r="2.2" fill="#c9ced8" opacity=".7"/>
    <rect x="36" y="26" width="10" height="14" rx="2" fill="#5b8def" stroke="${O}" stroke-width="1.4"/>
    <path d="M36 30h10M36 34h10M36 38h10" stroke="#3a6bc8" stroke-width="1.2"/>
    <rect x="35" y="24" width="12" height="3" rx="1.2" fill="#c98a4b" stroke="${O}" stroke-width="1.1"/>
    <rect x="35" y="39" width="12" height="3" rx="1.2" fill="#c98a4b" stroke="${O}" stroke-width="1.1"/>
    <path d="M36 32c-4 2-6 6-5 12" fill="none" stroke="#5b8def" stroke-width="1.6" stroke-linecap="round"/>`),

  // Konserve fabrikası: kutular ve yürüyen bant.
  konserve: svg(`
    <path d="M3 36h42" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <path d="M3 36h42" stroke="#5d6577" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 3"/>
    <circle cx="6" cy="41" r="3" fill="#2f3342" stroke="${O}" stroke-width="1.2"/><circle cx="24" cy="41" r="3" fill="#2f3342" stroke="${O}" stroke-width="1.2"/><circle cx="42" cy="41" r="3" fill="#2f3342" stroke="${O}" stroke-width="1.2"/>
    <g stroke="${O}" stroke-width="1.5">
      <rect x="6" y="20" width="12" height="13" rx="2" fill="#d9412f"/>
      <rect x="20" y="16" width="12" height="17" rx="2" fill="#3f9a4a"/>
      <rect x="34" y="22" width="10" height="11" rx="2" fill="#ffc83d"/>
    </g>
    <g fill="#f4efe6" stroke="${O}" stroke-width="1"><rect x="6" y="24" width="12" height="5"/><rect x="20" y="21" width="12" height="7"/><rect x="34" y="25" width="10" height="4"/></g>
    <circle cx="12" cy="26.5" r="1.6" fill="#d9412f"/>
    <path d="M24 24.4c1-2 3-2 4 0" stroke="#3f9a4a" stroke-width="1.4" fill="none"/>
    <ellipse cx="12" cy="20" rx="6" ry="1.6" fill="#c9ced8" stroke="${O}" stroke-width="1.1"/>
    <ellipse cx="26" cy="16" rx="6" ry="1.6" fill="#c9ced8" stroke="${O}" stroke-width="1.1"/>
    <ellipse cx="39" cy="22" rx="5" ry="1.4" fill="#c9ced8" stroke="${O}" stroke-width="1.1"/>`),

  // Kamyon: önden görünen mavi kabin ve dorse.
  kamyon: svg(`
    <path d="M2 34V14c0-1.4 1-2.4 2.4-2.4H30V34z" fill="#f2efe6" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M6 18h20M6 24h20" stroke="#c9ced8" stroke-width="1.4"/>
    <path d="M30 34V18h9l6 8v8z" fill="#2f6fbf" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M33 21h5.4l4 5H33z" fill="#bfe6fb" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <rect x="42" y="29" width="3" height="2.4" fill="#ffd36b" stroke="${O}" stroke-width=".8"/>
    <path d="M2 34h43" stroke="${O}" stroke-width="2"/>
    <g stroke="${O}" stroke-width="1.5"><circle cx="10" cy="37" r="5" fill="#2f3342"/><circle cx="22" cy="37" r="5" fill="#2f3342"/><circle cx="38" cy="37" r="5" fill="#2f3342"/></g>
    <g fill="#c9ced8"><circle cx="10" cy="37" r="2"/><circle cx="22" cy="37" r="2"/><circle cx="38" cy="37" r="2"/></g>
    <path d="M2 45h44" stroke="#5d6577" stroke-width="2.4" stroke-linecap="round"/>`),

  // Elektrik santrali: soğutma kulesi, buhar ve yıldırım.
  santral: svg(`
    <path d="M8 44c3-8 3-18 0-26h18c-3 8-3 18 0 26z" fill="#d4d8e0" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M9.4 24h15.2M9 34h16" stroke="#a8afbd" stroke-width="1.4"/>
    <g fill="#ffffff" stroke="${O}" stroke-width="1"><circle cx="13" cy="13" r="4"/><circle cx="19" cy="11" r="5"/><circle cx="24" cy="14" r="3.4"/></g>
    <rect x="29" y="28" width="16" height="16" fill="#5d6577" stroke="${O}" stroke-width="1.5"/>
    <path d="M33 28V18h3v10" fill="#8a8f9c" stroke="${O}" stroke-width="1.3"/>
    <path d="M39 31l-4 6h3l-2 5 6-7h-3l2-4z" fill="#ffc83d" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M2 46h44" stroke="#5aa75a" stroke-width="2.4" stroke-linecap="round"/>`),

  // Vali: lacivert takım, kırmızı kravat, kır saçlı; göğsünde rozet.
  vali: svg(`
    <path d="M6 48c1-8 7-12.5 18-12.5S41 40 42 48z" fill="#1d2747" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M18.5 36.4 24 42l5.5-5.6z" fill="#f4efe6" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M24 38.4l-2 2 2 7.6 2-7.6z" fill="#c0392b" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M18.5 36.4 22 48M29.5 36.4 26 48" stroke="#111831" stroke-width="1.4"/>
    <path d="M30.4 41h5l-1 2.4h-3z" fill="#f4efe6" stroke="${O}" stroke-width=".8"/>
    <circle cx="14" cy="42" r="2.2" fill="#e2302d" stroke="${O}" stroke-width=".9"/>
    <circle cx="13.6" cy="42" r="1.2" fill="#fff"/><circle cx="14" cy="42" r="1" fill="#e2302d"/>
    ${head(25.4)}
    ${eyes(25.4, 3.6)}
    <path d="M17.4 22q2.4-1.4 4.6-.4M30.6 22q-2.4-1.4-4.6-.4" fill="none" stroke="#9aa3b5" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M14.8 23.4c-1-7 3.4-11.4 9.2-11.4s10.2 4.4 9.2 11.4c-.6-3-2-5-3.4-5.6-3 1.4-8.6 1.4-11.6 0-1.4.6-2.8 2.6-3.4 5.6z" fill="#c9ced8" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M20.4 30.4c2.4.8 4.8.8 7.2 0" fill="none" stroke="#9aa3b5" stroke-width="2" stroke-linecap="round"/>
    <path d="M21.4 32.4q2.6 1.2 5.2 0" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>`),
};
