// İL sahnesi (SVG, 400×200): sanayi şehri — apartmanlar, fabrikalar, santral, otoyol.
// data-requires="…" katmanları, oyuncu o birimden en az 1 seviyeye sahip olunca görünür.
// Ortadaki alt bölge (aşama adı etiketi) bilerek boş bırakılır.
// Animasyon sınıfları yalnızca transform özniteliği OLMAYAN gruplara verilir (bkz. koy.js).

const O = '#2a3350';

const cloud = (x, y, s, delay) => `
  <g class="scene-cloud" style="animation-delay:${delay}s">
    <g transform="translate(${x} ${y}) scale(${s})" fill="#ffffff" opacity=".85">
      <ellipse cx="0" cy="0" rx="18" ry="8"/><ellipse cx="12" cy="-5" rx="11" ry="9"/>
      <ellipse cx="-10" cy="-3" rx="9" ry="7"/><ellipse cx="24" cy="1" rx="10" ry="6"/>
    </g>
  </g>`;

const worker = (x, y, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})"><g class="scene-bob">
    <rect x="-2.6" y="-9" width="5.2" height="8" rx="2" fill="#2f6fbf" stroke="${O}" stroke-width=".8"/>
    <rect x="-2.2" y="-1.4" width="1.8" height="4" fill="#1f4f8f"/><rect x=".4" y="-1.4" width="1.8" height="4" fill="#1f4f8f"/>
    <circle cx="0" cy="-12" r="2.8" fill="#f3c48e" stroke="${O}" stroke-width=".8"/>
    <path d="M-3.4 -13c0-2.6 1.6-4 3.4-4s3.4 1.4 3.4 4z" fill="#ffc83d" stroke="${O}" stroke-width=".6"/>
  </g></g>`;

// Apartman bloğu: pencere ızgarası
function block(x, y, w, h, color) {
  const wins = [];
  for (let wy = 5; wy < h - 6; wy += 8) {
    for (let wx = 4; wx < w - 4; wx += 7) {
      const lit = (wx * 7 + wy * 3 + x) % 5 === 0;
      wins.push(`<rect x="${wx}" y="${wy}" width="4" height="4.6" fill="${lit ? '#ffd36b' : '#9fc3e0'}"/>`);
    }
  }
  return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="${color}" stroke="${O}" stroke-width=".8"/>${wins.join('')}</g>`;
}

export const ilScene = `
<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="il-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7aa7d6"/><stop offset=".65" stop-color="#c6d9ea"/><stop offset="1" stop-color="#ead9c0"/>
    </linearGradient>
    <radialGradient id="il-sun" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#ffcf70"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Gökyüzü -->
  <rect width="400" height="200" fill="url(#il-sky)"/>
  <circle cx="300" cy="34" r="30" fill="url(#il-sun)"/>
  <circle cx="300" cy="34" r="11" fill="#fff0b0"/>
  ${cloud(70, 30, 0.9, -4)}${cloud(190, 18, 0.7, -18)}${cloud(360, 50, 0.6, -30)}

  <!-- Uzak şehir silüeti -->
  <g fill="#a7b8cc">
    <rect x="0" y="92" width="22" height="40"/><rect x="24" y="80" width="16" height="52"/><rect x="44" y="96" width="26" height="36"/>
    <rect x="236" y="86" width="20" height="46"/><rect x="258" y="96" width="24" height="36"/><rect x="284" y="78" width="14" height="54"/>
    <rect x="120" y="90" width="18" height="42"/><rect x="140" y="98" width="20" height="34"/>
  </g>

  <!-- Apartmanlar (her zaman) -->
  ${block(118, 100, 30, 44, '#e6d3b8')}
  ${block(232, 98, 34, 46, '#d8c7e0')}
  ${block(150, 110, 22, 34, '#c9dbe6')}

  <!-- Valilik binası: ortada, kubbeli (Vali alınınca) -->
  <g data-requires="vali">
    <g transform="translate(172 78)">
      <rect x="0" y="14" width="56" height="44" fill="#f2efe6" stroke="${O}" stroke-width="1"/>
      <path d="M-4 15h64l-6-8H2z" fill="#9aa3b5" stroke="${O}" stroke-width="1"/>
      <path d="M16 7c0-10 6-16 12-16s12 6 12 16z" fill="#5e7fa8" stroke="${O}" stroke-width="1"/>
      <g fill="#e8e2d4" stroke="${O}" stroke-width=".7"><rect x="5" y="20" width="5" height="38"/><rect x="18" y="20" width="5" height="38"/><rect x="33" y="20" width="5" height="38"/><rect x="46" y="20" width="5" height="38"/></g>
      <path d="M28 -9v-14" stroke="${O}" stroke-width="1"/>
      <g class="scene-flag" style="transform-origin:28px -21px">
        <path d="M28 -23h14v9H28z" fill="#e2302d"/>
        <circle cx="33.4" cy="-18.5" r="2.6" fill="#fff"/><circle cx="34.3" cy="-18.5" r="2.1" fill="#e2302d"/>
        <path d="M37.4 -18.5l-1.6.6 1-1.4v1.6l-1-1.4z" fill="#fff"/>
      </g>
    </g>
  </g>

  <!-- Elektrik santrali: sol arkada soğutma kulesi ve direk (Santral alınınca) -->
  <g data-requires="santral">
    <g transform="translate(96 62)">
      <g class="scene-smoke"><circle cx="14" cy="-6" r="7" fill="#fff" opacity=".85"/><circle cx="22" cy="-16" r="9" fill="#fff" opacity=".6"/></g>
      <path d="M0 64c6-16 6-40 0-58h30c-6 18-6 42 0 58z" fill="#d4d8e0" stroke="${O}" stroke-width="1"/>
      <path d="M2.6 24h24.8M3.4 44h23.2" stroke="#a8afbd" stroke-width="1.2"/>
            <g stroke="${O}" stroke-width="1" fill="none"><path d="M44 64V30l-6 6h12l-6-6M38 36l12 12M50 36l-12 12"/></g>
    </g>
  </g>

  <!-- Tekstil fabrikası: solda testere dişi çatı (Tekstil alınınca) — oklara girmesin diye içeride -->
  <g data-requires="tekstil">
    <g transform="translate(52 104)">
      <rect x="62" y="-34" width="9" height="40" fill="#8a5a44" stroke="${O}" stroke-width=".8"/>
      <path d="M62 -28h9M62 -20h9" stroke="#f4efe6" stroke-width="2"/>
      <g class="scene-smoke"><circle cx="66" cy="-40" r="4" fill="#8a8f9c" opacity=".7"/><circle cx="70" cy="-48" r="5.4" fill="#8a8f9c" opacity=".5"/></g>
      <path d="M0 40V10l14-10v10l14-10v10l14-10v10l14-10v40z" fill="#c8553d" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
      <g fill="#ffd36b" stroke="${O}" stroke-width=".6"><rect x="5" y="18" width="8" height="7"/><rect x="19" y="18" width="8" height="7"/><rect x="33" y="18" width="8" height="7"/><rect x="47" y="18" width="6" height="7"/></g>
      <rect x="20" y="28" width="14" height="12" fill="#5d4a3e" stroke="${O}" stroke-width=".7"/>
    </g>
  </g>

  <!-- Konserve fabrikası: sağda, depolu (Konserve alınınca) -->
  <g data-requires="konserve">
    <g transform="translate(262 112)">
      <rect x="0" y="0" width="56" height="32" fill="#e8e2d4" stroke="${O}" stroke-width="1"/>
      <path d="M-3 1h62l-4-6H1z" fill="#3f9a4a" stroke="${O}" stroke-width="1"/>
      <rect x="6" y="6" width="44" height="8" fill="#d9412f" stroke="${O}" stroke-width=".7"/>
      <g fill="#fff"><circle cx="14" cy="10" r="2"/><circle cx="28" cy="10" r="2"/><circle cx="42" cy="10" r="2"/></g>
      <rect x="20" y="18" width="16" height="14" fill="#9aa3b5" stroke="${O}" stroke-width=".7"/>
      <path d="M20 22h16M20 26h16" stroke="#7d8597" stroke-width=".8"/>
      <ellipse cx="66" cy="12" rx="8" ry="3" fill="#c9ced8" stroke="${O}" stroke-width=".8"/>
      <path d="M58 12v20h16V12" fill="#c9ced8" stroke="${O}" stroke-width=".8"/>
    </g>
  </g>

  <!-- Otoyol -->
  <path d="M0 152c100-6 300-6 400 0v48H0z" fill="#5d6577"/>
  <path d="M0 150c100-6 300-6 400 0" fill="none" stroke="#9aa3b5" stroke-width="3"/>
  <path d="M0 172c120-4 280-4 400 0" fill="none" stroke="#f4efe6" stroke-width="2" stroke-dasharray="12 10"/>
  <path d="M0 198h400" stroke="#9aa3b5" stroke-width="3"/>

  <!-- İşçiler: kaldırımda vardiyaya gidenler (İşçi alınınca) -->
  <g data-requires="isci">${worker(56, 168)}${worker(72, 170, 0.9)}${worker(90, 167, 0.95)}</g>

  <!-- Kamyon: otoyolda (Kamyon alınınca) -->
  <g data-requires="kamyon" transform="translate(300 186)">
    <g class="scene-bob">
      <path d="M-30 -6v-20c0-1 .8-1.8 1.8-1.8H8V-6z" fill="#f2efe6" stroke="${O}" stroke-width=".8"/>
      <path d="M-26 -20h30M-26 -14h30" stroke="#c9ced8" stroke-width="1"/>
      <path d="M8 -6v-16h9l6 8v8z" fill="#2f6fbf" stroke="${O}" stroke-width=".8"/>
      <path d="M11 -19h5l4 5h-9z" fill="#bfe6fb"/>
      <g stroke="${O}" stroke-width=".8"><circle cx="-22" cy="-4" r="4" fill="#2f3342"/><circle cx="-12" cy="-4" r="4" fill="#2f3342"/><circle cx="16" cy="-4" r="4" fill="#2f3342"/></g>
    </g>
  </g>

  <!-- Sokak lambaları ve ağaçlar -->
  <g stroke="${O}" stroke-width="1.2" fill="none"><path d="M110 152v-26h6M290 152v-26h-6"/></g>
  <g fill="#ffd36b" stroke="${O}" stroke-width=".6"><rect x="114" y="124" width="6" height="4" rx="1"/><rect x="280" y="124" width="6" height="4" rx="1"/></g>
  <g transform="translate(104 148)"><rect x="-1.4" y="-4" width="2.8" height="8" fill="#7a5134"/><circle cx="0" cy="-10" r="7" fill="#4f9a45" stroke="${O}" stroke-width=".8"/></g>
  <g transform="translate(386 150)"><rect x="-1.4" y="-4" width="2.8" height="8" fill="#7a5134"/><circle cx="0" cy="-10" r="8" fill="#5aa54c" stroke="${O}" stroke-width=".8"/></g>
</svg>`;
