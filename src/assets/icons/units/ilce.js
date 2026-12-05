// İLÇE birimlerinin portreleri (SVG, 48×48). Görsel yuvaları: gerçek illüstrasyon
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

export const ilceIcons = {
  // Çırak: kasketli genç, önlüklü; elinde çekiç.
  cirak: svg(`
    <path d="M7 48c1-8 7-12 17-12s16 4 17 12z" fill="#e07b39" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M17 37.5h14V48H17z" fill="#8a6a4a" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M17 39l-3-2.6M31 39l3-2.6" stroke="#5b4430" stroke-width="1.6" stroke-linecap="round"/>
    ${head(26)}
    ${eyes(26.5, 3.6)}
    <path d="M21 30.4q3 2.4 6 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="18.6" cy="29" r="1.6" fill="#f29b8a" opacity=".7"/><circle cx="29.4" cy="29" r="1.6" fill="#f29b8a" opacity=".7"/>
    <path d="M15 22.4c0-6 4-9.4 9-9.4s9 3.4 9 9.4z" fill="#3e5d8a" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M24 22.4h11c1.6 0 2.4.6 2.4 1.4s-1 1.2-2.4 1H24z" fill="#2e4870" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="24" cy="13.4" r="1.4" fill="#2e4870" stroke="${O}" stroke-width="1"/>
    <path d="M40 46 35 33" stroke="#8b5a2b" stroke-width="3" stroke-linecap="round"/>
    <rect x="30" y="28" width="11" height="6" rx="1.4" fill="#9aa3b5" stroke="${O}" stroke-width="1.5" transform="rotate(-22 35.5 31)"/>`),

  // Demirci: deri önlüklü, kalın kollu usta; örs ve kıvılcım.
  demirci: svg(`
    <path d="M5 48c1-8 7-12.5 19-12.5S42 40 43 48z" fill="#5b4a3e" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M17 36.4h14l1 11.6H16z" fill="#7a4a26" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M17 36.4 15 33M31 36.4l2-3.4" stroke="#4d2c17" stroke-width="1.6" stroke-linecap="round"/>
    ${head(25)}
    ${eyes(24.4, 3.6)}
    <path d="M16.6 21q3-2 5.4-.6M31.4 21q-3-2-5.4-.6" fill="none" stroke="#2b1d14" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M16 28c1 6 4 8.6 8 8.6s7-2.6 8-8.6c-2 1.6-5 2.2-8 2.2s-6-.6-8-2.2z" fill="#3b2a20" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M21 31.4q3 1.4 6 0" fill="none" stroke="#f4efe6" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M15.4 20c.4-5 3.6-8.4 8.6-8.4s8.2 3.4 8.6 8.4c-2.6-1.4-5.4-2-8.6-2s-6 .6-8.6 2z" fill="#3b2a20" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M33 44h12l-2-4H35z" fill="#5d6577" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M36 40h6v-3h-6z" fill="#7d8597" stroke="${O}" stroke-width="1.3"/>
    <g fill="#ffc83d" stroke="#e2574c" stroke-width=".8"><path d="M39 33l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/><circle cx="44" cy="33" r="1.2"/><circle cx="34" cy="34" r="1"/></g>`),

  // Marangozhane: kulağında kalem, elinde rende; talaş.
  marangoz: svg(`
    <path d="M7 48c1-8 7-12 17-12s16 4 17 12z" fill="#3f7d4a" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M20 36.5 24 42l4-5.5" fill="#f2efe6" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>
    ${head(26)}
    ${eyes(26, 3.6)}
    <path d="M21 30.4q3 2 6 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M15.4 24c-.8-7 3.6-11.6 8.6-11.6s9.4 4.6 8.6 11.6c-1.4-3.4-3-5.4-4.6-6.4-2.6 1.6-6.8 1.6-9.4 0-1.6 1-3 3-3.2 6.4z" fill="#c9952e" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M31 21.6 37.6 15" stroke="#e8c25a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="m37.6 15 1.6-1.6" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M28 44h16v-5H30z" fill="#c98a4b" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M33 39c0-3 2-4.4 4-4.4s3 1.4 3 3" fill="none" stroke="#8b5a2b" stroke-width="2" stroke-linecap="round"/>
    <path d="M4 44c2-2 4 0 6-2M6 40c2-1 3 1 5 0" stroke="#e8c25a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`),

  // Un değirmeni: taş gövde, dönen kanatlar, un çuvalı.
  degirmen: svg(`
    <path d="M14 46 17 22h14l3 24z" fill="#e8dcc4" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M16 30h16M15 38h18" stroke="#c4b393" stroke-width="1.3"/>
    <path d="M15 22 24 12l9 10z" fill="#c8553d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M21 46v-7a3 3 0 0 1 6 0v7z" fill="#7a5134" stroke="${O}" stroke-width="1.3"/>
    <g stroke="${O}" stroke-width="1.3" stroke-linejoin="round" fill="#fffaf0">
      <path d="M24 19 21.5 2h5z"/><path d="M24 19 41 16.5v5z"/><path d="M24 19 26.5 36h-5z"/><path d="M24 19 7 21.5v-5z"/>
    </g>
    <g stroke="#c4b393" stroke-width=".9"><path d="M22.6 6h2.8M22.8 10h2.4M36 17.6v2.8M32 17.8v2.4M11.8 17.6v2.8M16 17.8v2.4"/></g>
    <circle cx="24" cy="19" r="2.4" fill="${O}"/>
    <path d="M35 47c-1-4 0-8 3.4-9.4l3.2-1.2c3.4 1.4 4.4 5.6 3.4 10.6z" fill="#f2efe6" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M37.4 37.4 40 35l2.6 2.4" fill="none" stroke="${O}" stroke-width="1.2"/>
    <text x="40" y="45" font-size="5" font-family="sans-serif" font-weight="900" text-anchor="middle" fill="#c8553d">UN</text>`),

  // Traktör: kırmızı gövde, büyük arka tekerlek, egzoz dumanı.
  traktor: svg(`
    <circle cx="9" cy="8" r="3" fill="#c9ced8" opacity=".9"/><circle cx="14" cy="4" r="2.2" fill="#c9ced8" opacity=".7"/>
    <path d="M14 22V11" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M6 33V24c0-1.4 1-2.4 2.4-2.4H26V33z" fill="#d9412f" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M24 33V12h14c1.4 0 2.4 1 2.4 2.4V33z" fill="#d9412f" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M27.4 15.4h9.6v8h-9.6z" fill="#bfe6fb" stroke="${O}" stroke-width="1.3"/>
    <path d="M8 26h12" stroke="#a5301f" stroke-width="1.6"/>
    <circle cx="33" cy="36" r="10" fill="#2f3342" stroke="${O}" stroke-width="1.6"/>
    <circle cx="33" cy="36" r="5" fill="#f2c14e" stroke="${O}" stroke-width="1.4"/>
    <g stroke="#505668" stroke-width="2"><path d="M33 26.4v2.4M33 43.2v2.4M23.4 36h2.4M40.2 36h2.4M26.2 29.2l1.7 1.7M38.1 41.1l1.7 1.7M26.2 42.8l1.7-1.7M38.1 30.9l1.7-1.7"/></g>
    <circle cx="11" cy="39" r="6" fill="#2f3342" stroke="${O}" stroke-width="1.6"/>
    <circle cx="11" cy="39" r="2.8" fill="#f2c14e" stroke="${O}" stroke-width="1.2"/>
    <path d="M2 46.5h44" stroke="#5aa75a" stroke-width="2.4" stroke-linecap="round"/>`),

  // Kaymakam: takım elbise, kravat, gözlük; yakasında rozet.
  kaymakam: svg(`
    <path d="M6 48c1-8 7-12.5 18-12.5S41 40 42 48z" fill="#2c3550" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M18.5 36.4 24 42l5.5-5.6z" fill="#f4efe6" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M24 38.4l-1.8 2 1.8 7.6 1.8-7.6z" fill="#c0392b" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M18.5 36.4 22 48M29.5 36.4 26 48" stroke="#1b2133" stroke-width="1.4"/>
    <circle cx="33.6" cy="41.6" r="2" fill="#ffc83d" stroke="${O}" stroke-width="1"/>
    <path d="M32.6 43.4l-.6 2.6 1.6-1 1.6 1-.6-2.6" fill="#e2574c"/>
    ${head(25.6)}
    <path d="M15.2 22.6c-.6-6.4 3.4-10.6 8.8-10.6s9.4 4.2 8.8 10.6c-1.4-2.8-4.2-4.4-8.8-4.4s-7.4 1.6-8.8 4.4z" fill="#59606e" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <g fill="#ffffff" fill-opacity=".35" stroke="${O}" stroke-width="1.3"><circle cx="20" cy="25.4" r="3"/><circle cx="28" cy="25.4" r="3"/></g>
    <path d="M23 25.4h2" stroke="${O}" stroke-width="1.3"/>
    <circle cx="20" cy="25.6" r="1.1" fill="${O}"/><circle cx="28" cy="25.6" r="1.1" fill="${O}"/>
    <path d="M20.6 30.6c2.4-1.2 4.4-1.2 6.8 0" fill="none" stroke="#59606e" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M21.4 32.4q2.6 1.2 5.2 0" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>`),
};
