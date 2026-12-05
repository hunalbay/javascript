// ÜLKE sahnesi (SVG, 400×200): başkent — gökdelenler, holding kulesi, hava limanı, baraj, tersane.
// data-requires="…" katmanları, oyuncu o birimden en az 1 seviyeye sahip olunca görünür.
// Ortadaki alt bölge (aşama adı etiketi) ve kenarlar (oklar) bilerek sade bırakılır.
// Animasyon sınıfları yalnızca transform özniteliği OLMAYAN gruplara verilir (bkz. koy.js).

const O = '#2a3350';

const cloud = (x, y, s, delay) => `
  <g class="scene-cloud" style="animation-delay:${delay}s">
    <g transform="translate(${x} ${y}) scale(${s})" fill="#ffffff" opacity=".85">
      <ellipse cx="0" cy="0" rx="18" ry="8"/><ellipse cx="12" cy="-5" rx="11" ry="9"/>
      <ellipse cx="-10" cy="-3" rx="9" ry="7"/><ellipse cx="24" cy="1" rx="10" ry="6"/>
    </g>
  </g>`;

const suit = (x, y, color, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})"><g class="scene-bob">
    <rect x="-2.6" y="-9" width="5.2" height="8" rx="2" fill="${color}" stroke="${O}" stroke-width=".8"/>
    <rect x="-2.2" y="-1.4" width="1.8" height="4" fill="#2c3550"/><rect x=".4" y="-1.4" width="1.8" height="4" fill="#2c3550"/>
    <circle cx="0" cy="-12" r="2.8" fill="#f3c48e" stroke="${O}" stroke-width=".8"/>
    <path d="M-2.8 -13.4c0-2.2 1.2-3.4 2.8-3.4s2.8 1.2 2.8 3.4z" fill="#3b2a20"/>
    <rect x="3" y="-6" width="4" height="3" rx=".6" fill="#7a5134" stroke="${O}" stroke-width=".5"/>
  </g></g>`;

// Gökdelen: pencere şeritli kule
const tower = (x, y, w, h, color, lit = '#ffd36b') => {
  const rows = [];
  for (let ry = 4; ry < h - 4; ry += 6) rows.push(`<path d="M2 ${ry}h${w - 4}" stroke="${(ry / 6) % 3 === 0 ? lit : '#bfe6fb'}" stroke-width="1.6" opacity=".85"/>`);
  return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="${color}" stroke="${O}" stroke-width=".8"/>${rows.join('')}</g>`;
};

export const ulkeScene = `
<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="ulke-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a7fc4"/><stop offset=".6" stop-color="#a9c8ea"/><stop offset="1" stop-color="#f3d6b0"/>
    </linearGradient>
    <linearGradient id="ulke-sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4f9ad8"/><stop offset="1" stop-color="#2a5fa8"/>
    </linearGradient>
  </defs>

  <!-- Gökyüzü ve dağlar -->
  <rect width="400" height="200" fill="url(#ulke-sky)"/>
  <circle cx="320" cy="30" r="11" fill="#fff0b0"/>
  ${cloud(80, 24, 0.8, -6)}${cloud(250, 16, 0.65, -24)}
  <path d="M0 110 30 74l30 22 40-40 36 34 30-18 40 26 50-30 40 24 40-16 64 26v58H0z" fill="#8ea8c8"/>
  <path d="M30 74l8 8 6-4M100 56l10 12 8-6" stroke="#ffffff" stroke-width="3" fill="none" stroke-linejoin="round"/>

  <!-- Uzak gökdelenler (her zaman) -->
  <g fill="#9fb3cf">
    <rect x="128" y="76" width="14" height="56"/><rect x="144" y="66" width="12" height="66"/><rect x="228" y="70" width="14" height="62"/>
    <rect x="244" y="80" width="12" height="52"/><rect x="160" y="84" width="10" height="48"/>
  </g>
  ${tower(146, 92, 18, 46, '#c9d6e6')}
  ${tower(232, 88, 16, 50, '#d8cfe6')}

  <!-- Deniz (sağ) ve kara -->
  <path d="M250 132c50-4 110-4 150 0v38H250z" fill="url(#ulke-sea)"/>
  <path d="M0 128c80-6 180-8 256 2v70H0z" fill="#a3b989"/>

  <!-- Baraj: solda dağların arasında (Baraj alınınca) -->
  <g data-requires="baraj">
    <g transform="translate(62 86)">
      <path d="M0 10c10-4 22-4 30 0v26H0z" fill="#4f9ad8" stroke="${O}" stroke-width=".8"/>
      <path d="M4 18h18M4 26h20" stroke="#bfe6fb" stroke-width="1" opacity=".8"/>
      <path d="M28 4h12l6 42H28z" fill="#c9ced8" stroke="${O}" stroke-width="1"/>
      <path d="M28 16h14M28 28h15M28 38h17" stroke="#a8afbd" stroke-width="1"/>
      <path d="M46 40c4 0 6 2 8 6h-8z" fill="#5bb8f0"/>
    </g>
  </g>

  <!-- Hava limanı: kontrol kulesi ve gökyüzünde uçak (Hava limanı alınınca) -->
  <g data-requires="havalimani">
    <g transform="translate(118 96)">
      <path d="M2 40V12h6v28z" fill="#d4d8e0" stroke="${O}" stroke-width=".8"/>
      <path d="M-2 12h14l-2-6H0z" fill="#5bb8f0" stroke="${O}" stroke-width=".8"/>
      <circle cx="5" cy="3" r="1.4" fill="#e2574c"/>
    </g>
    <g class="scene-cloud" style="animation-duration:40s">
      <g transform="translate(150 46) rotate(-8)">
        <path d="M0 0c0-1.4 1.4-2 2.8-2h17l5 2-5 2H2.8C1.4 2 0 1.4 0 0z" fill="#ffffff" stroke="${O}" stroke-width=".7"/>
        <path d="M10 -2l-3-7h3l6 7zM10 2l-3 7h3l6-7z" fill="#2f6fbf" stroke="${O}" stroke-width=".6"/>
        <path d="M2 -2l-2-4h2l3 4z" fill="#e2302d"/>
      </g>
    </g>
  </g>

  <!-- Holding kulesi: ortada, en yüksek bina (Holding Başkanı alınınca) -->
  <g data-requires="holding">
    <g transform="translate(184 14)">
      <path d="M0 120V24l16-20 16 20v96z" fill="#2c3550" stroke="${O}" stroke-width="1"/>
      <path d="M16 4v116" stroke="#3d4b74" stroke-width="1"/>
      <g stroke="#ffd36b" stroke-width="1" opacity=".8"><path d="M3 34h26M3 46h26M3 58h26M3 70h26M3 82h26M3 94h26M3 106h26"/></g>
      <circle cx="16" cy="22" r="6" fill="#ffc83d" stroke="${O}" stroke-width=".8"/>
      <text x="16" y="25" font-size="8" font-family="sans-serif" font-weight="900" text-anchor="middle" fill="#2c3550">H</text>
      <path d="M16 4v-12" stroke="${O}" stroke-width="1"/>
      <circle cx="16" cy="-9" r="1.6" fill="#e2302d"/>
    </g>
  </g>

  <!-- Teknopark: cam binalar ve çanak anten (Teknopark alınınca) -->
  <g data-requires="teknopark">
    <g transform="translate(222 104)">
      <path d="M0 34V8l14-6v32z" fill="#7aa7d6" stroke="${O}" stroke-width=".8"/>
      <path d="M2 12h10M2 18h10M2 24h10" stroke="#bfe6fb" stroke-width="1"/>
      <rect x="14" y="14" width="22" height="20" rx="2" fill="#5bb8f0" stroke="${O}" stroke-width=".8"/>
      <path d="M16 20h18M16 26h18" stroke="#bfe6fb" stroke-width="1"/>
      <path d="M28 14v-6" stroke="${O}" stroke-width=".8"/>
      <path d="M22 4a8 8 0 0 0 12 4" fill="#f2efe6" stroke="${O}" stroke-width=".8"/>
    </g>
  </g>

  <!-- Tersane: sağda vinç ve kızakta gemi (Tersane alınınca) -->
  <g data-requires="tersane">
    <g transform="translate(270 76)">
      <path d="M40 0h26v3H40zM60 3v54M64 3v54" stroke="${O}" stroke-width=".8" fill="#f2c14e"/>
      <path d="M46 3v12" stroke="${O}" stroke-width=".7"/>
      <path d="M0 48h50l-8 14H8z" fill="#2c3550" stroke="${O}" stroke-width="1"/>
      <path d="M2 51h46" stroke="#e2302d" stroke-width="2"/>
      <path d="M8 48V38h14v10z" fill="#f2efe6" stroke="${O}" stroke-width=".8"/>
      <path d="M10 42h10" stroke="#5bb8f0" stroke-width="2"/>
    </g>
  </g>

  <!-- Bulvar -->
  <path d="M0 156c120-6 280-6 400 0v44H0z" fill="#5d6577"/>
  <path d="M0 154c120-6 280-6 400 0" fill="none" stroke="#9aa3b5" stroke-width="3"/>
  <path d="M0 176c120-4 280-4 400 0" fill="none" stroke="#f4efe6" stroke-width="2" stroke-dasharray="12 10"/>

  <!-- Plaza çalışanları: kaldırımda (Plaza alınınca) -->
  <g data-requires="plaza">${suit(70, 168, '#5d6577')}${suit(86, 170, '#2c3550', 0.95)}${suit(102, 167, '#7d8597', 0.9)}</g>

  <!-- Bulvar ağaçları -->
  <g transform="translate(118 152)"><rect x="-1.4" y="-4" width="2.8" height="8" fill="#7a5134"/><circle cx="0" cy="-10" r="7" fill="#4f9a45" stroke="${O}" stroke-width=".8"/></g>
  <g transform="translate(290 154)"><rect x="-1.4" y="-4" width="2.8" height="8" fill="#7a5134"/><circle cx="0" cy="-10" r="7" fill="#5aa54c" stroke="${O}" stroke-width=".8"/></g>
</svg>`;
