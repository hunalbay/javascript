// Atölye panellerinin ortak çizim yardımcıları (SVG, 360×96). Yerleşim kuralları için bkz. koy.js.
// Animasyon sınıfları yalnızca transform özniteliği OLMAYAN gruplara verilir.

export const O = '#2a3350';
export const SKIN = '#f3c48e';

export const svg = (id, body) =>
  `<svg viewBox="0 0 360 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" data-room="${id}">${body}</svg>`;

// Ortak gökyüzü + uzak tepe + zemin
export const outdoor = (id, ground = '#7cc05e', far = '#a9d68a') => `
  <defs><linearGradient id="room-sky-${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8fd0f5"/><stop offset="1" stop-color="#e3f5ff"/>
  </linearGradient></defs>
  <rect width="360" height="96" fill="url(#room-sky-${id})"/>
  <path d="M0 52c40-12 80-14 120-6s90 8 130-4 80-8 110 0v54H0z" fill="${far}"/>
  <path d="M0 64c60-6 140-8 220-4s100 2 140-2v38H0z" fill="${ground}"/>`;

export const cloud = (x, y, s, delay) => `
  <g class="scene-cloud" style="animation-delay:${delay}s;animation-duration:45s">
    <g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9">
      <ellipse cx="0" cy="0" rx="14" ry="6"/><ellipse cx="9" cy="-4" rx="8" ry="7"/><ellipse cx="18" cy="1" rx="8" ry="5"/>
    </g>
  </g>`;

export const tree = (x, y, s = 1, c = '#4f9a45') => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-2" y="-2" width="4" height="12" rx="1.4" fill="#7a5134"/>
    <circle cx="0" cy="-9" r="9" fill="${c}" stroke="${O}" stroke-width="1"/>
    <circle cx="-4.5" cy="-5" r="5.5" fill="${c}"/><circle cx="5" cy="-6" r="5" fill="${c}"/>
    <circle cx="-3" cy="-13" r="3.4" fill="#fff" opacity=".2"/>
  </g>`;

// Köylü: ayakları (x, y) noktasında; ~34 birim boyunda. Kol + alet ayrı grupta sallanır.
export function villager(x, y, { s: k = 1.2, shirt = '#d9534f', pants = '#4a3a2a', hat = 'kasket', hatColor = '#6b4a2e', tool = '', flip = false, mustache = false, swing = 'room-swing', delay = 0, tie = '', apron = '', skin = SKIN } = {}) {
  const hats = {
    kasket: `<path d="M-6 -27.4c0-4 2.6-6 6-6s6 2 6 6z" fill="${hatColor}" stroke="${O}" stroke-width="1"/><path d="M2 -27.6h7" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`,
    hasir: `<ellipse cx="0" cy="-27.6" rx="10" ry="2.4" fill="#e8c25a" stroke="${O}" stroke-width="1"/><path d="M-5 -28c0-3.4 2-5 5-5s5 1.6 5 5z" fill="#f2d377" stroke="${O}" stroke-width="1"/>`,
    yazma: `<path d="M-6.4 -25c-.6-5 2.6-8.4 6.4-8.4s7 3.4 6.4 8.4c-1.8-1.8-4-2.6-6.4-2.6s-4.6.8-6.4 2.6z" fill="${hatColor}" stroke="${O}" stroke-width="1"/>`,
    fes: `<path d="M-4.4 -27.6l.8-6h7.2l.8 6z" fill="#c0392b" stroke="${O}" stroke-width="1"/><path d="M3.6 -33.4l3 4" stroke="#1b2440" stroke-width="1.2"/>`,
    baret: `<path d="M-6.2 -26.6c0-5 2.8-7.6 6.2-7.6s6.2 2.6 6.2 7.6z" fill="${hatColor}" stroke="${O}" stroke-width="1"/><path d="M-7.4 -26.6h14.8" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/><path d="M0 -34v4" stroke="#fff" stroke-width="1" opacity=".6"/>`,
    kep: `<path d="M-5.6 -27c0-3.6 2.4-5.6 5.6-5.6s5.6 2 5.6 5.6z" fill="${hatColor}" stroke="${O}" stroke-width="1"/><path d="M3 -27.2h6.4" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`,
    sac: `<path d="M-5 -25.6c-.4-4.4 2-7 5-7s5.4 2.6 5 7c-1-2-2.6-3-5-3s-4 1-5 3z" fill="${hatColor}" stroke="${O}" stroke-width=".8"/>`,
    uzun: `<path d="M-5.6 -20c-1-7 1-12.6 5.6-12.6s6.6 5.6 5.6 12.6c-1-4-1.6-7-5.6-7.6-4 .6-4.6 3.6-5.6 7.6z" fill="${hatColor}" stroke="${O}" stroke-width=".8"/>`,
    sapka: `<ellipse cx="0" cy="-28" rx="8" ry="1.8" fill="${hatColor}" stroke="${O}" stroke-width=".9"/><path d="M-4.6 -28.4l.8-5h7.6l.8 5z" fill="${hatColor}" stroke="${O}" stroke-width=".9"/>`,
    yok: '',
  };
  const tools = {
    capa: `<path d="M3 -16l14 -12" stroke="#7a5134" stroke-width="2.2" stroke-linecap="round"/><path d="M15 -30l5 4-2 2-5-3z" fill="#9aa3b5" stroke="${O}" stroke-width=".8"/>`,
    tirpan: `<path d="M3 -16l12 -14" stroke="#7a5134" stroke-width="2" stroke-linecap="round"/><path d="M15 -30c6 0 10 3 12 8-4-3-8-4-12-4z" fill="#c9ced8" stroke="${O}" stroke-width=".8"/>`,
    cuval: `<path d="M2 -26c4-2 10-2 12 2l-1 9c-3 2-8 2-11 0z" fill="#d9b779" stroke="${O}" stroke-width="1"/><path d="M4 -24h8" stroke="#a5824a" stroke-width="1"/>`,
    sopa: `<path d="M4 -16l10 -6" stroke="#7a5134" stroke-width="1.8" stroke-linecap="round"/>`,
    tespih: `<path d="M4 -15c1 4 3 6 2 9" fill="none" stroke="#c0392b" stroke-width="1.2" stroke-dasharray="1.2 1"/>`,
    cekic: `<path d="M3 -16l9 -10" stroke="#7a5134" stroke-width="2" stroke-linecap="round"/><path d="M8.6 -30.4l6.4 5.6-2 2.2-6.4-5.6z" fill="#5d6577" stroke="${O}" stroke-width=".8"/>`,
    testere: `<path d="M4 -16l14 -2" stroke="#7a5134" stroke-width="2.4" stroke-linecap="round"/><path d="M8 -17l16-2v4l-16 1z" fill="#c9ced8" stroke="${O}" stroke-width=".7"/>`,
    anahtar: `<path d="M3 -16l9 -8" stroke="#9aa3b5" stroke-width="2.2" stroke-linecap="round"/><path d="M11 -27a3 3 0 1 0 4 4l-2-2z" fill="#9aa3b5" stroke="${O}" stroke-width=".7"/>`,
    dosya: `<rect x="3" y="-21" width="9" height="11" rx="1" fill="#f2c14e" stroke="${O}" stroke-width=".8"/><path d="M5 -17h5M5 -14h5" stroke="#a5752a" stroke-width=".8"/>`,
    tablet: `<rect x="3" y="-22" width="8" height="11" rx="1.4" fill="#2f3342" stroke="${O}" stroke-width=".8"/><rect x="4.4" y="-20.6" width="5.2" height="7.4" fill="#5bb8f0"/>`,
    tahta: `<path d="M-4 -24l24 -4v3l-24 4z" fill="#c89a5c" stroke="${O}" stroke-width=".8"/>`,
    supurge: `<path d="M3 -16l6 14" stroke="#7a5134" stroke-width="1.6" stroke-linecap="round"/><path d="M6 -2l8 0-1 4h-6z" fill="#e8c25a" stroke="${O}" stroke-width=".7"/>`,
    kutu: `<rect x="1" y="-26" width="13" height="11" rx="1" fill="#c89a5c" stroke="${O}" stroke-width=".9"/><path d="M1 -22h13M7.5 -26v4" stroke="#a5752a" stroke-width=".9"/>`,
    bayrak: `<path d="M4 -16v-20" stroke="#7a5134" stroke-width="1.2"/><path d="M4 -36h10l-2 3 2 3H4z" fill="#e2302d" stroke="${O}" stroke-width=".6"/>`,
    '': '',
  };
  const s = flip ? -k : k;
  return `
  <g transform="translate(${x} ${y}) scale(${s} ${k})">
    <ellipse cx="0" cy="1" rx="8" ry="1.8" fill="#000" opacity=".15"/>
    <g class="scene-bob" style="animation-delay:${delay}s">
      <rect x="-4.6" y="-9" width="3.6" height="9" rx="1.2" fill="${pants}" stroke="${O}" stroke-width=".8"/>
      <rect x="1" y="-9" width="3.6" height="9" rx="1.2" fill="${pants}" stroke="${O}" stroke-width=".8"/>
      <path d="M-6 -9.4c-.4-6 1-10.6 6-10.6s6.4 4.6 6 10.6z" fill="${shirt}" stroke="${O}" stroke-width="1"/>
      ${apron ? `<path d="M-4 -17h8l1 8h-10z" fill="${apron}" stroke="${O}" stroke-width=".7"/>` : ''}
      ${tie ? `<path d="M-.8 -19.6h1.6l.8 7-1.6 1.6-1.6-1.6z" fill="${tie}" stroke="${O}" stroke-width=".5"/><path d="M-2.6 -20l2.6 2.4 2.6-2.4" fill="#fff" stroke="${O}" stroke-width=".5"/>` : ''}
      <circle cx="0" cy="-24" r="4.6" fill="${skin}" stroke="${O}" stroke-width="1"/>
      <circle cx="1.8" cy="-24.4" r=".7" fill="${O}"/>
      ${mustache ? `<path d="M-.6 -21.6q2.4-1.2 4.8 0q-2.4 1.6-4.8 0z" fill="#3b2a20"/>` : ''}
      ${hats[hat] ?? ''}
      <g class="${tool ? swing : ''}" style="transform-origin:2px -17px;animation-delay:${delay}s">
        <path d="M2 -18l4 3" stroke="${shirt}" stroke-width="3" stroke-linecap="round"/>
        ${tools[tool] ?? ''}
        <circle cx="5" cy="-15.6" r="1.6" fill="${skin}" stroke="${O}" stroke-width=".6"/>
      </g>
    </g>
  </g>`;
}


// İç mekân: duvar (isteğe bağlı tuğla deseni), pencere ve zemin
export const indoor = (id, { wall = '#e9dcc4', floor = '#b98a5a', bricks = false, windowAt = [] } = {}) => {
  const brick = bricks
    ? `<defs><pattern id="room-brick-${id}" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="${wall}"/><path d="M0 0h24M0 6h24M6 0v6M18 6v6" stroke="#000" stroke-opacity=".12" stroke-width="1"/></pattern></defs>`
    : '';
  const wins = windowAt
    .map((x) => `<g transform="translate(${x} 14)"><rect width="30" height="24" rx="2" fill="#bfe6fb" stroke="${O}" stroke-width="1.2"/><path d="M15 0v24M0 12h30" stroke="${O}" stroke-width="1"/><path d="M3 20l8-14" stroke="#fff" stroke-width="2" opacity=".6"/></g>`)
    .join('');
  return `${brick}
  <rect width="360" height="96" fill="${bricks ? `url(#room-brick-${id})` : wall}"/>
  ${wins}
  <path d="M0 70h360v26H0z" fill="${floor}"/>
  <path d="M0 70h360" stroke="${O}" stroke-width="1.2" opacity=".5"/>`;
};

// Duman bulutu: yükselip kaybolur (scene-smoke)
export const smoke = (x, y, delay = 0, c = '#cfd4dc') => `
  <g transform="translate(${x} ${y})"><g class="scene-smoke" style="animation-delay:${delay}s">
    <circle r="5" fill="${c}" opacity=".85"/><circle cx="5" cy="-3" r="4" fill="${c}" opacity=".8"/>
  </g></g>`;

// Dönen dişli
export const gear = (cx, cy, r, color = '#9aa3b5', duration = 4) => {
  let teeth = '';
  for (let i = 0; i < 8; i++) teeth += `<rect x="-1.8" y="${-r - 2.6}" width="3.6" height="4" fill="${color}" stroke="${O}" stroke-width=".5" transform="rotate(${i * 45})"/>`;
  return `<g transform="translate(${cx} ${cy})"><g class="scene-spin" style="animation-duration:${duration}s">${teeth}<circle r="${r}" fill="${color}" stroke="${O}" stroke-width="1"/><circle r="${r * 0.35}" fill="#5d6577"/></g></g>`;
};

// Tekerlek (araçlar için); duration 0 = duran araç
export const tyre = (cx, cy, r, duration = 1.2) => `
  <g transform="translate(${cx} ${cy})"><g${duration ? ` class="scene-spin" style="animation-duration:${duration}s"` : ''}>
    <circle r="${r}" fill="#2c2f3a" stroke="${O}" stroke-width="1"/><circle r="${r * 0.5}" fill="#c9ced8"/>
    <path d="M0 ${-r * 0.5}V${r * 0.5}M${-r * 0.5} 0H${r * 0.5}" stroke="#5d6577" stroke-width="1"/>
  </g></g>`;

// Bayrak direği ve dalgalanan bayrak
export const flagPole = (x, y, h = 40, color = '#e2302d') => `
  <g transform="translate(${x} ${y})"><path d="M0 0V${-h}" stroke="#9aa3b5" stroke-width="1.6"/>
    <g class="scene-flag"><path d="M0 ${-h}h16v10H0z" fill="${color}" stroke="${O}" stroke-width=".6"/><circle cx="6" cy="${-h + 5}" r="2" fill="#fff"/></g></g>`;
