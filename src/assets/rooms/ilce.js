// İLÇE atölye panelleri (SVG, 360×96). Yerleşim kuralları için bkz. koy.js:
// ad etiketi sol üstte (x < 175, y < 28), satın al düğmesi sağ altta; asıl konu x 50–215 arasında.
import { O, svg, outdoor, cloud, tree, villager, indoor, smoke, tyre, flagPole } from './common.js';

// Tezgâh: ahşap masa
const bench = (x, y, w = 60) => `
  <g transform="translate(${x} ${y})">
    <path d="M0 0h${w}v5H0z" fill="#a5752a" stroke="${O}" stroke-width="1"/>
    <path d="M4 5v14M${w - 4} 5v14" stroke="#7a5134" stroke-width="3"/>
  </g>`;

// Kıvılcım: kısa süre parlayıp söner
const spark = (x, y, delay) => `
  <g transform="translate(${x} ${y})"><g class="room-glint" style="animation-delay:${delay}s;animation-duration:.9s;transform-box:fill-box;transform-origin:center">
    <path d="M0 -3l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#ffd13d"/>
  </g></g>`;

export const ilceRooms = {
  // Çıraklar: usta atölyesinde tahta taşıyan, süpüren çıraklar; usta yol gösterir
  cirak: svg('cirak', `
    ${indoor('cirak', { wall: '#e6d3b3', floor: '#a97c50', windowAt: [196, 290] })}
    <g fill="#8a5a36" stroke="${O}" stroke-width=".8"><rect x="40" y="30" width="44" height="4"/><rect x="40" y="44" width="44" height="4"/></g>
    <g fill="#9aa3b5" stroke="${O}" stroke-width=".6"><rect x="46" y="22" width="4" height="8"/><rect x="56" y="24" width="6" height="6"/><rect x="70" y="36" width="8" height="8"/></g>
    ${bench(118, 66, 56)}
    ${villager(84, 88, { shirt: '#2c3550', tool: 'dosya', hat: 'kasket', hatColor: '#3b2a20', mustache: true })}
    <g class="room-walk" style="--walk:44px;transform-origin:142px 0;animation-duration:7s">${villager(142, 90, { shirt: '#e8a33d', tool: 'tahta', hat: 'sac', hatColor: '#3b2a20', swing: '', s: 1.1 })}</g>
    ${villager(206, 88, { shirt: '#3f9a4a', tool: 'supurge', hat: 'kep', hatColor: '#c0392b', s: 1.1, delay: -0.5 })}`),

  // Demirci ocağı: körüklü ocakta ateş, örsün başında çekiç sallayan demirci, kıvılcımlar
  demirci: svg('demirci', `
    ${indoor('demirci', { wall: '#7a6a5c', floor: '#5d5048', bricks: true })}
    <g transform="translate(70 70)">
      <path d="M-24 0v-30h48V0z" fill="#8a7e74" stroke="${O}" stroke-width="1"/>
      <path d="M-16 -2v-14c0-8 32-8 32 0v14z" fill="#2a1d18"/>
      <g class="room-flicker"><path d="M-12 -2c0-8 4-14 6-18 1 4 3 6 4 4 2-4 3-8 6-10 2 6 8 12 8 24z" fill="#ff8a3d"/></g>
      <g class="room-flicker" style="animation-delay:-.25s"><path d="M-6 -2c0-5 3-9 5-11 1 3 3 4 4 2 1 3 3 6 3 9z" fill="#ffd13d"/></g>
      <path d="M-28 -30h56l-6-18h-44z" fill="#6b5d52" stroke="${O}" stroke-width="1"/>
    </g>
    <g transform="translate(146 84)">
      <path d="M-14 0h28l-4-6h-20z" fill="#3a3f52" stroke="${O}" stroke-width="1"/>
      <path d="M-18 -12h30c2 0 4 2 6 4h-36z" fill="#5d6577" stroke="${O}" stroke-width="1"/>
      <path d="M-6 -6v-6h12v6z" fill="#4a5068"/>
      <rect x="-6" y="-15" width="12" height="3" rx="1" fill="#ff8a3d"/>
    </g>
    ${spark(140, 64, 0)}${spark(152, 60, -0.3)}${spark(132, 62, -0.6)}
    ${villager(176, 90, { shirt: '#5d4a3e', tool: 'cekic', hat: 'yok', apron: '#7a5134', mustache: true, flip: true })}
    <g fill="#9aa3b5" stroke="${O}" stroke-width=".7"><path d="M208 70h22v-4h-22z"/><path d="M214 66v-10M224 66v-12" stroke="#5d6577" stroke-width="2"/></g>`),

  // Marangozhane: tezgâhta tahta kesen marangoz, talaş, yarım sandalye ve tahta yığını
  marangoz: svg('marangoz', `
    ${indoor('marangoz', { wall: '#f0dfc0', floor: '#c49a64', windowAt: [250] })}
    <g fill="#c89a5c" stroke="${O}" stroke-width=".8"><rect x="36" y="52" width="40" height="5" rx="1"/><rect x="38" y="57" width="40" height="5" rx="1"/><rect x="34" y="62" width="40" height="5" rx="1"/><rect x="36" y="67" width="40" height="5" rx="1"/></g>
    ${bench(96, 66, 70)}
    <path d="M110 62h46v4h-46z" fill="#e2b980" stroke="${O}" stroke-width=".8"/>
    <g fill="#f2d9a8"><circle cx="134" cy="84" r="1.6"/><circle cx="140" cy="86" r="1.2"/><circle cx="128" cy="87" r="1.4"/><circle cx="146" cy="88" r="1"/></g>
    ${villager(106, 88, { shirt: '#3a7bd5', tool: 'testere', hat: 'kasket', apron: '#c89a5c', swing: 'room-sway' })}
    <g transform="translate(200 88)">
      <path d="M0 0v-14h14v14M0 -14v-14M14 -14v-6" stroke="#8a5a36" stroke-width="2.4" fill="none"/>
      <path d="M-1 -15h16v-3h-16z" fill="#a5752a" stroke="${O}" stroke-width=".8"/>
    </g>`),

  // Un değirmeni: dönen su çarkı, çuval taşıyan değirmenci
  degirmen: svg('degirmen', `
    ${outdoor('degirmen', '#8bc565')}
    ${cloud(150, 14, 0.8, -10)}
    ${tree(334, 60, 1)}
    <g transform="translate(70 74)">
      <path d="M-20 0v-36h46V0z" fill="#e8dcc4" stroke="${O}" stroke-width="1"/>
      <path d="M-26 -36l26-18 32 18z" fill="#a5432f" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
      <rect x="-6" y="-18" width="12" height="18" fill="#7a3a2a" stroke="${O}" stroke-width=".8"/>
      <rect x="10" y="-30" width="10" height="8" fill="#7aa7d6" stroke="${O}" stroke-width=".8"/>
    </g>
    <path d="M80 80c40-4 120-4 280 0v16H80z" fill="#4f9ad8"/>
    <path d="M90 86h40M150 90h50M230 86h40" stroke="#bfe6fb" stroke-width="1.4" stroke-linecap="round"/>
    <g transform="translate(108 64)"><g class="scene-spin" style="animation-duration:5s">
      <circle r="18" fill="none" stroke="#7a5134" stroke-width="3"/><circle r="4" fill="#5d4a3e"/>
      <path d="M0 -18V18M-18 0H18M-12.7 -12.7L12.7 12.7M-12.7 12.7L12.7 -12.7" stroke="#8a5a36" stroke-width="2"/>
    </g></g>
    <path d="M0 74c40-2 60-2 80 0v6H0z" fill="#d9b779"/>
    <g class="room-walk" style="--walk:-40px;transform-origin:190px 0;animation-duration:8s">${villager(190, 76, { shirt: '#f2efe6', pants: '#7a6a5c', tool: 'cuval', hat: 'kep', hatColor: '#f2efe6', swing: '', flip: true })}</g>
    <g fill="#f2efe6" stroke="${O}" stroke-width=".8"><path d="M226 74c-2-8 2-12 8-12s10 4 8 12z"/><path d="M240 74c-2-7 2-10 7-10s8 3 7 10z"/></g>`),

  // Traktörler: tarlada giden kırmızı traktör, egzozdan duman, arkada çiftçi
  traktor: svg('traktor', `
    ${outdoor('traktor', '#93cf6e')}
    ${cloud(260, 16, 0.9, -22)}
    <path d="M0 70h360v26H0z" fill="#a8744a"/>
    <g stroke="#8a5a36" stroke-width="2" opacity=".7"><path d="M0 78h360M0 86h360M0 94h360"/></g>
    <g class="room-walk" style="--walk:56px;transform-origin:110px 0;animation-duration:11s">
      <g transform="translate(110 88)">
        <path d="M-28 -16h30v-12h18l6 12h4v10h-58z" fill="#d9412f" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
        <rect x="4" y="-26" width="12" height="9" fill="#bfe6fb" stroke="${O}" stroke-width=".8"/>
        <path d="M-20 -16v-14" stroke="#5d6577" stroke-width="3"/>
        ${tyre(-16, -8, 10, 1.6)}${tyre(22, -5, 6, 1.1)}
      </g>
      ${smoke(90, 52, 0)}${smoke(88, 46, -1.4)}
      <g transform="translate(-6 -2)">${villager(108, 66, { shirt: '#3a7bd5', hat: 'hasir', s: 0.8, tool: '' })}</g>
    </g>
    ${villager(230, 88, { shirt: '#3f9a4a', tool: 'capa', hat: 'hasir', delay: -0.4 })}`),

  // Kaymakam: hükümet konağının önünde, bayrak dalgalanır; elinde dosya
  kaymakam: svg('kaymakam', `
    ${outdoor('kaymakam', '#86c862')}
    <g transform="translate(250 74)">
      <path d="M-70 0V-44h140V0z" fill="#f4efe6" stroke="${O}" stroke-width="1"/>
      <path d="M-76 -44h152l-8-8H-68z" fill="#c9ced8" stroke="${O}" stroke-width="1"/>
      <g fill="#c9ced8" stroke="${O}" stroke-width=".8"><rect x="-56" y="-40" width="6" height="40"/><rect x="-36" y="-40" width="6" height="40"/><rect x="30" y="-40" width="6" height="40"/><rect x="50" y="-40" width="6" height="40"/></g>
      <path d="M-10 0v-22h20V0z" fill="#7a3a2a" stroke="${O}" stroke-width="1"/>
      <g fill="#7aa7d6" stroke="${O}" stroke-width=".8"><rect x="-24" y="-36" width="10" height="12"/><rect x="14" y="-36" width="10" height="12"/></g>
    </g>
    ${flagPole(190, 76, 40)}
    <path d="M0 76h360v20H0z" fill="#c9ced8"/>
    <path d="M0 76h360" stroke="#9aa3b5" stroke-width="2"/>
    ${tree(56, 70, 1.1)}
    ${villager(120, 92, { shirt: '#2c3550', pants: '#1b2440', tool: 'dosya', hat: 'sac', hatColor: '#3b2a20', tie: '#c0392b', mustache: true })}
    ${villager(148, 92, { shirt: '#5d6577', pants: '#2c3550', tool: '', hat: 'sac', hatColor: '#1d1712', s: 1, tie: '#2f6fbf', delay: -0.8 })}
`),
};
