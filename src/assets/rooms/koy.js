// KÖY atölye panelleri (SVG, 360×96): her birimin satırında, hareketli küçük sahne.
// Yerleşim kuralları (satır düzeni bunlara göre; 320 px ekranda x ~38–322 görünür):
//   - Sol üst (x < 175, y < 28): ad etiketi biner → yalnızca gökyüzü / duvar.
//   - Sağ alt (x > 245, y > 64): satın al düğmesi biner → yalnızca zemin.
//   - Satın al düğmesi dar ekranda x ~226'dan sağını örter → canlı/asıl konu x 50–215 arasında.
// room-walk: grup --walk kadar yürür, döner, geri gelir (transform-origin grubun ortası olmalı).
// Animasyon sınıfları (room-swing, room-walk, room-sway, scene-bob, scene-spin…) yalnızca
// transform özniteliği OLMAYAN gruplara verilir; konumlu parça iç içe grupla canlandırılır.

const O = '#2a3350';
const SKIN = '#f3c48e';

const svg = (id, body) =>
  `<svg viewBox="0 0 360 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" data-room="${id}">${body}</svg>`;

// Ortak gökyüzü + uzak tepe + zemin
const outdoor = (id, ground = '#7cc05e', far = '#a9d68a') => `
  <defs><linearGradient id="room-sky-${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8fd0f5"/><stop offset="1" stop-color="#e3f5ff"/>
  </linearGradient></defs>
  <rect width="360" height="96" fill="url(#room-sky-${id})"/>
  <path d="M0 52c40-12 80-14 120-6s90 8 130-4 80-8 110 0v54H0z" fill="${far}"/>
  <path d="M0 64c60-6 140-8 220-4s100 2 140-2v38H0z" fill="${ground}"/>`;

const cloud = (x, y, s, delay) => `
  <g class="scene-cloud" style="animation-delay:${delay}s;animation-duration:45s">
    <g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9">
      <ellipse cx="0" cy="0" rx="14" ry="6"/><ellipse cx="9" cy="-4" rx="8" ry="7"/><ellipse cx="18" cy="1" rx="8" ry="5"/>
    </g>
  </g>`;

const tree = (x, y, s = 1, c = '#4f9a45') => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-2" y="-2" width="4" height="12" rx="1.4" fill="#7a5134"/>
    <circle cx="0" cy="-9" r="9" fill="${c}" stroke="${O}" stroke-width="1"/>
    <circle cx="-4.5" cy="-5" r="5.5" fill="${c}"/><circle cx="5" cy="-6" r="5" fill="${c}"/>
    <circle cx="-3" cy="-13" r="3.4" fill="#fff" opacity=".2"/>
  </g>`;

// Köylü: ayakları (x, y) noktasında; ~34 birim boyunda. Kol + alet ayrı grupta sallanır.
function villager(x, y, { s: k = 1.2, shirt = '#d9534f', pants = '#4a3a2a', hat = 'kasket', hatColor = '#6b4a2e', tool = '', flip = false, mustache = false, swing = 'room-swing', delay = 0 } = {}) {
  const hats = {
    kasket: `<path d="M-6 -27.4c0-4 2.6-6 6-6s6 2 6 6z" fill="${hatColor}" stroke="${O}" stroke-width="1"/><path d="M2 -27.6h7" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`,
    hasir: `<ellipse cx="0" cy="-27.6" rx="10" ry="2.4" fill="#e8c25a" stroke="${O}" stroke-width="1"/><path d="M-5 -28c0-3.4 2-5 5-5s5 1.6 5 5z" fill="#f2d377" stroke="${O}" stroke-width="1"/>`,
    yazma: `<path d="M-6.4 -25c-.6-5 2.6-8.4 6.4-8.4s7 3.4 6.4 8.4c-1.8-1.8-4-2.6-6.4-2.6s-4.6.8-6.4 2.6z" fill="${hatColor}" stroke="${O}" stroke-width="1"/>`,
    fes: `<path d="M-4.4 -27.6l.8-6h7.2l.8 6z" fill="#c0392b" stroke="${O}" stroke-width="1"/><path d="M3.6 -33.4l3 4" stroke="#1b2440" stroke-width="1.2"/>`,
  };
  const tools = {
    capa: `<path d="M3 -16l14 -12" stroke="#7a5134" stroke-width="2.2" stroke-linecap="round"/><path d="M15 -30l5 4-2 2-5-3z" fill="#9aa3b5" stroke="${O}" stroke-width=".8"/>`,
    tirpan: `<path d="M3 -16l12 -14" stroke="#7a5134" stroke-width="2" stroke-linecap="round"/><path d="M15 -30c6 0 10 3 12 8-4-3-8-4-12-4z" fill="#c9ced8" stroke="${O}" stroke-width=".8"/>`,
    cuval: `<path d="M2 -26c4-2 10-2 12 2l-1 9c-3 2-8 2-11 0z" fill="#d9b779" stroke="${O}" stroke-width="1"/><path d="M4 -24h8" stroke="#a5824a" stroke-width="1"/>`,
    sopa: `<path d="M4 -16l10 -6" stroke="#7a5134" stroke-width="1.8" stroke-linecap="round"/>`,
    tespih: `<path d="M4 -15c1 4 3 6 2 9" fill="none" stroke="#c0392b" stroke-width="1.2" stroke-dasharray="1.2 1"/>`,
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
      <circle cx="0" cy="-24" r="4.6" fill="${SKIN}" stroke="${O}" stroke-width="1"/>
      <circle cx="1.8" cy="-24.4" r=".7" fill="${O}"/>
      ${mustache ? `<path d="M-.6 -21.6q2.4-1.2 4.8 0q-2.4 1.6-4.8 0z" fill="#3b2a20"/>` : ''}
      ${hats[hat] ?? ''}
      <g class="${tool ? swing : ''}" style="transform-origin:2px -17px;animation-delay:${delay}s">
        <path d="M2 -18l4 3" stroke="${shirt}" stroke-width="3" stroke-linecap="round"/>
        ${tools[tool] ?? ''}
        <circle cx="5" cy="-15.6" r="1.6" fill="${SKIN}" stroke="${O}" stroke-width=".6"/>
      </g>
    </g>
  </g>`;
}

// Eşek, at, öküz: yan görünüş; (x, y) ayak hizası, sağa bakar.
function donkey(x, y, { bags = true } = {}) {
  return `
  <g transform="translate(${x} ${y}) scale(1.2)">
    <ellipse cx="0" cy="1" rx="16" ry="2.2" fill="#000" opacity=".15"/>
    <g class="room-trot">
      <path d="M-12 -2v-8M-7 -2v-8M7 -2v-8M12 -2v-8" stroke="#6f6a72" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="0" cy="-15" rx="15" ry="8" fill="#8d8792" stroke="${O}" stroke-width="1"/>
      <path d="M11 -18l7-10 5 1 2 8-6 4z" fill="#8d8792" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M17 -27l-1-8 3 1 1 7M20 -27l1-7 2 2-1 6" fill="#8d8792" stroke="${O}" stroke-width=".9" stroke-linejoin="round"/>
      <ellipse cx="23.6" cy="-20.6" rx="2.6" ry="2" fill="#d8d2d8" stroke="${O}" stroke-width=".8"/>
      <circle cx="19.6" cy="-24" r=".9" fill="${O}"/>
      <path d="M-15 -16q-5 2-4 8" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>
      ${bags ? `<path d="M-8 -22h14v12c-3 3-11 3-14 0z" fill="#c8553d" stroke="${O}" stroke-width="1"/><path d="M-8 -17h14" stroke="#ffd36b" stroke-width="1.4"/>` : ''}
    </g>
  </g>`;
}

function horse(x, y, { color = '#a0622d', mane = '#4a2e1a', graze = false, cls = '' } = {}) {
  const head = graze
    ? `<g class="room-graze" style="transform-origin:14px -20px"><path d="M12 -22l10 14 4 0-1-4-8-12z" fill="${color}" stroke="${O}" stroke-width="1" stroke-linejoin="round"/><circle cx="21" cy="-11" r=".9" fill="${O}"/><path d="M12 -24l8 10" stroke="${mane}" stroke-width="2.4" stroke-linecap="round"/></g>`
    : `<path d="M13 -22l8-12 7 2 1 6-7 2-4 6z" fill="${color}" stroke="${O}" stroke-width="1" stroke-linejoin="round"/><path d="M20 -34l1-4 2 3" fill="${color}" stroke="${O}" stroke-width=".8"/><circle cx="23" cy="-30" r=".9" fill="${O}"/><path d="M12 -22c2-6 5-10 9-12" fill="none" stroke="${mane}" stroke-width="2.6" stroke-linecap="round"/>`;
  return `
  <g transform="translate(${x} ${y}) scale(1.15)">
    <ellipse cx="0" cy="1" rx="18" ry="2.2" fill="#000" opacity=".15"/>
    <g class="${cls}">
      <path d="M-13 -2v-11M-8 -2v-11M8 -2v-11M13 -2v-11" stroke="${color}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M-13 -1h-1M-8 -1h-1M8 -1h-1M13 -1h-1" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="0" cy="-17" rx="16" ry="8" fill="${color}" stroke="${O}" stroke-width="1"/>
      ${head}
      <path d="M-15 -19c-6 0-8 6-7 12" fill="none" stroke="${mane}" stroke-width="3" stroke-linecap="round"/>
    </g>
  </g>`;
}

function ox(x, y) {
  return `
  <g transform="translate(${x} ${y}) scale(1.15)">
    <ellipse cx="0" cy="1" rx="18" ry="2.4" fill="#000" opacity=".15"/>
    <g class="room-trot" style="animation-duration:1.4s">
      <path d="M-13 -2v-9M-7 -2v-9M8 -2v-9M13 -2v-9" stroke="#6d4a33" stroke-width="3.6" stroke-linecap="round"/>
      <ellipse cx="0" cy="-15" rx="17" ry="9" fill="#9a6a48" stroke="${O}" stroke-width="1"/>
      <path d="M-6 -22c4 3 10 3 13 0" fill="none" stroke="#7d5236" stroke-width="2"/>
      <path d="M13 -20l6-4h6l3 6-3 6h-8z" fill="#9a6a48" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M18 -24c-2-4 0-6 3-6M24 -24c2-3 5-3 6-1" fill="none" stroke="#f2efe6" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="27" cy="-15" rx="2.6" ry="2.2" fill="#e0a76e" stroke="${O}" stroke-width=".8"/>
      <circle cx="21.6" cy="-19.6" r=".9" fill="${O}"/>
      <path d="M-17 -16q-4 3-3 9" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>
    </g>
  </g>`;
}

const wheel = (cx, cy, r) => `
  <g transform="translate(${cx} ${cy})"><g class="scene-spin" style="animation-duration:2.4s">
    <circle r="${r}" fill="#a5824a" stroke="${O}" stroke-width="1.2"/>
    <circle r="${r - 2.4}" fill="none" stroke="#7a5134" stroke-width="1"/>
    <path d="M0 ${-r + 1}V${r - 1}M${-r + 1} 0H${r - 1}M${-(r - 2) * 0.7} ${-(r - 2) * 0.7}L${(r - 2) * 0.7} ${(r - 2) * 0.7}M${-(r - 2) * 0.7} ${(r - 2) * 0.7}L${(r - 2) * 0.7} ${-(r - 2) * 0.7}" stroke="#7a5134" stroke-width="1.2"/>
    <circle r="2" fill="#5d4a3e"/>
  </g></g>`;

const fence = (x1, x2, y) => {
  let posts = '';
  for (let x = x1; x <= x2; x += 14) posts += `<rect x="${x - 1.4}" y="${y - 14}" width="2.8" height="15" fill="#a5824a" stroke="${O}" stroke-width=".6"/>`;
  return `<g><path d="M${x1} ${y - 10}H${x2}M${x1} ${y - 4}H${x2}" stroke="#c89a5c" stroke-width="2.4"/>${posts}</g>`;
};

// Buğday başakları: sıra sıra, rüzgârda sallanır
const wheat = (x1, x2, y, h = 16) => {
  let s = '';
  for (let x = x1, i = 0; x <= x2; x += 7, i++) {
    s += `<g transform="translate(${x} ${y + (i % 2) * 2})"><g class="room-sway" style="animation-delay:${-(i % 5) * 0.3}s">
      <path d="M0 0V${-h}" stroke="#c99a3b" stroke-width="1.2"/>
      <ellipse cx="0" cy="${-h - 3}" rx="2" ry="4.4" fill="#f2c14e" stroke="#a5752a" stroke-width=".6"/>
    </g></g>`;
  }
  return s;
};

export const koyRooms = {
  // Irgatlar: sürülmüş tarlada çapa sallayan ırgatlar
  irgat: svg('irgat', `
    ${outdoor('irgat', '#8bc565')}
    ${cloud(200, 16, 0.9, -8)}
    ${tree(38, 60, 1.1)}${tree(332, 58, 0.9, '#5aa54c')}
    <path d="M60 70c80-4 170-4 250 0l8 26H52z" fill="#a8744a"/>
    <g stroke="#8a5a36" stroke-width="2" stroke-linecap="round" opacity=".8">
      <path d="M70 76h230M64 84h244M58 92h252"/>
    </g>
    <g fill="#7cc05e"><circle cx="90" cy="75" r="2.4"/><circle cx="130" cy="75" r="2.4"/><circle cx="170" cy="75" r="2.4"/><circle cx="210" cy="75" r="2.4"/></g>
    ${villager(82, 82, { shirt: '#d9534f', tool: 'capa', hat: 'hasir' })}
    ${villager(132, 86, { shirt: '#3a7bd5', tool: 'capa', hat: 'kasket', delay: -0.6 })}
    ${villager(182, 82, { shirt: '#e8a33d', tool: 'capa', hat: 'yazma', hatColor: '#c0392b', delay: -1.1 })}
    <g transform="translate(214 78)"><path d="M-8 0l2-9h12l2 9z" fill="#c89a5c" stroke="${O}" stroke-width="1"/><path d="M-6 -5h12" stroke="#a5752a"/><path d="M-6 -9c0-4 12-4 12 0" fill="none" stroke="#a5752a" stroke-width="1.4"/></g>`),

  // Çiftçiler: altın buğday tarlası, tırpanlı çiftçi, çuval taşıyan, korkuluk
  ciftci: svg('ciftci', `
    ${outdoor('ciftci', '#93cf6e')}
    ${cloud(120, 14, 0.8, -20)}
    <g transform="translate(300 60)"><path d="M-14 0v-18l14-10 14 10v18z" fill="#c8553d" stroke="${O}" stroke-width="1"/><rect x="-5" y="-11" width="10" height="11" fill="#7a3a2a" stroke="${O}" stroke-width=".8"/><path d="M-16 -17l16-12 16 12" fill="none" stroke="#f2efe6" stroke-width="2"/></g>
    <path d="M40 68h280v28H40z" fill="#e2b04a"/>
    ${wheat(46, 140, 80, 14)}
    ${villager(140, 88, { shirt: '#3f9a4a', tool: 'tirpan', hat: 'hasir', delay: -0.3 })}
    ${wheat(166, 236, 82, 14)}
    <g transform="translate(64 74)"><path d="M0 0v-26M-9 -18h18" stroke="#7a5134" stroke-width="2"/><circle cx="0" cy="-28" r="4.6" fill="#e8c25a" stroke="${O}" stroke-width="1"/><path d="M-8 -18l8 9 8-9z" fill="#5b8def" stroke="${O}" stroke-width=".8"/><ellipse cx="0" cy="-32" rx="6" ry="1.6" fill="#a5752a"/></g>
    <g class="room-walk" style="--walk:-36px;transform-origin:206px 0;animation-duration:7s">${villager(206, 84, { shirt: '#d9534f', tool: 'cuval', hat: 'kasket', swing: '', flip: true })}</g>`),

  // Eşekler: taş duvarlı köy yolunda heybeli eşek, yularını tutan köylü, kuyu
  esek: svg('esek', `
    ${outdoor('esek', '#9fcf72')}
    ${cloud(240, 18, 0.8, -4)}
    <path d="M0 74c90-4 270-4 360 0v22H0z" fill="#d9b779"/>
    <path d="M0 78c90-3 270-3 360 0" stroke="#c49a5a" stroke-width="1.4" fill="none" stroke-dasharray="6 6"/>
    <g fill="#b9b2a5" stroke="${O}" stroke-width=".8"><rect x="34" y="60" width="16" height="8" rx="2"/><rect x="50" y="60" width="16" height="8" rx="2"/><rect x="42" y="52" width="16" height="8" rx="2"/><rect x="66" y="60" width="14" height="8" rx="2"/></g>
    <g transform="translate(316 70)"><rect x="-12" y="-12" width="24" height="12" rx="2" fill="#b9b2a5" stroke="${O}" stroke-width="1"/><path d="M-12 -26v14M12 -26v14M-15 -26h30" stroke="#7a5134" stroke-width="2"/><path d="M0 -26v8" stroke="${O}"/><rect x="-3" y="-18" width="6" height="5" fill="#a5824a" stroke="${O}" stroke-width=".6"/></g>
    <g class="room-walk" style="--walk:36px;transform-origin:118px 0;animation-duration:9s">
      ${donkey(100, 86)}
      ${villager(140, 88, { shirt: '#5b8def', tool: 'sopa', hat: 'kasket', swing: '' })}
    </g>`),

  // Atlar: çitle çevrili çayırda biri otlayan, biri tırıs giden at; saman balyaları
  at: svg('at', `
    ${outdoor('at', '#86c862')}
    ${cloud(60, 18, 0.7, -12)}${cloud(280, 12, 0.8, -30)}
    ${tree(334, 62, 1)}
    ${fence(28, 340, 70)}
    <g fill="#e8c25a" stroke="${O}" stroke-width=".8"><rect x="44" y="72" width="22" height="13" rx="3"/><rect x="58" y="62" width="20" height="12" rx="3"/></g>
    <g stroke="#c99a3b" stroke-width=".8"><path d="M48 76h14M48 80h14M62 66h12M62 70h12"/></g>
    ${horse(104, 88, { graze: true })}
    <g class="room-walk" style="--walk:-36px;transform-origin:196px 0;animation-duration:6s">${horse(196, 86, { color: '#f2efe6', mane: '#9aa3b5', cls: 'room-trot' })}</g>`),

  // Öküz arabaları: saman yüklü kağnı, tekerlekler döner, arabacı önde
  okuz: svg('okuz', `
    ${outdoor('okuz', '#93cf6e')}
    ${cloud(170, 14, 0.9, -16)}
    ${tree(300, 60, 1.1)}${tree(334, 58, 0.8, '#5aa54c')}
    <path d="M0 76c90-3 270-3 360 0v20H0z" fill="#c9a26b"/>
    <path d="M0 82c90-2 270-2 360 0" stroke="#b08a52" stroke-width="1.2" fill="none" stroke-dasharray="8 6"/>
    <g class="room-walk" style="--walk:30px;transform-origin:104px 0;animation-duration:10s">
     <g transform="translate(-50 0)">
      <path d="M120 72h-24" stroke="#7a5134" stroke-width="2.4"/>
      <path d="M98 60h46l-4 14H102z" fill="#c89a5c" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M100 60c4-12 36-14 42 0z" fill="#f2c14e" stroke="${O}" stroke-width="1"/>
      <path d="M108 54l4-4M120 50l2-4M132 52l4-3" stroke="#c99a3b" stroke-width="1.2"/>
      ${wheel(108, 78, 8)}${wheel(134, 78, 8)}
      ${ox(172, 88)}
      ${villager(212, 88, { shirt: '#c0392b', tool: 'sopa', hat: 'kasket', hatColor: '#3b2a20', swing: 'room-swing' })}
     </g>
    </g>`),

  // Köy Ağası: konağın önünde tespihli, bıyıklı ağa; altın kesesi ve sandık
  aga: svg('aga', `
    ${outdoor('aga', '#86c862')}
    <g transform="translate(240 74)">
      <path d="M-70 0V-40h140V0z" fill="#f2e6cf" stroke="${O}" stroke-width="1"/>
      <path d="M-78 -40l78-22 78 22z" fill="#a5432f" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-70 -26h140" stroke="#7a5134" stroke-width="3"/>
      <g fill="#7aa7d6" stroke="${O}" stroke-width=".8"><rect x="-58" y="-38" width="12" height="10"/><rect x="-34" y="-38" width="12" height="10"/><rect x="22" y="-38" width="12" height="10"/><rect x="46" y="-38" width="12" height="10"/></g>
      <g fill="#7aa7d6" stroke="${O}" stroke-width=".8"><rect x="-58" y="-20" width="12" height="12"/><rect x="46" y="-20" width="12" height="12"/></g>
      <path d="M-10 0v-20c0-6 20-6 20 0V0z" fill="#7a3a2a" stroke="${O}" stroke-width="1"/>
      <path d="M-26 0V-24M26 0V-24" stroke="#c89a5c" stroke-width="3"/>
    </g>
    <path d="M0 74h360v22H0z" fill="#b9b2a5"/>
    <path d="M0 74h360" stroke="#9a9384" stroke-width="2"/>
    ${tree(54, 66, 1.1)}${tree(96, 70, 0.8, '#5aa54c')}
    ${villager(146, 90, { shirt: '#2c3550', pants: '#1b2440', tool: 'tespih', hat: 'fes', mustache: true, swing: 'room-swing' })}
    <g transform="translate(176 88)">
      <path d="M-2 0c-3-2-3-8 2-10h6c5 2 5 8 2 10z" fill="#c89a5c" stroke="${O}" stroke-width="1"/>
      <path d="M0 -10l2-3h2l2 3" fill="none" stroke="${O}" stroke-width="1"/>
      <g class="room-glint"><path d="M14 -16l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z" fill="#fff6c4"/></g>
      <g transform="translate(20 0)"><path d="M0 0v-9h16V0z" fill="#8a5a36" stroke="${O}" stroke-width="1"/><path d="M-1 -9c0-5 18-5 18 0z" fill="#a5752a" stroke="${O}" stroke-width="1"/><rect x="6" y="-8" width="4" height="4" fill="#ffd13d" stroke="${O}" stroke-width=".6"/><g fill="#ffd13d" stroke="${O}" stroke-width=".5"><circle cx="3" cy="-11" r="2"/><circle cx="8" cy="-12" r="2"/><circle cx="13" cy="-11" r="2"/></g></g>
    </g>`),
};
