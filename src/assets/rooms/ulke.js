// ÜLKE atölye panelleri (SVG, 360×96). Yerleşim kuralları için bkz. koy.js:
// ad etiketi sol üstte (x < 175, y < 28), satın al düğmesi sağ altta; asıl konu x 50–215 arasında.
import { O, svg, outdoor, cloud, villager, indoor, gear, tyre, flagPole } from './common.js';

// Masa başı çalışan: masa + ekran + oturan kişi (üst gövde)
const desk = (x, y, shirt, hair = '#3b2a20', delay = 0) => `
  <g transform="translate(${x} ${y})">
    <rect x="-16" y="-30" width="22" height="15" rx="1.6" fill="#2f3342" stroke="${O}" stroke-width=".9"/>
    <rect x="-14" y="-28" width="18" height="11" fill="#5bb8f0"/>
    <g class="room-blink" style="animation-delay:${delay}s;animation-duration:1.6s"><path d="M-12 -25h10M-12 -22h6" stroke="#fff" stroke-width="1"/></g>
    <path d="M-5 -15v4" stroke="#5d6577" stroke-width="2"/>
    <g class="scene-bob" style="animation-delay:${delay}s">
      <path d="M8 -10c0-6 2-9 6-9s6 3 6 9z" fill="${shirt}" stroke="${O}" stroke-width=".9"/>
      <circle cx="14" cy="-23" r="4.2" fill="#f3c48e" stroke="${O}" stroke-width=".9"/>
      <path d="M10 -24c0-4 2-5.6 4-5.6s4.4 1.6 4 5.6c-1-1.4-2.4-2-4-2s-3 .6-4 2z" fill="${hair}"/>
    </g>
    <path d="M-22 -11h46v4h-46z" fill="#c9ced8" stroke="${O}" stroke-width=".8"/>
    <path d="M-18 -7v7M20 -7v7" stroke="#7d8597" stroke-width="2"/>
  </g>`;

const plane = (fill = '#ffffff', stripe = '#2f6fbf') => `
  <path d="M0 0c0-2 2-3 4-3h30l8 3-8 3H4c-2 0-4-1-4-3z" fill="${fill}" stroke="${O}" stroke-width=".9"/>
  <path d="M16 -3l-5-10h5l10 10zM16 3l-5 10h5l10-10z" fill="${stripe}" stroke="${O}" stroke-width=".8"/>
  <path d="M3 -3l-3-6h3l5 6z" fill="#e2302d" stroke="${O}" stroke-width=".7"/>
  <g fill="#5bb8f0"><circle cx="22" cy="-.6" r=".9"/><circle cx="26" cy="-.6" r=".9"/><circle cx="30" cy="-.6" r=".9"/></g>`;

export const ulkeRooms = {
  // Plaza çalışanları: açık ofiste ekran başındakiler, toplantıya giden çalışan
  plaza: svg('plaza', `
    ${indoor('plaza', { wall: '#e8edf3', floor: '#9aa3b5', windowAt: [210, 254, 298] })}
    ${desk(70, 88, '#5d6577')}${desk(126, 88, '#c0392b', '#1d1712', -0.5)}
    <g class="room-walk" style="--walk:-50px;transform-origin:196px 0;animation-duration:9s">${villager(196, 92, { shirt: '#2c3550', pants: '#1b2440', tool: 'tablet', hat: 'sac', hatColor: '#3b2a20', tie: '#2f6fbf', swing: '', flip: true })}</g>
    <g transform="translate(232 70)"><path d="M-6 0c-4-10 0-18 6-20 6 2 10 10 6 20z" fill="#4f9a45" stroke="${O}" stroke-width=".8"/><rect x="-5" y="0" width="10" height="8" fill="#c89a5c"/></g>`),

  // Hava limanı: pistten kalkan uçak, kontrol kulesi, bavul taşıyan araç
  havalimani: svg('havalimani', `
    ${outdoor('havalimani', '#9fcf72', '#b8d99a')}
    ${cloud(260, 12, 0.8, -18)}
    <path d="M0 72h360v24H0z" fill="#5d6577"/>
    <path d="M0 84h360" stroke="#f4efe6" stroke-width="2" stroke-dasharray="16 10"/>
    <g transform="translate(54 72)">
      <path d="M-6 0V-34h12V0z" fill="#d4d8e0" stroke="${O}" stroke-width="1"/>
      <path d="M-12 -34h24l-3-10h-18z" fill="#5bb8f0" stroke="${O}" stroke-width="1"/>
      <g class="room-blink"><circle cx="0" cy="-48" r="2" fill="#e2574c"/></g>
    </g>
    <g class="room-slide" style="--slide:170px;animation-duration:7s">
      <g transform="translate(80 70) rotate(-8)">${plane()}</g>
    </g>
    <g class="room-walk" style="--walk:50px;transform-origin:140px 0;animation-duration:8s">
      <g transform="translate(140 90)">
        <rect x="-10" y="-10" width="14" height="8" rx="1.6" fill="#ffc83d" stroke="${O}" stroke-width=".8"/>
        <g fill="#e2574c" stroke="${O}" stroke-width=".6"><rect x="6" y="-9" width="8" height="6"/><rect x="16" y="-9" width="8" height="6" fill="#2f6fbf"/></g>
        ${tyre(-6, -1, 2.4, 0.6)}${tyre(2, -1, 2.4, 0.6)}${tyre(14, -1, 2, 0.6)}
      </g>
    </g>`),

  // Barajlar: su tutan beton duvar, dönen türbin, akan su
  baraj: svg('baraj', `
    ${outdoor('baraj', '#86c862', '#8ea8c8')}
    <path d="M0 40c30-10 50-10 70-2v58H0z" fill="#4f9ad8"/>
    <path d="M8 52h40M6 62h50M10 72h44" stroke="#bfe6fb" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M66 30h26l12 66H66z" fill="#c9ced8" stroke="${O}" stroke-width="1.2"/>
    <path d="M66 46h30M66 62h33M66 78h36" stroke="#a8afbd" stroke-width="1.2"/>
    <g class="room-flicker" style="animation-duration:.6s"><path d="M104 70c8 0 14 6 18 26h-18z" fill="#5bb8f0"/></g>
    <path d="M104 96h256" stroke="#4f9ad8" stroke-width="14"/>
    <g transform="translate(150 70)">
      <rect x="-18" y="-20" width="36" height="22" fill="#e9e4d8" stroke="${O}" stroke-width="1"/>
      <rect x="-12" y="-14" width="10" height="8" fill="#ffd36b" stroke="${O}" stroke-width=".6"/>
    </g>
    ${gear(162, 58, 6, '#ffc83d', 1.8)}
    <g stroke="#5d6577" stroke-width="1.6" fill="none"><path d="M206 74V36M196 42h20M198 50h16"/></g>
    <path d="M168 50c14-6 24-10 38-8" stroke="#2f3342" stroke-width=".8" fill="none"/>
    ${villager(186, 92, { shirt: '#f2994a', pants: '#2c3550', tool: 'tablet', hat: 'baret', hatColor: '#ffffff', flip: true })}`),

  // Tersane: kızakta gemi gövdesi, vinçten sarkan levha, kaynakçı
  tersane: svg('tersane', `
    ${outdoor('tersane', '#c9ced8', '#a9c8ea')}
    <path d="M0 70h360v26H0z" fill="#4f9ad8"/>
    <path d="M0 70l200 6v20H0z" fill="#9aa3b5"/>
    <g transform="translate(110 76)">
      <path d="M-64 -24h120l-12 20H-52z" fill="#2c3550" stroke="${O}" stroke-width="1.2"/>
      <path d="M-62 -20h116" stroke="#e2302d" stroke-width="3"/>
      <path d="M-40 -24v-12h30v12z" fill="#f2efe6" stroke="${O}" stroke-width="1"/>
      <path d="M-36 -30h22" stroke="#5bb8f0" stroke-width="2.4"/>
    </g>
    <g transform="translate(186 70)">
      <path d="M0 0V-54M8 0V-54" stroke="#ffc83d" stroke-width="2.6"/>
      <path d="M-40 -54h52v4h-52z" fill="#ffc83d" stroke="${O}" stroke-width="1"/>
      <g class="scene-bob" style="animation-duration:3.4s">
        <path d="M-30 -50v14" stroke="${O}" stroke-width="1"/>
        <rect x="-40" y="-36" width="20" height="6" fill="#7d8597" stroke="${O}" stroke-width=".8"/>
      </g>
    </g>
    <g transform="translate(140 52)"><g class="room-blink" style="animation-duration:.4s"><circle r="3" fill="#ffd13d"/></g></g>
    ${villager(150, 72, { shirt: '#f2994a', pants: '#2c3550', tool: 'anahtar', hat: 'baret', hatColor: '#e2574c', s: 0.9, flip: true })}`),

  // Teknopark: sunucu dolapları, çip üreten robot kol, yazılımcılar
  teknopark: svg('teknopark', `
    ${indoor('teknopark', { wall: '#1f2a44', floor: '#2f3a58' })}
    <g transform="translate(60 70)">
      ${[0, 1, 2]
        .map(
          (i) => `<g transform="translate(${i * 22} 0)"><rect x="-10" y="-46" width="20" height="46" rx="1.4" fill="#2f3342" stroke="${O}" stroke-width=".9"/>
          <g fill="#4a5068"><rect x="-7" y="-42" width="14" height="5"/><rect x="-7" y="-34" width="14" height="5"/><rect x="-7" y="-26" width="14" height="5"/><rect x="-7" y="-18" width="14" height="5"/></g>
          <g class="room-blink" style="animation-delay:${-i * 0.4}s"><circle cx="4" cy="-39.6" r="1" fill="#4cc38a"/><circle cx="4" cy="-23.6" r="1" fill="#5bb8f0"/></g></g>`,
        )
        .join('')}
    </g>
    <path d="M0 70h360" stroke="#5bb8f0" stroke-width="1" opacity=".5"/>
    ${desk(150, 88, '#4cc38a', '#1d1712')}${desk(200, 88, '#a855f7', '#6b4a2e', -0.7)}
    <g transform="translate(120 40)"><g class="scene-spin" style="animation-duration:6s"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="#4cc38a" stroke="${O}" stroke-width=".8"/><path d="M-10 -3h3M-10 3h3M7 -3h3M7 3h3M-3 -10v3M3 -10v3M-3 7v3M3 7v3" stroke="#c9ced8" stroke-width="1.2"/></g></g>`),

  // Holding başkanı: makam odası, büyük masa, şehir manzarası, hisse grafiği
  holding: svg('holding', `
    ${indoor('holding', { wall: '#3d4b74', floor: '#6b4a2e' })}
    <rect x="180" y="10" width="150" height="50" fill="#a9c8ea" stroke="${O}" stroke-width="1.2"/>
    <g fill="#7d8fb3"><rect x="190" y="30" width="14" height="30"/><rect x="208" y="20" width="12" height="40"/><rect x="226" y="34" width="16" height="26"/><rect x="246" y="24" width="12" height="36"/><rect x="262" y="38" width="20" height="22"/><rect x="288" y="28" width="12" height="32"/></g>
    <path d="M180 35h150M255 10v50" stroke="${O}" stroke-width="1"/>
    <g transform="translate(72 66)">
      <rect x="-26" y="-36" width="52" height="30" rx="2" fill="#141a2e" stroke="#ffc83d" stroke-width="1.2"/>
      <path d="M-20 -14l10-6 8 4 10-10 10 4" fill="none" stroke="#4cc38a" stroke-width="2"/>
      <g class="room-glint" style="transform-box:fill-box;transform-origin:center"><path d="M18 -26l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z" fill="#ffd13d"/></g>
    </g>
    <path d="M110 74h100v6H110z" fill="#7a3a2a" stroke="${O}" stroke-width="1"/>
    <path d="M116 80v12M204 80v12" stroke="#5a2a1e" stroke-width="4"/>
    <g fill="#ffc83d" stroke="${O}" stroke-width=".6"><circle cx="190" cy="72" r="2.6"/><circle cx="195" cy="71" r="2.6"/><circle cx="192" cy="68" r="2.6"/></g>
    ${villager(150, 76, { shirt: '#141a2e', pants: '#141a2e', tool: 'dosya', hat: 'sac', hatColor: '#c9ced8', tie: '#c0392b', mustache: true })}
    ${flagPole(222, 92, 30, '#e2302d')}`),
};
