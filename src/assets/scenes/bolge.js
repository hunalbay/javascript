// BÖLGE sahnesi (SVG, 400×200): büyük sanayi — çelik fabrikası, otomobil fabrikası, liman, demiryolu.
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

// Rüzgâr türbini (dönen kanatlar)
const turbine = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-1.2 0h2.4l-.6-30h-1.2z" fill="#f2efe6" stroke="${O}" stroke-width=".6"/>
    <g class="scene-spin" style="transform-origin:0px -30px">
      <g fill="#ffffff" stroke="${O}" stroke-width=".6">
        <path d="M0 -30 1.4 -48h-2.8z"/><path d="M0 -30 16 -21l-1.4 2.4z"/><path d="M0 -30 -16 -21l1.4 2.4z"/>
      </g>
      <circle cx="0" cy="-30" r="1.6" fill="${O}"/>
    </g>
  </g>`;

const engineer = (x, y, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})"><g class="scene-bob">
    <rect x="-2.6" y="-9" width="5.2" height="8" rx="2" fill="#f2efe6" stroke="${O}" stroke-width=".8"/>
    <rect x="-2.2" y="-1.4" width="1.8" height="4" fill="#2c3550"/><rect x=".4" y="-1.4" width="1.8" height="4" fill="#2c3550"/>
    <circle cx="0" cy="-12" r="2.8" fill="#f3c48e" stroke="${O}" stroke-width=".8"/>
    <path d="M-3.4 -13c0-2.6 1.6-4 3.4-4s3.4 1.4 3.4 4z" fill="#ffffff" stroke="${O}" stroke-width=".6"/>
  </g></g>`;

export const bolgeScene = `
<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="bolge-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5f8fcf"/><stop offset=".65" stop-color="#b9d0ea"/><stop offset="1" stop-color="#f1d9b8"/>
    </linearGradient>
    <linearGradient id="bolge-sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4f9ad8"/><stop offset="1" stop-color="#2f6fbf"/>
    </linearGradient>
    <radialGradient id="bolge-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffcf5a"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Gökyüzü ve uzak dağlar -->
  <rect width="400" height="200" fill="url(#bolge-sky)"/>
  <circle cx="90" cy="36" r="12" fill="#fff0b0"/>
  ${cloud(160, 26, 0.8, -8)}${cloud(300, 18, 0.7, -22)}${cloud(40, 54, 0.55, -34)}
  <path d="M0 116 40 86l36 20 50-34 46 30 40-22 50 28 44-16 50 20 44-12v60H0z" fill="#9db6d2"/>

  <!-- Uzak tepelerde rüzgâr türbinleri (her zaman) -->
  ${turbine(70, 108, 0.8)}${turbine(96, 104, 0.65)}${turbine(330, 106, 0.7)}

  <!-- Deniz (sağ) ve kara -->
  <path d="M230 128c40-4 120-4 170 0v40H230z" fill="url(#bolge-sea)"/>
  <path d="M0 124c60-6 160-8 236 2v74H0z" fill="#a9b97a"/>
  <g stroke="#ffffff" stroke-width="1" opacity=".5"><path d="M250 140h20M300 136h24M350 144h18M280 152h16"/></g>

  <!-- Kalkınma ajansı: ortada cam kule (Ajans alınınca) -->
  <g data-requires="ajans">
    <g transform="translate(184 36)">
      <path d="M0 96V12l16-8 16 8v84z" fill="#7aa7d6" stroke="${O}" stroke-width="1"/>
      <path d="M16 4v92" stroke="#5a8bc4" stroke-width="1"/>
      <g stroke="#bfe6fb" stroke-width=".8" opacity=".9"><path d="M2 22h28M2 34h28M2 46h28M2 58h28M2 70h28M2 82h28"/></g>
      <path d="M4 14l10 -6v80H4z" fill="#ffffff" opacity=".18"/>
      <path d="M16 4v-14" stroke="${O}" stroke-width="1"/>
      <circle cx="16" cy="-11" r="1.8" fill="#e2302d"/>
    </g>
  </g>

  <!-- Çelik fabrikası: solda yüksek fırın (Çelik alınınca) -->
  <g data-requires="celik">
    <g transform="translate(74 82)">
      <g class="scene-smoke"><circle cx="16" cy="-6" r="5" fill="#8a8f9c" opacity=".7"/><circle cx="20" cy="-15" r="7" fill="#8a8f9c" opacity=".5"/></g>
      <path d="M10 0h12l3 20H7z" fill="#5d6577" stroke="${O}" stroke-width="1"/>
      <rect x="4" y="20" width="24" height="44" fill="#4a5068" stroke="${O}" stroke-width="1"/>
      <path d="M4 32h24M4 46h24" stroke="#5d6577" stroke-width="1"/>
      <circle cx="16" cy="54" r="10" fill="url(#bolge-glow)"/>
      <rect x="11" y="50" width="10" height="9" fill="#ff8a3d" stroke="${O}" stroke-width=".7"/>
      <path d="M28 30h20v34H28z" fill="#7d8597" stroke="${O}" stroke-width="1"/>
      <path d="M28 30l10-8 10 8" fill="#5d6577" stroke="${O}" stroke-width="1"/>
      <g fill="#ffd36b" stroke="${O}" stroke-width=".5"><rect x="32" y="38" width="5" height="4"/><rect x="40" y="38" width="5" height="4"/></g>
    </g>
  </g>

  <!-- Otomobil fabrikası ve otopark (Otomobil alınınca) -->
  <g data-requires="otomobil">
    <g transform="translate(124 108)">
      <rect x="0" y="0" width="58" height="26" fill="#e8ecf2" stroke="${O}" stroke-width="1"/>
      <path d="M-3 1h64l-4-7H1z" fill="#2f6fbf" stroke="${O}" stroke-width="1"/>
      <rect x="6" y="6" width="46" height="7" fill="#bfe6fb" stroke="${O}" stroke-width=".6"/>
      <rect x="22" y="15" width="14" height="11" fill="#9aa3b5" stroke="${O}" stroke-width=".6"/>
      <path d="M22 18h14M22 21h14" stroke="#7d8597" stroke-width=".6"/>
    </g>
  </g>

  <!-- Konteyner limanı: vinç, konteynerler ve gemi (Liman alınınca) -->
  <g data-requires="konteyner">
    <g transform="translate(250 66)">
      <path d="M8 66V0h4v66M28 66V0h4v66M4 0h46v4H4z" fill="#f2c14e" stroke="${O}" stroke-width="1"/>
      <path d="M8 12l4 6M12 12l-4 6M28 12l4 6M32 12l-4 6M8 30l4 6M12 30l-4 6M28 30l4 6M32 30l-4 6" stroke="${O}" stroke-width=".7"/>
      <path d="M42 4v16" stroke="${O}" stroke-width=".8"/>
      <rect x="36" y="20" width="12" height="6" fill="#3f9a4a" stroke="${O}" stroke-width=".7"/>
      <g stroke="${O}" stroke-width=".7">
        <rect x="-6" y="54" width="14" height="7" fill="#d9412f"/><rect x="8" y="54" width="14" height="7" fill="#2f6fbf"/>
        <rect x="0" y="47" width="14" height="7" fill="#ffc83d"/><rect x="22" y="54" width="14" height="7" fill="#3f9a4a"/>
      </g>
    </g>
    <g transform="translate(300 128)">
      <path d="M0 0h70l-8 12H6z" fill="#2c3550" stroke="${O}" stroke-width="1"/>
      <path d="M2 2h66" stroke="#e2302d" stroke-width="2"/>
      <g stroke="${O}" stroke-width=".6"><rect x="8" y="-8" width="12" height="8" fill="#d9412f"/><rect x="20" y="-8" width="12" height="8" fill="#ffc83d"/><rect x="32" y="-8" width="12" height="8" fill="#2f6fbf"/><rect x="14" y="-16" width="12" height="8" fill="#3f9a4a"/></g>
      <rect x="52" y="-14" width="10" height="14" fill="#f2efe6" stroke="${O}" stroke-width=".7"/>
    </g>
  </g>

  <!-- Otoyol ve kaldırım -->
  <path d="M0 156c120-6 280-6 400 0v44H0z" fill="#5d6577"/>
  <path d="M0 154c120-6 280-6 400 0" fill="none" stroke="#9aa3b5" stroke-width="3"/>
  <path d="M0 176c120-4 280-4 400 0" fill="none" stroke="#f4efe6" stroke-width="2" stroke-dasharray="12 10"/>

  <!-- Demiryolu ve yük treni: yolun üstünde, solda (Tren alınınca) -->
  <g data-requires="tren">
    <path d="M0 150h140" stroke="#7a5134" stroke-width="2"/>
    <path d="M2 152h136" stroke="#9aa3b5" stroke-width="1.2" stroke-dasharray="3 3"/>
    <g transform="translate(60 148)"><g class="scene-bob">
      <path d="M0 0v-14c0-1 .8-1.8 1.8-1.8H14V0z" fill="#3f9a4a" stroke="${O}" stroke-width=".8"/>
      <path d="M3 -13h8v5H3z" fill="#bfe6fb"/>
      <path d="M14 0v-10h6l2 4v6z" fill="#3f9a4a" stroke="${O}" stroke-width=".8"/>
      <rect x="-24" y="-12" width="22" height="12" fill="#c8553d" stroke="${O}" stroke-width=".8"/>
      <rect x="-48" y="-12" width="22" height="12" fill="#2f6fbf" stroke="${O}" stroke-width=".8"/>
      <g fill="#2f3342"><circle cx="4" cy="1" r="2.4"/><circle cx="12" cy="1" r="2.4"/><circle cx="-20" cy="1" r="2"/><circle cx="-6" cy="1" r="2"/><circle cx="-44" cy="1" r="2"/><circle cx="-30" cy="1" r="2"/></g>
    </g></g>
  </g>

  <!-- Mühendisler: sağda, proje başında (Mühendis alınınca) -->
  <g data-requires="muhendis">
    ${engineer(286, 186)}${engineer(300, 188, 0.9)}
    <rect x="290" y="166" width="10" height="5" rx="1" fill="#bfe6fb" stroke="${O}" stroke-width=".6" transform="rotate(-10 295 168)"/>
  </g>

  <!-- Otopark arabaları ve yol kenarı ağaçları -->
  <g transform="translate(104 152)"><rect x="-1.4" y="-4" width="2.8" height="8" fill="#7a5134"/><circle cx="0" cy="-10" r="7" fill="#4f9a45" stroke="${O}" stroke-width=".8"/></g>
  <g transform="translate(236 152)"><rect x="-1.4" y="-4" width="2.8" height="8" fill="#7a5134"/><circle cx="0" cy="-10" r="7" fill="#5aa54c" stroke="${O}" stroke-width=".8"/></g>
</svg>`;
