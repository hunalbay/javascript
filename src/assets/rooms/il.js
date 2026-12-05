// İL atölye panelleri (SVG, 360×96). Yerleşim kuralları için bkz. koy.js:
// ad etiketi sol üstte (x < 175, y < 28), satın al düğmesi sağ altta; asıl konu x 50–215 arasında.
import { O, svg, outdoor, cloud, tree, villager, indoor, smoke, gear, tyre, flagPole } from './common.js';

// Taşıma bandı: kayan ürünler (room-slide) ve dönen silindirler
const belt = (x1, x2, y, item, { duration = 5, count = 3 } = {}) => {
  const w = x2 - x1;
  let items = '';
  for (let i = 0; i < count; i++) {
    items += `<g class="room-slide" style="--slide:${w - 16}px;animation-duration:${duration}s;animation-delay:${(-duration * i) / count}s"><g transform="translate(${x1 + 4} ${y - 1})">${item}</g></g>`;
  }
  let rollers = '';
  for (let x = x1 + 6; x < x2; x += 16) rollers += `<circle cx="${x}" cy="${y + 4}" r="2.4" fill="#5d6577" stroke="${O}" stroke-width=".5"/>`;
  return `<path d="M${x1} ${y}h${w}v8H${x1}z" fill="#3a3f52" stroke="${O}" stroke-width="1"/>${rollers}
    <path d="M${x1 + 6} ${y + 8}v14M${x2 - 6} ${y + 8}v14" stroke="#5d6577" stroke-width="2.4"/>${items}`;
};

export const ilRooms = {
  // Fabrika işçileri: baretli işçiler, makine başında anahtar çeviren, kutu taşıyan
  isci: svg('isci', `
    ${indoor('isci', { wall: '#c9d1dc', floor: '#7d8597', windowAt: [200, 250, 300] })}
    <path d="M0 70h360" stroke="#ffc83d" stroke-width="3" stroke-dasharray="12 8"/>
    <g transform="translate(70 70)">
      <rect x="-26" y="-34" width="46" height="34" rx="3" fill="#5b8def" stroke="${O}" stroke-width="1"/>
      <rect x="-20" y="-28" width="16" height="12" rx="1.4" fill="#bfe6fb" stroke="${O}" stroke-width=".8"/>
      <g class="room-blink"><circle cx="10" cy="-26" r="2.4" fill="#4cc38a"/></g>
      <circle cx="10" cy="-18" r="2.4" fill="#e2574c"/>
    </g>
    ${gear(56, 50, 6, '#c9ced8', 3)}
    ${villager(110, 90, { shirt: '#f2994a', pants: '#2c3550', tool: 'anahtar', hat: 'baret', hatColor: '#ffc83d', flip: true })}
    <g class="room-walk" style="--walk:48px;transform-origin:150px 0;animation-duration:8s">${villager(150, 90, { shirt: '#3a7bd5', pants: '#2c3550', tool: 'kutu', hat: 'baret', hatColor: '#ffffff', swing: '' })}</g>
    <g fill="#c89a5c" stroke="${O}" stroke-width=".8"><rect x="222" y="58" width="14" height="12"/><rect x="236" y="58" width="14" height="12"/><rect x="229" y="46" width="14" height="12"/></g>`),

  // Tekstil fabrikası: dokuma tezgâhı, dönen bobinler, bantta kumaş topları
  tekstil: svg('tekstil', `
    ${indoor('tekstil', { wall: '#efe2d0', floor: '#a59a8e', windowAt: [210, 290] })}
    <g transform="translate(46 70)">
      <rect x="0" y="-40" width="60" height="40" rx="2" fill="#8a5a36" stroke="${O}" stroke-width="1"/>
      <rect x="6" y="-34" width="48" height="22" fill="#f2efe6" stroke="${O}" stroke-width=".8"/>
      <g stroke="#e2574c" stroke-width="1.2"><path d="M8 -32v18M14 -32v18M20 -32v18M26 -32v18M32 -32v18M38 -32v18M44 -32v18M50 -32v18"/></g>
      <g class="room-slide" style="--slide:40px;animation-duration:1.6s"><rect x="6" y="-25" width="8" height="4" rx="1" fill="#5b8def" stroke="${O}" stroke-width=".6"/></g>
    </g>
    <g transform="translate(118 44)"><g class="scene-spin" style="animation-duration:1.4s"><circle r="5" fill="#a855f7" stroke="${O}" stroke-width=".8"/><path d="M-5 0h10" stroke="#fff" stroke-width="1"/></g></g>
    <g transform="translate(118 56)"><g class="scene-spin" style="animation-duration:1.8s"><circle r="5" fill="#4cc38a" stroke="${O}" stroke-width=".8"/><path d="M-5 0h10" stroke="#fff" stroke-width="1"/></g></g>
    ${belt(118, 230, 62, `<rect width="12" height="9" rx="4" fill="#e2574c" stroke="${O}" stroke-width=".7"/><path d="M3 0v9M7 0v9" stroke="#f2efe6" stroke-width=".8"/>`, { duration: 6 })}
    ${villager(140, 92, { shirt: '#c0392b', pants: '#4a3a2a', tool: '', hat: 'yazma', hatColor: '#5b8def', s: 1.1 })}
    ${villager(186, 92, { shirt: '#4cc38a', pants: '#2c3550', tool: 'kutu', hat: 'uzun', hatColor: '#3b2a20', s: 1.1, delay: -0.6 })}`),

  // Konserve fabrikası: bantta ilerleyen kutular, dolum makinesi, kasaya koyan işçi
  konserve: svg('konserve', `
    ${indoor('konserve', { wall: '#d8e8e2', floor: '#8fa39b' })}
    <g transform="translate(110 30)">
      <path d="M-14 0h28v18l-6 8h-16l-6-8z" fill="#c9ced8" stroke="${O}" stroke-width="1"/>
      <path d="M-4 26v6" stroke="#5d6577" stroke-width="3"/>
      <g class="room-blink"><circle cx="8" cy="6" r="2" fill="#e2574c"/></g>
      <path d="M-10 4h12" stroke="#5d6577" stroke-width="2"/>
    </g>
    ${belt(40, 230, 64, `<rect width="9" height="11" rx="1.6" fill="#c9ced8" stroke="${O}" stroke-width=".7"/><rect y="3" width="9" height="5" fill="#e2574c"/>`, { duration: 5, count: 4 })}
    ${villager(204, 92, { shirt: '#ffffff', pants: '#2c3550', tool: 'kutu', hat: 'kep', hatColor: '#ffffff', apron: '#5bb8f0', s: 1.1, flip: true })}
    <g fill="#c89a5c" stroke="${O}" stroke-width=".8"><rect x="236" y="56" width="24" height="14"/></g>
    <g fill="#c9ced8" stroke="${O}" stroke-width=".5"><rect x="239" y="50" width="5" height="6"/><rect x="245" y="50" width="5" height="6"/><rect x="251" y="50" width="5" height="6"/></g>`),

  // Kamyonlar: yolda giden yüklü kamyon, egzoz dumanı, depo kapısı
  kamyon: svg('kamyon', `
    ${outdoor('kamyon', '#9fcf72', '#b8d99a')}
    ${cloud(220, 14, 0.8, -6)}
    <g transform="translate(300 70)"><path d="M-30 0v-34h60V0z" fill="#c9ced8" stroke="${O}" stroke-width="1"/><path d="M-20 0v-22h40V0z" fill="#7d8597" stroke="${O}" stroke-width=".8"/><path d="M-20 -16h40M-20 -10h40M-20 -4h40" stroke="#5d6577"/></g>
    <path d="M0 72h360v24H0z" fill="#5d6577"/>
    <path d="M0 84h360" stroke="#f4efe6" stroke-width="2" stroke-dasharray="14 10"/>
    <g class="room-walk" style="--walk:60px;transform-origin:120px 0;animation-duration:9s">
      <g transform="translate(120 90)">
        <rect x="-44" y="-30" width="50" height="24" rx="2" fill="#2f6fbf" stroke="${O}" stroke-width="1.2"/>
        <path d="M-40 -24h42M-40 -18h42M-40 -12h42" stroke="#5b8def" stroke-width="1"/>
        <path d="M6 -24h14l8 10v8H6z" fill="#e2574c" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M10 -20h9l5 6h-14z" fill="#bfe6fb" stroke="${O}" stroke-width=".8"/>
        ${tyre(-32, -5, 6, 0.8)}${tyre(-18, -5, 6, 0.8)}${tyre(18, -5, 6, 0.8)}
      </g>
      ${smoke(72, 80, 0, '#9aa3b5')}${smoke(66, 76, -1.2, '#9aa3b5')}
    </g>
    ${tree(40, 66, 1)}`),

  // Elektrik santrali: soğutma kulesinden buhar, direklerde kablolar, dönen türbin
  santral: svg('santral', `
    ${outdoor('santral', '#93cf6e', '#b8d99a')}
    <g transform="translate(90 72)">
      <path d="M-18 0c4-10 4-20-2-30h40c-6 10-6 20-2 30z" fill="#d4d8e0" stroke="${O}" stroke-width="1.2"/>
      <path d="M-17 -22h36" stroke="#e2574c" stroke-width="3"/>
    </g>
    ${smoke(88, 40, 0, '#f4f6fb')}${smoke(98, 38, -1, '#f4f6fb')}${smoke(80, 39, -2, '#f4f6fb')}
    <g transform="translate(150 72)">
      <rect x="-20" y="-26" width="40" height="26" fill="#5d6577" stroke="${O}" stroke-width="1"/>
      <rect x="-14" y="-20" width="10" height="8" fill="#ffd36b" stroke="${O}" stroke-width=".6"/>
      <path d="M8 -26v-14" stroke="#7d8597" stroke-width="4"/>
    </g>
    ${gear(190, 56, 8, '#ffc83d', 2.4)}
    <g stroke="#5d6577" stroke-width="1.6" fill="none"><path d="M226 72V30M216 36h20M218 44h16"/><path d="M290 72V34M280 40h20M282 48h16"/></g>
    <path d="M216 36c30 10 44 10 74 4M236 36c30 10 44 10 64 4" stroke="#2f3342" stroke-width=".8" fill="none"/>
    <g transform="translate(206 40)"><g class="room-blink"><path d="M0 0l-4 8h4l-2 8 7-10h-4l2-6z" fill="#ffd13d" stroke="${O}" stroke-width=".6"/></g></g>
    ${villager(120, 92, { shirt: '#f2994a', pants: '#2c3550', tool: 'tablet', hat: 'baret', hatColor: '#ffffff' })}`),

  // Vali: valilik binası, bayrak, takım elbiseli vali ve makam aracı
  vali: svg('vali', `
    ${outdoor('vali', '#86c862')}
    <g transform="translate(260 74)">
      <path d="M-80 0V-46h160V0z" fill="#e9e4d8" stroke="${O}" stroke-width="1"/>
      <path d="M-30 -46l30-14 30 14z" fill="#c9ced8" stroke="${O}" stroke-width="1"/>
      <g fill="#c9ced8" stroke="${O}" stroke-width=".8"><rect x="-26" y="-44" width="6" height="44"/><rect x="-10" y="-44" width="6" height="44"/><rect x="4" y="-44" width="6" height="44"/><rect x="20" y="-44" width="6" height="44"/></g>
      <g fill="#7aa7d6" stroke="${O}" stroke-width=".8"><rect x="-70" y="-38" width="12" height="12"/><rect x="-50" y="-38" width="12" height="12"/><rect x="40" y="-38" width="12" height="12"/><rect x="60" y="-38" width="12" height="12"/></g>
    </g>
    ${flagPole(178, 76, 40)}
    <path d="M0 76h360v20H0z" fill="#9aa3b5"/>
    ${tree(50, 70, 1.1)}
    <g transform="translate(74 90)">
      <path d="M-18 -4v-8l6-6h20l8 6h6v8z" fill="#1b2440" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-10 -12l3-4h12l4 4z" fill="#bfe6fb"/>
      ${tyre(-10, -3, 4, 0)}${tyre(14, -3, 4, 0)}
    </g>
    ${villager(130, 92, { shirt: '#1b2440', pants: '#1b2440', tool: 'dosya', hat: 'sac', hatColor: '#9aa3b5', tie: '#c0392b', mustache: true })}
    ${villager(156, 92, { shirt: '#5d6577', pants: '#2c3550', tool: 'tablet', hat: 'sac', hatColor: '#3b2a20', tie: '#2f6fbf', s: 1.05, delay: -0.7 })}`),
};
