// BÖLGE atölye panelleri (SVG, 360×96). Yerleşim kuralları için bkz. koy.js:
// ad etiketi sol üstte (x < 175, y < 28), satın al düğmesi sağ altta; asıl konu x 50–215 arasında.
import { O, svg, outdoor, cloud, villager, indoor, smoke, gear, tyre } from './common.js';

// Robot kol: tabanından sallanır (room-swing), ucunda kaynak kıvılcımı
const robotArm = (x, y, delay = 0, color = '#f2994a') => `
  <g transform="translate(${x} ${y})">
    <rect x="-8" y="-6" width="16" height="6" rx="1.6" fill="#3a3f52" stroke="${O}" stroke-width="1"/>
    <g class="room-swing" style="transform-origin:0px -6px;animation-duration:1.8s;animation-delay:${delay}s">
      <path d="M0 -6l-4 -22 18 -8" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M0 -6l-4 -22 18 -8" fill="none" stroke="${O}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>
      <circle cx="-4" cy="-28" r="3" fill="#5d6577" stroke="${O}" stroke-width=".8"/>
      <path d="M14 -36l5 4" stroke="#5d6577" stroke-width="3" stroke-linecap="round"/>
      <g class="room-blink" style="animation-duration:.4s"><circle cx="20" cy="-31" r="2.4" fill="#ffd13d"/></g>
    </g>
  </g>`;

// Yük vagonu
const wagon = (x, y, color, load = '') => `
  <g transform="translate(${x} ${y})">
    <rect x="-20" y="-16" width="40" height="13" rx="1.4" fill="${color}" stroke="${O}" stroke-width="1"/>
    ${load}
    <path d="M-22 -3h44" stroke="${O}" stroke-width="1.6"/>
    ${tyre(-12, 0, 3.6, 0.6)}${tyre(12, 0, 3.6, 0.6)}
  </g>`;

const container = (color) => `<rect x="-14" y="-9" width="28" height="9" fill="${color}" stroke="${O}" stroke-width=".8"/><path d="M-10 -9v9M-5 -9v9M0 -9v9M5 -9v9M10 -9v9" stroke="#000" stroke-opacity=".2" stroke-width=".8"/>`;

export const bolgeRooms = {
  // Mühendisler: çizim masası, ekranda grafik, plan inceleyen mühendisler
  muhendis: svg('muhendis', `
    ${indoor('muhendis', { wall: '#dfe7f1', floor: '#8e9bb0', windowAt: [230, 290] })}
    <g transform="translate(64 70)">
      <path d="M-24 -26l46 -6 4 14-46 6z" fill="#f4f6fb" stroke="${O}" stroke-width="1"/>
      <path d="M-18 -24l36-4M-16 -20l20-2M0 -26l2 10" stroke="#2f6fbf" stroke-width="1"/>
      <path d="M-10 -14v14M14 -18v18" stroke="#5d6577" stroke-width="2.4"/>
    </g>
    <g transform="translate(176 70)">
      <rect x="-16" y="-34" width="32" height="22" rx="2" fill="#2f3342" stroke="${O}" stroke-width="1"/>
      <path d="M-12 -16l7-6 5 3 8-9 6 4" fill="none" stroke="#4cc38a" stroke-width="1.6"/>
      <g class="room-blink"><circle cx="12" cy="-30" r="1.4" fill="#e2574c"/></g>
      <path d="M0 -12v6M-8 -6h16" stroke="#5d6577" stroke-width="2"/>
      <path d="M-22 -6h44v6h-44z" fill="#a5752a" stroke="${O}" stroke-width=".8"/>
    </g>
    ${villager(104, 92, { shirt: '#ffffff', pants: '#2c3550', tool: 'dosya', hat: 'baret', hatColor: '#ffffff', tie: '#2f6fbf' })}
    ${villager(140, 92, { shirt: '#5b8def', pants: '#2c3550', tool: 'tablet', hat: 'uzun', hatColor: '#3b2a20', flip: true, delay: -0.6 })}`),

  // Çelik fabrikası: yüksek fırın, potadan dökülen erimiş çelik, kıvılcımlar
  celik: svg('celik', `
    ${indoor('celik', { wall: '#5d5048', floor: '#3a3230', bricks: true })}
    <g transform="translate(70 70)">
      <path d="M-20 0v-40l6-10h28l6 10V0z" fill="#7d8597" stroke="${O}" stroke-width="1.2"/>
      <path d="M-20 -26h40M-20 -14h40" stroke="#5d6577" stroke-width="2"/>
      <path d="M-8 0v-8h16V0z" fill="#2a1d18"/>
      <g class="room-flicker"><path d="M-6 0c0-4 3-6 6-8 3 2 6 4 6 8z" fill="#ff8a3d"/></g>
    </g>
    ${smoke(66, 20, 0, '#9aa3b5')}
    <g transform="translate(130 50)"><g class="room-swing" style="transform-origin:-10px -10px;animation-duration:3s">
      <path d="M-10 -10v8" stroke="#5d6577" stroke-width="1.6"/>
      <path d="M-20 -2h20l-3 14h-14z" fill="#5d6577" stroke="${O}" stroke-width="1"/>
      <path d="M-18 0h16" stroke="#ff8a3d" stroke-width="2.4"/>
    </g></g>
    <g class="room-flicker" style="animation-duration:.3s"><path d="M118 60c2 6 1 12 2 18h6c0-6-2-12 0-18z" fill="#ffb02e"/></g>
    <path d="M106 78h40v6h-40z" fill="#ff8a3d" stroke="${O}" stroke-width=".8"/>
    <g class="room-glint" style="animation-duration:.8s;transform-box:fill-box;transform-origin:center"><path d="M150 70l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#ffd13d"/></g>
    ${villager(182, 92, { shirt: '#9aa3b5', pants: '#3a3f52', tool: 'anahtar', hat: 'baret', hatColor: '#e2574c', apron: '#7a5134', flip: true })}`),

  // Otomobil fabrikası: banttaki gövdeler, kaynak yapan robot kollar
  otomobil: svg('otomobil', `
    ${indoor('otomobil', { wall: '#e6ebf2', floor: '#9aa3b5', windowAt: [250] })}
    <path d="M0 70h360" stroke="#ffc83d" stroke-width="3" stroke-dasharray="12 8"/>
    <path d="M30 74h210v6H30z" fill="#3a3f52" stroke="${O}" stroke-width="1"/>
    <g class="room-slide" style="--slide:150px;animation-duration:7s">
      <g transform="translate(46 74)">
        <path d="M0 -4v-8l8-8h20l10 8h6v8z" fill="#e2302d" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
        <path d="M10 -12l4-6h12l6 6z" fill="#bfe6fb" stroke="${O}" stroke-width=".7"/>
        ${tyre(10, -3, 4, 0)}${tyre(34, -3, 4, 0)}
      </g>
    </g>
    <g class="room-slide" style="--slide:150px;animation-duration:7s;animation-delay:-3.5s">
      <g transform="translate(46 74)">
        <path d="M0 -4v-8l8-8h20l10 8h6v8z" fill="#2f6fbf" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
        <path d="M10 -12l4-6h12l6 6z" fill="#bfe6fb" stroke="${O}" stroke-width=".7"/>
        ${tyre(10, -3, 4, 0)}${tyre(34, -3, 4, 0)}
      </g>
    </g>
    ${robotArm(112, 74)}${robotArm(170, 74, -0.9, '#ffc83d')}
    ${villager(214, 92, { shirt: '#2f6fbf', pants: '#2c3550', tool: 'tablet', hat: 'kep', hatColor: '#e2302d', s: 1.05, flip: true })}`),

  // Yük trenleri: raylarda ilerleyen lokomotif ve vagonlar
  tren: svg('tren', `
    ${outdoor('tren', '#9fcf72', '#b8d99a')}
    ${cloud(240, 14, 0.8, -14)}
    <path d="M0 80h360v16H0z" fill="#b9b2a5"/>
    <g stroke="#7a5134" stroke-width="3">${Array.from({ length: 24 }, (_, i) => `<path d="M${i * 16 + 4} 80v8"/>`).join('')}</g>
    <path d="M0 82h360M0 86h360" stroke="#5d6577" stroke-width="1.6"/>
    <g class="room-slide" style="--slide:170px;animation-duration:9s">
      <g transform="translate(-10 0)">
        ${wagon(30, 84, '#8a5a36', `<path d="M-18 -16c4-6 32-6 36 0z" fill="#3a3230"/>`)}
        ${wagon(74, 84, '#2f6fbf', `<g transform="translate(0 -16)">${container('#e2574c')}</g>`)}
        <g transform="translate(122 84)">
          <path d="M-22 -3v-18h24v-8h12v26z" fill="#2c3550" stroke="${O}" stroke-width="1"/>
          <path d="M14 -3v-14l8 4v10z" fill="#e2302d" stroke="${O}" stroke-width="1"/>
          <rect x="4" y="-27" width="8" height="7" fill="#bfe6fb" stroke="${O}" stroke-width=".6"/>
          <path d="M-14 -21v-8" stroke="#5d6577" stroke-width="4"/>
          <path d="M-22 -3h44" stroke="${O}" stroke-width="1.6"/>
          ${tyre(-12, 0, 4, 0.5)}${tyre(0, 0, 4, 0.5)}${tyre(12, 0, 4, 0.5)}
        </g>
        ${smoke(108, 50, 0, '#9aa3b5')}${smoke(104, 44, -1.1, '#9aa3b5')}
      </g>
    </g>
    <g transform="translate(300 80)"><path d="M0 0v-30" stroke="#5d6577" stroke-width="2"/><rect x="-5" y="-40" width="10" height="14" rx="2" fill="#2c3550"/><g class="room-blink"><circle cy="-36" r="2.4" fill="#e2574c"/></g><circle cy="-30" r="2.4" fill="#4cc38a" opacity=".4"/></g>`),

  // Konteyner limanı: vinç konteyner indirir, gemi, istiflenmiş konteynerler
  konteyner: svg('konteyner', `
    ${outdoor('konteyner', '#c9ced8', '#a9c8ea')}
    <path d="M0 62h360v8H0z" fill="#4f9ad8"/>
    <path d="M0 70h360v26H0z" fill="#9aa3b5"/>
    <g transform="translate(64 70)">
      <path d="M-34 -2h70l-6 10h-58z" fill="#2c3550" stroke="${O}" stroke-width="1"/>
      <g transform="translate(-14 -2)">${container('#e2574c')}</g><g transform="translate(14 -2)">${container('#4cc38a')}</g>
      <g transform="translate(0 -11)">${container('#ffc83d')}</g>
    </g>
    <g transform="translate(150 70)">
      <path d="M-26 0V-46M-14 0V-46" stroke="#ffc83d" stroke-width="3"/>
      <path d="M-34 -46h80v5h-80z" fill="#ffc83d" stroke="${O}" stroke-width="1"/>
      <path d="M-26 -30h12M-26 -16h12" stroke="#e8a91e" stroke-width="2"/>
      <g class="scene-bob" style="animation-duration:3s">
        <path d="M20 -41v16" stroke="${O}" stroke-width="1"/>
        <g transform="translate(20 -16)">${container('#2f6fbf')}</g>
      </g>
    </g>
    <g transform="translate(206 92)"><g transform="translate(0 0)">${container('#a855f7')}</g><g transform="translate(28 0)">${container('#e2574c')}</g><g transform="translate(14 -9)">${container('#4cc38a')}</g></g>
    ${villager(110, 92, { shirt: '#f2994a', pants: '#2c3550', tool: 'bayrak', hat: 'baret', hatColor: '#ffffff', swing: 'room-sway' })}`),

  // Kalkınma ajansı: cam ofis, sunum panosu, toplantıdaki uzmanlar
  ajans: svg('ajans', `
    ${indoor('ajans', { wall: '#eaf1f7', floor: '#b7c3d2', windowAt: [240, 290] })}
    <g transform="translate(70 66)">
      <rect x="-28" y="-36" width="56" height="34" rx="2" fill="#ffffff" stroke="${O}" stroke-width="1"/>
      <g fill="#5b8def"><rect x="-20" y="-14" width="7" height="10"/><rect x="-10" y="-20" width="7" height="16"/><rect x="0" y="-26" width="7" height="22"/></g>
      <path d="M-20 -24l10-4 10-6 12-2" fill="none" stroke="#4cc38a" stroke-width="1.6"/>
      <path d="M-8 -2l-6 10M8 -2l6 10" stroke="#5d6577" stroke-width="1.6"/>
    </g>
    <path d="M122 72h90v5h-90z" fill="#a5752a" stroke="${O}" stroke-width=".8"/>
    <path d="M128 77v14M206 77v14" stroke="#7a5134" stroke-width="3"/>
    <g fill="#f4f6fb" stroke="${O}" stroke-width=".6"><rect x="140" y="68" width="10" height="4"/><rect x="176" y="68" width="10" height="4"/></g>
    ${villager(110, 92, { shirt: '#2c3550', pants: '#1b2440', tool: 'sopa', hat: 'sac', hatColor: '#3b2a20', tie: '#c0392b', flip: true })}
    ${villager(160, 90, { shirt: '#4cc38a', pants: '#2c3550', tool: 'tablet', hat: 'uzun', hatColor: '#6b4a2e', s: 1, delay: -0.4 })}
    ${villager(190, 90, { shirt: '#5d6577', pants: '#2c3550', tool: 'dosya', hat: 'sac', hatColor: '#1d1712', s: 1, tie: '#2f6fbf', delay: -0.9 })}
    ${gear(220, 40, 6, '#ffc83d', 5)}`),
};
