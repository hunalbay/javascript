// DÜNYA sahnesi (SVG, 400×200): yörüngeden dünya — yıldızlar, gezegen kıvrımı, uydular, roket, zirve.
// data-requires="…" katmanları, oyuncu o birimden en az 1 seviyeye sahip olunca görünür.
// Ortadaki alt bölge (aşama adı etiketi) ve kenarlar (oklar) bilerek sade bırakılır.
// Animasyon sınıfları yalnızca transform özniteliği OLMAYAN gruplara verilir (bkz. koy.js).

const O = '#1b2440';

const stars = () => {
  const pts = [
    [22, 18], [58, 40], [92, 12], [130, 30], [168, 10], [214, 26], [252, 8], [286, 34], [318, 14], [352, 28], [384, 10],
    [40, 66], [110, 58], [196, 54], [270, 60], [340, 70], [12, 90], [376, 92],
  ];
  return pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.9 : 1.4}" fill="#ffffff" opacity="${i % 2 ? 0.7 : 1}"/>`).join('');
};

const diplomat = (x, y, color, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})"><g class="scene-bob">
    <rect x="-2.6" y="-9" width="5.2" height="8" rx="2" fill="${color}" stroke="${O}" stroke-width=".8"/>
    <rect x="-2.2" y="-1.4" width="1.8" height="4" fill="#1b2440"/><rect x=".4" y="-1.4" width="1.8" height="4" fill="#1b2440"/>
    <circle cx="0" cy="-12" r="2.8" fill="#d9a273" stroke="${O}" stroke-width=".8"/>
    <path d="M-2.8 -13.4c0-2.2 1.2-3.4 2.8-3.4s2.8 1.2 2.8 3.4z" fill="#1d1712"/>
  </g></g>`;

export const dunyaScene = `
<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="dunya-space" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d1330"/><stop offset=".7" stop-color="#22306a"/><stop offset="1" stop-color="#3d5aa8"/>
    </linearGradient>
    <radialGradient id="dunya-planet" cx=".5" cy=".1" r=".9">
      <stop offset="0" stop-color="#5fb2f0"/><stop offset=".6" stop-color="#2f78c8"/><stop offset="1" stop-color="#1d4f8f"/>
    </radialGradient>
  </defs>

  <!-- Uzay ve yıldızlar -->
  <rect width="400" height="200" fill="url(#dunya-space)"/>
  ${stars()}
  <circle cx="338" cy="36" r="13" fill="#e8e4d8"/>
  <circle cx="333" cy="32" r="3" fill="#cfc9b8"/><circle cx="343" cy="41" r="2.2" fill="#cfc9b8"/>

  <!-- Gezegen: atmosfer halesi, okyanus ve kıtalar -->
  <ellipse cx="200" cy="330" rx="330" ry="210" fill="#7fc4ff" opacity=".25"/>
  <ellipse cx="200" cy="334" rx="320" ry="200" fill="url(#dunya-planet)" stroke="#9fd6ff" stroke-width="1.4"/>
  <g fill="#5aa54c" stroke="#3f7d36" stroke-width=".8">
    <path d="M10 160c16-10 40-12 56-4s24 18 12 28-40 8-56 2-24-18-12-26z"/>
    <path d="M150 142c20-6 46-4 60 4s10 18-6 22-30-2-40 6-28 4-30-8 4-20 16-24z"/>
    <path d="M300 150c18-6 44-2 56 8s4 22-14 24-32-4-44-12-14-16 2-20z"/>
  </g>
  <g fill="#ffffff" opacity=".7">
    <ellipse cx="96" cy="150" rx="18" ry="3"/><ellipse cx="250" cy="160" rx="22" ry="3.4"/><ellipse cx="380" cy="146" rx="14" ry="2.6"/>
  </g>

  <!-- Diplomatlar: solda zirve kürsüsü ve bayraklar (Diplomatlar alınınca) -->
  <g data-requires="diplomat">
    <g transform="translate(30 132)">
      <path d="M0 22h56v6H0z" fill="#f4efe6" stroke="${O}" stroke-width=".8"/>
      <path d="M6 22V2M50 22V2" stroke="#c9ced8" stroke-width="1.2"/>
      <g class="scene-flag"><path d="M6 2h10v6H6z" fill="#e2302d" stroke="${O}" stroke-width=".5"/></g>
      <g class="scene-flag" style="animation-delay:-.6s"><path d="M50 2h10v6H50z" fill="#4cc38a" stroke="${O}" stroke-width=".5"/></g>
    </g>
    ${diplomat(44, 154, '#22336b')}${diplomat(58, 154, '#3a3a48', 0.95)}${diplomat(72, 154, '#22336b', 0.9)}
  </g>

  <!-- Uydu ağı: yörüngede süzülen uydular (Uydu Ağı alınınca) -->
  <g data-requires="uydu">
    <path d="M-10 96c120-40 300-40 420 0" fill="none" stroke="#9fd6ff" stroke-width=".8" stroke-dasharray="3 5" opacity=".6"/>
    <g class="scene-cloud" style="animation-duration:46s">
      <g transform="translate(70 66)">
        <rect x="-12" y="-3" width="8" height="6" fill="#2f6fbf" stroke="${O}" stroke-width=".6"/>
        <rect x="4" y="-3" width="8" height="6" fill="#2f6fbf" stroke="${O}" stroke-width=".6"/>
        <rect x="-4" y="-4" width="8" height="8" rx="1.4" fill="#e8b84a" stroke="${O}" stroke-width=".7"/>
        <circle cx="0" cy="-6" r="1" fill="#e2302d"/>
      </g>
    </g>
    <g class="scene-cloud" style="animation-duration:58s;animation-delay:-30s">
      <g transform="translate(250 58)">
        <rect x="-10" y="-2.4" width="6.6" height="4.8" fill="#2f6fbf" stroke="${O}" stroke-width=".5"/>
        <rect x="3.4" y="-2.4" width="6.6" height="4.8" fill="#2f6fbf" stroke="${O}" stroke-width=".5"/>
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" rx="1.2" fill="#c9ced8" stroke="${O}" stroke-width=".6"/>
      </g>
    </g>
  </g>

  <!-- Kargo uçakları: gezegenin üzerinden geçen dev uçak (Kargo Uçakları alınınca) -->
  <g data-requires="kargo">
    <g class="scene-cloud" style="animation-duration:36s;animation-delay:-12s">
      <g transform="translate(140 104) rotate(-4)">
        <path d="M0 0c0-2 2-3 4-3h24l7 3-7 3H4c-2 0-4-1-4-3z" fill="#eef1f5" stroke="${O}" stroke-width=".7"/>
        <path d="M14 -3l-4-9h4l8 9zM14 3l-4 9h4l8-9z" fill="#e8743b" stroke="${O}" stroke-width=".6"/>
        <path d="M2 -3l-2-5h3l4 5z" fill="#e8743b"/>
      </g>
    </g>
  </g>

  <!-- Uzay üssü: sağda rampa ve roket (Uzay Üssü alınınca) -->
  <g data-requires="uzay">
    <g transform="translate(318 84)">
      <path d="M22 66V10h4v56M22 22h-4M22 40h-4" stroke="#7a8293" stroke-width="1.4" fill="none"/>
      <g class="scene-bob">
        <path d="M10 2c5 4 7 10 7 18v26H3V20C3 12 5 6 10 2z" fill="#f4efe6" stroke="${O}" stroke-width="1"/>
        <path d="M3.4 14h13.2" stroke="#e2302d" stroke-width="2"/>
        <circle cx="10" cy="24" r="2.6" fill="#5bb8f0" stroke="${O}" stroke-width=".8"/>
        <path d="M3 38l-5 8v2l5-2zM17 38l5 8v2l-5-2z" fill="#e2302d" stroke="${O}" stroke-width=".8"/>
      </g>
      <g class="scene-smoke"><ellipse cx="10" cy="62" rx="10" ry="4" fill="#ffffff" opacity=".7"/></g>
    </g>
  </g>

  <!-- Yapay zekâ merkezi: sol arkada parlayan veri kulesi (Yapay Zekâ Merkezi alınınca) -->
  <g data-requires="yapayzeka">
    <g transform="translate(100 70)">
      <path d="M0 74V16l12-12 12 12v58z" fill="#2f3342" stroke="${O}" stroke-width="1"/>
      <g stroke="#c49bff" stroke-width="1.2" opacity=".9"><path d="M4 24h16M4 34h16M4 44h16M4 54h16M4 64h16"/></g>
      <circle cx="12" cy="14" r="5" fill="#c49bff" stroke="${O}" stroke-width=".8"/>
      <circle cx="12" cy="14" r="2" fill="#ffffff"/>
    </g>
  </g>

  <!-- Küresel patron: ortada altın küre kulesi (Küresel Patron alınınca) -->
  <g data-requires="patron">
    <g transform="translate(180 8)">
      <path d="M8 120V44h24v76z" fill="#e9e4d8" stroke="${O}" stroke-width="1"/>
      <g stroke="#ffd36b" stroke-width="1" opacity=".9"><path d="M11 56h18M11 68h18M11 80h18M11 92h18M11 104h18"/></g>
      <g class="scene-spin" style="transform-origin:20px 26px;animation-duration:20s">
        <circle cx="20" cy="26" r="16" fill="#ffc83d" stroke="${O}" stroke-width="1"/>
        <path d="M4 26h32M20 10v32M8 16q12 8 24 0M8 36q12-8 24 0" stroke="#c48a12" stroke-width="1" fill="none"/>
      </g>
    </g>
  </g>
</svg>`;
