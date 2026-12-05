// DÜNYA atölye panelleri (SVG, 360×96). Yerleşim kuralları için bkz. koy.js:
// ad etiketi sol üstte (x < 175, y < 28), satın al düğmesi sağ altta; asıl konu x 50–215 arasında.
import { O, svg, outdoor, cloud, villager, indoor, smoke, gear, tyre } from './common.js';

const SKIN_DARK = '#d9a273';

// Uzay arka planı: koyu gök, yıldızlar
const space = (id) => {
  const stars = [[20, 30], [60, 12], [100, 40], [140, 20], [190, 34], [230, 10], [270, 30], [310, 16], [340, 40], [80, 60], [250, 56]];
  return `<defs><linearGradient id="room-space-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1330"/><stop offset="1" stop-color="#2a3a7a"/></linearGradient></defs>
  <rect width="360" height="96" fill="url(#room-space-${id})"/>
  ${stars.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.8 : 1.3}" fill="#fff" opacity=".85"/>`).join('')}`;
};

// Dünya kıvrımı (alt kenarda)
const planetEdge = `
  <ellipse cx="180" cy="190" rx="260" ry="120" fill="#2f78c8" stroke="#9fd6ff" stroke-width="1.4"/>
  <path d="M40 84c20-8 50-8 64 0s-10 12-34 10-40-4-30-10zM200 76c24-6 60-4 70 4s-20 10-40 8-44-6-30-12z" fill="#5aa54c"/>`;

export const dunyaRooms = {
  // Diplomatlar: bayraklı uzun masada anlaşma imzalanır, el sıkışma
  diplomat: svg('diplomat', `
    ${indoor('diplomat', { wall: '#efe7d6', floor: '#7a3a2a', windowAt: [240, 290] })}
    <g transform="translate(60 70)">
      <path d="M0 0v-28" stroke="#c9a24a" stroke-width="1.4"/><g class="scene-flag"><path d="M0 -28h14v9H0z" fill="#e2302d" stroke="${O}" stroke-width=".5"/></g>
      <path d="M8 0v-25" stroke="#c9a24a" stroke-width="1.4"/><g class="scene-flag" style="animation-delay:-.5s"><path d="M8 -25h14v9H8z" fill="#2f6fbf" stroke="${O}" stroke-width=".5"/></g>
      <path d="M16 0v-22" stroke="#c9a24a" stroke-width="1.4"/><g class="scene-flag" style="animation-delay:-1s"><path d="M16 -22h14v9H16z" fill="#4cc38a" stroke="${O}" stroke-width=".5"/></g>
    </g>
    <path d="M96 72h120v6H96z" fill="#5a2a1e" stroke="${O}" stroke-width="1"/>
    <path d="M100 72h112" stroke="#2f6b3a" stroke-width="2"/>
    <rect x="148" y="68" width="16" height="4" fill="#f4efe6" stroke="${O}" stroke-width=".5"/>
    ${villager(122, 92, { shirt: '#22336b', pants: '#1b2440', tool: 'dosya', hat: 'sac', hatColor: '#1d1712', tie: '#c0392b', skin: SKIN_DARK })}
    ${villager(190, 92, { shirt: '#3a3a48', pants: '#1b2440', tool: 'sopa', hat: 'sac', hatColor: '#9aa3b5', tie: '#2f6fbf', flip: true, delay: -0.5 })}
    <g transform="translate(156 60)"><g class="room-glint" style="transform-box:fill-box;transform-origin:center"><path d="M0 -4l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#ffd13d"/></g></g>`),

  // Uydu ağı: yörüngede dönen uydular, sinyal dalgaları, gezegen kıvrımı
  uydu: svg('uydu', `
    ${space('uydu')}
    ${planetEdge}
    <g class="room-slide" style="--slide:150px;animation-duration:10s">
      <g transform="translate(50 52)">
        <rect x="-16" y="-4" width="11" height="8" fill="#2f6fbf" stroke="${O}" stroke-width=".7"/>
        <rect x="5" y="-4" width="11" height="8" fill="#2f6fbf" stroke="${O}" stroke-width=".7"/>
        <rect x="-5" y="-6" width="10" height="12" rx="1.6" fill="#e8b84a" stroke="${O}" stroke-width=".9"/>
        <path d="M0 6v4" stroke="${O}" stroke-width=".8"/>
      </g>
    </g>
    <g transform="translate(140 40)"><g class="scene-spin" style="animation-duration:14s">
      <rect x="-14" y="-3" width="9" height="6" fill="#2f6fbf" stroke="${O}" stroke-width=".6"/><rect x="5" y="-3" width="9" height="6" fill="#2f6fbf" stroke="${O}" stroke-width=".6"/>
      <circle r="5" fill="#c9ced8" stroke="${O}" stroke-width=".8"/>
    </g></g>
    <g transform="translate(196 72)"><g class="room-blink">
      <path d="M-8 -8a12 12 0 0 1 16 0M-12 -13a18 18 0 0 1 24 0" fill="none" stroke="#ffd13d" stroke-width="1.6" stroke-linecap="round"/>
    </g><path d="M-4 4l4 -8 4 8z" fill="#c9ced8" stroke="${O}" stroke-width=".8"/></g>`),

  // Kargo uçakları: bulutların üstünde dev kargo uçağı, kanadı açık konteynerler
  kargo: svg('kargo', `
    ${outdoor('kargo', '#9fcf72', '#b8d99a')}
    ${cloud(40, 40, 1, -5)}${cloud(220, 50, 1.2, -20)}${cloud(300, 20, 0.8, -32)}
    <path d="M0 76h360v20H0z" fill="#5d6577"/>
    <path d="M0 86h360" stroke="#f4efe6" stroke-width="2" stroke-dasharray="16 10"/>
    <g class="room-walk" style="--walk:40px;transform-origin:130px 0;animation-duration:10s">
      <g transform="translate(70 64)">
        <path d="M0 0c0-5 4-8 10-8h80l18 8-18 8H10C4 8 0 5 0 0z" fill="#eef1f5" stroke="${O}" stroke-width="1.2"/>
        <path d="M42 -8l-12-22h10l24 22zM42 8l-12 22h10l24-22z" fill="#e8743b" stroke="${O}" stroke-width="1"/>
        <path d="M6 -8l-6-12h7l10 12z" fill="#e8743b" stroke="${O}" stroke-width="1"/>
        <path d="M90 -8l18 8h-18z" fill="#5bb8f0" stroke="${O}" stroke-width=".8"/>
        <g fill="#5bb8f0"><circle cx="30" cy="-1" r="1.4"/><circle cx="38" cy="-1" r="1.4"/><circle cx="62" cy="-1" r="1.4"/><circle cx="70" cy="-1" r="1.4"/><circle cx="78" cy="-1" r="1.4"/></g>
      </g>
    </g>
    <g transform="translate(220 92)">
      <rect x="-14" y="-10" width="28" height="10" fill="#2f6fbf" stroke="${O}" stroke-width=".8"/>
      <rect x="-14" y="-20" width="28" height="10" fill="#e2574c" stroke="${O}" stroke-width=".8"/>
    </g>`),

  // Uzay üssü: rampada roket, geri sayım ışıkları, kontrol kulesi, alev
  uzay: svg('uzay', `
    ${space('uzay')}
    <path d="M0 74h360v22H0z" fill="#5d6577"/>
    <path d="M0 74h360" stroke="#9aa3b5" stroke-width="2"/>
    <g transform="translate(110 74) scale(.72)">
      <path d="M22 0V-62h4V0M22 -48h-6M22 -32h-6M22 -16h-6" stroke="#7a8293" stroke-width="2" fill="none"/>
      <g class="scene-bob" style="animation-duration:1.2s">
        <path d="M0 -60c7 6 10 16 10 28v26H-10V-32c0-12 3-22 10-28z" fill="#f4efe6" stroke="${O}" stroke-width="1.2"/>
        <path d="M-9.4 -40h18.8" stroke="#e2302d" stroke-width="3"/>
        <circle cy="-28" r="3.6" fill="#5bb8f0" stroke="${O}" stroke-width=".9"/>
        <path d="M-10 -14l-7 10v3l7-3zM10 -14l7 10v3l-7-3z" fill="#e2302d" stroke="${O}" stroke-width=".9"/>
        <g class="room-flicker" style="animation-duration:.25s"><path d="M-6 -6c0 6 3 10 6 12 3-2 6-6 6-12z" fill="#ffb02e"/></g>
      </g>
    </g>
    ${smoke(98, 76, 0, '#e6e9ef')}${smoke(122, 76, -1, '#e6e9ef')}
    <g transform="translate(176 74)">
      <rect x="-14" y="-30" width="28" height="30" fill="#c9ced8" stroke="${O}" stroke-width="1"/>
      <rect x="-10" y="-26" width="20" height="8" fill="#5bb8f0" stroke="${O}" stroke-width=".7"/>
      <g class="room-blink"><circle cx="-6" cy="-10" r="2" fill="#4cc38a"/></g><g class="room-blink" style="animation-delay:-.6s"><circle cx="0" cy="-10" r="2" fill="#ffd13d"/></g><g class="room-blink" style="animation-delay:-1.2s"><circle cx="6" cy="-10" r="2" fill="#e2574c"/></g>
    </g>
    ${villager(60, 92, { shirt: '#f2994a', pants: '#f2994a', tool: 'tablet', hat: 'baret', hatColor: '#ffffff' })}`),

  // Yapay zekâ merkezi: parlayan beyin hologramı, sunucular, veri akışı
  yapayzeka: svg('yapayzeka', `
    ${indoor('yapayzeka', { wall: '#141a33', floor: '#232c4d' })}
    <path d="M0 70h360" stroke="#c49bff" stroke-width="1" opacity=".6"/>
    <g transform="translate(140 58) scale(.8)">
      <ellipse cx="0" cy="22" rx="26" ry="5" fill="#c49bff" opacity=".35"/>
      <g class="scene-bob" style="animation-duration:3s">
        <path d="M0 -24c-7 0-12 3-14 8-6 0-10 5-10 10s3 8 7 10c0 5 5 9 10 9 2 2 4 3 7 3s5-1 7-3c5 0 10-4 10-9 4-2 7-5 7-10s-4-10-10-10c-2-5-7-8-14-8z" fill="#c49bff" fill-opacity=".75" stroke="#e7d6ff" stroke-width="1.2"/>
        <path d="M0 -20v34M0 -12h-8v5h-6M0 0h-9M0 -6h9v-5M0 6h8v5h6" stroke="#5a3d9a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      </g>
    </g>
    ${[52, 74, 196, 218]
      .map(
        (x, i) => `<g transform="translate(${x} 70)"><rect x="-9" y="-40" width="18" height="40" rx="1.4" fill="#2f3342" stroke="${O}" stroke-width=".9"/>
        <g class="room-blink" style="animation-delay:${-i * 0.3}s"><path d="M-5 -34h10M-5 -26h10M-5 -18h10M-5 -10h10" stroke="#c49bff" stroke-width="1.6"/></g></g>`,
      )
      .join('')}
    <g class="room-slide" style="--slide:90px;animation-duration:2.4s"><g transform="translate(84 46)"><circle r="2" fill="#5bb8f0"/></g></g>
    <g class="room-slide" style="--slide:90px;animation-duration:2.4s;animation-delay:-1.2s"><g transform="translate(84 58)"><circle r="2" fill="#4cc38a"/></g></g>
    ${villager(100, 92, { shirt: '#ffffff', pants: '#2c3550', tool: 'tablet', hat: 'uzun', hatColor: '#1d1712', skin: SKIN_DARK, s: 1.05 })}`),

  // Küresel patron: dünya kulesinin tepesinde, dönen altın küre, uçan helikopter
  patron: svg('patron', `
    ${space('patron')}
    ${planetEdge}
    <g transform="translate(140 92) scale(.78)">
      <path d="M-14 0V-44h28V0z" fill="#e9e4d8" stroke="${O}" stroke-width="1"/>
      <g stroke="#ffd36b" stroke-width="1"><path d="M-10 -36h20M-10 -28h20M-10 -20h20M-10 -12h20"/></g>
      <g transform="translate(0 -58)"><g class="scene-spin" style="animation-duration:12s">
        <circle r="13" fill="#ffc83d" stroke="${O}" stroke-width="1"/>
        <path d="M-13 0h26M0 -13v26M-10 -7q10 6 20 0M-10 7q10-6 20 0" stroke="#c48a12" stroke-width="1" fill="none"/>
      </g></g>
    </g>
    ${villager(186, 80, { shirt: '#e9e4d8', pants: '#e9e4d8', tool: 'sopa', hat: 'sac', hatColor: '#d7d9de', tie: '#c0392b', skin: SKIN_DARK, flip: true })}
    <g class="room-walk" style="--walk:60px;transform-origin:70px 0;animation-duration:12s">
      <g transform="translate(70 46)">
        <path d="M-10 0c0-6 4-9 10-9h6l6 9-6 5H-4c-4 0-6-2-6-5z" fill="#2c3550" stroke="${O}" stroke-width=".9"/>
        <path d="M0 -6h6l3 5H0z" fill="#5bb8f0"/>
        <path d="M-10 -2h-12l-2-4" stroke="${O}" stroke-width="1.4" fill="none"/>
        <path d="M0 -9v-3" stroke="${O}" stroke-width="1.2"/>
        <g class="room-blink" style="animation-duration:.2s"><path d="M-16 -12h32" stroke="#c9ced8" stroke-width="1.6"/></g>
      </g>
    </g>`),
};
