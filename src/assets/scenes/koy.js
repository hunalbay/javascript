// KÖY sahnesi (SVG, 400×200). Bir görsel yuvasıdır: gerçek illüstrasyon geldiğinde yalnızca bu dosya değişir.
// data-requires="…" taşıyan katmanlar, oyuncu o birimden en az 1 seviyeye sahip olunca görünür
// (bkz. ui/components/scene.js). Böylece köy, ilerledikçe görsel olarak da büyür.
// Hareketli parçalar CSS sınıflarıyla canlandırılır: scene-cloud, scene-spin, scene-smoke, scene-bob, scene-flag.
// ÖNEMLİ: Bu sınıflar yalnızca `transform` özniteliği OLMAYAN gruplara verilir; CSS animasyonu
// özniteliği ezer ve grup yerinden kayar. Konumlu bir parçayı canlandırmak için iç içe grup kullanılır.

const O = '#2a3350'; // ince dış çizgi

const tree = (x, y, s = 1, c = '#4f9a45') => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-2.2" y="-2" width="4.4" height="12" rx="1.5" fill="#7a5134"/>
    <circle cx="0" cy="-10" r="10" fill="${c}" stroke="${O}" stroke-width="1"/>
    <circle cx="-5" cy="-6" r="6.5" fill="${c}"/><circle cx="5.5" cy="-7" r="6" fill="${c}"/>
    <circle cx="-3" cy="-14" r="4" fill="#ffffff" opacity=".18"/>
  </g>`;

const person = (x, y, shirt, hat = '#e8c25a', s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})"><g class="scene-bob">
    <rect x="-2.6" y="-9" width="5.2" height="8" rx="2" fill="${shirt}" stroke="${O}" stroke-width=".8"/>
    <rect x="-2.2" y="-1.4" width="1.8" height="4" fill="#4a3a2a"/><rect x=".4" y="-1.4" width="1.8" height="4" fill="#4a3a2a"/>
    <circle cx="0" cy="-12" r="2.8" fill="#f3c48e" stroke="${O}" stroke-width=".8"/>
    <ellipse cx="0" cy="-14" rx="4.4" ry="1.3" fill="${hat}" stroke="${O}" stroke-width=".6"/>
  </g></g>`;

const cloud = (x, y, s, delay) => `
  <g class="scene-cloud" style="animation-delay:${delay}s">
    <g transform="translate(${x} ${y}) scale(${s})" fill="#ffffff" opacity=".92">
      <ellipse cx="0" cy="0" rx="18" ry="8"/><ellipse cx="12" cy="-5" rx="11" ry="9"/>
      <ellipse cx="-10" cy="-3" rx="9" ry="7"/><ellipse cx="24" cy="1" rx="10" ry="6"/>
    </g>
  </g>`;

export const koyScene = `
<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="koy-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7cc6f2"/><stop offset=".7" stop-color="#bfe6fb"/><stop offset="1" stop-color="#e6f6ff"/>
    </linearGradient>
    <radialGradient id="koy-sun" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff6c4"/><stop offset=".45" stop-color="#ffe27a"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Gökyüzü, güneş, bulutlar -->
  <rect width="400" height="200" fill="url(#koy-sky)"/>
  <circle cx="335" cy="38" r="34" fill="url(#koy-sun)"/>
  <circle cx="335" cy="38" r="13" fill="#fff1a6"/>
  ${cloud(60, 32, 1, 0)}${cloud(210, 22, 0.8, -14)}${cloud(300, 58, 0.6, -28)}

  <!-- Uzak dağlar ve tepeler -->
  <path d="M0 108 60 70l40 24 50-34 60 40 46-26 64 30 40-18 40 22v40H0z" fill="#a9c9e0"/>
  <path d="M0 122c40-18 90-22 140-10s110 14 160-2 80-10 100-4v94H0z" fill="#93cf6e"/>
  <path d="M0 140c50-14 120-16 190-6s140 8 210-6v72H0z" fill="#7cc05e"/>

  <!-- Tarlalar -->
  <g stroke="${O}" stroke-width=".8">
    <path d="M222 128l70-6 34 14-74 8z" fill="#e9c46a"/>
    <path d="M150 132l70-4 32 16-78 6z" fill="#a3d977"/>
    <path d="M290 136l64-6 34 12-62 10z" fill="#c99a5b"/>
  </g>
  <g stroke="#c9952e" stroke-width="1" opacity=".7">
    <path d="M232 129l70 8M240 127l70 9M226 132l66 9"/>
  </g>
  <g stroke="#78b552" stroke-width="1" opacity=".7"><path d="M160 133l74 10M156 137l72 11"/></g>

  <!-- Yel değirmeni -->
  <g transform="translate(372 112)">
    <path d="M-7 0h14l-3-34h-8z" fill="#f2e6d0" stroke="${O}" stroke-width="1"/>
    <path d="M-6 -34h12l-6-8z" fill="#c8553d" stroke="${O}" stroke-width="1"/>
    <rect x="-2" y="-9" width="4" height="9" fill="#7a5134"/>
    <g class="scene-spin" style="transform-origin:0px -36px">
      <g fill="#fffaf0" stroke="${O}" stroke-width=".8">
        <path d="M0 -36 2 -62h-4z"/><path d="M0 -36 26 -34v4z"/><path d="M0 -36 -2 -10h4z"/><path d="M0 -36 -26 -38v-4z"/>
      </g>
      <circle cx="0" cy="-36" r="2.4" fill="${O}"/>
    </g>
  </g>

  <!-- Köy Ağası konağı (Ağa alınınca) -->
  <g data-requires="aga">
    <g transform="translate(262 92)">
      <rect x="0" y="0" width="46" height="26" fill="#f6ead2" stroke="${O}" stroke-width="1"/>
      <path d="M-5 1 23 -16 51 1z" fill="#8e2b2b" stroke="${O}" stroke-width="1"/>
      <rect x="6" y="7" width="7" height="8" fill="#5b8def" stroke="${O}" stroke-width=".7"/>
      <rect x="33" y="7" width="7" height="8" fill="#5b8def" stroke="${O}" stroke-width=".7"/>
      <rect x="19" y="12" width="8" height="14" rx="3" fill="#7a5134"/>
      <path d="M23 -16v-12" stroke="${O}" stroke-width="1"/>
      <path class="scene-flag" d="M23 -28h10l-3 3 3 3H23z" fill="#e2574c" style="transform-origin:23px -25px"/>
    </g>
  </g>

  <!-- Ahır (her zaman) -->
  <g transform="translate(176 104)">
    <rect x="0" y="6" width="36" height="24" fill="#b5482f" stroke="${O}" stroke-width="1"/>
    <path d="M-4 7 18 -8 40 7z" fill="#7d2f20" stroke="${O}" stroke-width="1"/>
    <rect x="11" y="14" width="14" height="16" fill="#f4e1c1" stroke="${O}" stroke-width=".8"/>
    <path d="M11 14l14 16M25 14 11 30" stroke="#b5482f" stroke-width="1.4"/>
  </g>

  <!-- Çiftlik evi (her zaman) -->
  <g transform="translate(70 108)">
    <rect x="26" y="-14" width="6" height="12" fill="#9a6a4a" stroke="${O}" stroke-width=".8"/>
    <g class="scene-smoke"><circle cx="29" cy="-18" r="3" fill="#fff" opacity=".8"/><circle cx="32" cy="-24" r="4" fill="#fff" opacity=".6"/></g>
    <rect x="0" y="0" width="40" height="26" fill="#f4e1c1" stroke="${O}" stroke-width="1"/>
    <path d="M-5 2 20 -14 45 2z" fill="#c8553d" stroke="${O}" stroke-width="1"/>
    <rect x="6" y="8" width="8" height="7" fill="#ffd36b" stroke="${O}" stroke-width=".7"/>
    <rect x="24" y="10" width="9" height="16" rx="1" fill="#7a5134" stroke="${O}" stroke-width=".7"/>
  </g>

  <!-- Ağaçlar -->
  ${tree(30, 128, 1.1)}${tree(140, 120, 0.8, '#5aa54c')}${tree(160, 126, 0.7)}${tree(240, 110, 0.6, '#5aa54c')}${tree(395, 140, 1)}

  <!-- Toprak yol ve çit -->
  <path d="M120 200c10-30 40-46 90-56s110-10 150-24" fill="none" stroke="#d9b98a" stroke-width="14" stroke-linecap="round"/>
  <path d="M120 200c10-30 40-46 90-56s110-10 150-24" fill="none" stroke="#e8cfa4" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 9"/>
  <g stroke="#8b5a2b" stroke-width="2">
    <path d="M0 162h110M8 154v14M30 154v14M52 154v14M74 154v14M96 154v14"/>
  </g>

  <!-- Irgatlar: tarlada çalışanlar -->
  <g data-requires="irgat">${person(266, 134, '#4a7bd0')}${person(290, 131, '#4a7bd0', '#e8c25a', 0.9)}</g>

  <!-- Çiftçiler: saman balyaları ve yabalı çiftçi -->
  <g data-requires="ciftci">
    <g stroke="${O}" stroke-width=".8">
      <path d="M290 150c0-8 6-12 12-12s12 4 12 12z" fill="#f2c14e"/>
      <path d="M310 153c0-7 5-10 10-10s10 3 10 10z" fill="#e9b43c"/>
    </g>
    ${person(178, 150, '#3f7d4a', '#6b5b45')}
    <path d="M183 146l6-14" stroke="#7a5134" stroke-width="1.4"/><path d="M187 131l4 2M188 130l1 3" stroke="#9aa0a8" stroke-width="1"/>
  </g>

  <!-- Eşek: yolda -->
  <g data-requires="esek" transform="translate(150 170)">
    <g class="scene-bob">
      <ellipse cx="0" cy="0" rx="11" ry="6" fill="#9aa0a8" stroke="${O}" stroke-width=".8"/>
      <path d="M8 -3l7-6 3 2-5 7z" fill="#9aa0a8" stroke="${O}" stroke-width=".8"/>
      <path d="M14 -9l-1-6M17 -8l1-6" stroke="#7d828a" stroke-width="2" stroke-linecap="round"/>
      <path d="M-7 5v6M-2 5v6M3 5v6M7 5v6" stroke="#5b5f66" stroke-width="2"/>
      <rect x="-7" y="-9" width="10" height="5" rx="1.5" fill="#b9793e" stroke="${O}" stroke-width=".6"/>
    </g>
  </g>

  <!-- Atlar: ağılda -->
  <g data-requires="at">
    <g stroke="#8b5a2b" stroke-width="1.6"><path d="M334 162h58M338 156v12M356 156v12M374 156v12M390 156v12"/></g>
    <g transform="translate(360 158)"><g class="scene-bob">
      <ellipse cx="0" cy="0" rx="12" ry="6" fill="#a0622d" stroke="${O}" stroke-width=".8"/>
      <path d="M9 -3l8-9 4 3-6 9z" fill="#a0622d" stroke="${O}" stroke-width=".8"/>
      <path d="M12 -10c-2 3-4 5-7 6" stroke="#4a2c17" stroke-width="2.4"/>
      <path d="M-12 -1c-4 2-5 6-4 9" stroke="#4a2c17" stroke-width="2" fill="none"/>
      <path d="M-8 5v7M-3 5v7M4 5v7M8 5v7" stroke="#6b3f1d" stroke-width="2"/>
    </g></g>
  </g>

  <!-- Öküz arabası: yolda saman taşır -->
  <g data-requires="okuz" transform="translate(226 150)">
    <g class="scene-bob">
      <path d="M2 -14c0-6 6-9 13-9s13 3 13 9z" fill="#f2c14e" stroke="${O}" stroke-width=".8"/>
      <rect x="0" y="-14" width="30" height="10" rx="1" fill="#b9793e" stroke="${O}" stroke-width=".8"/>
      <circle cx="7" cy="-2" r="5" fill="#6b4423" stroke="${O}" stroke-width=".8"/><circle cx="24" cy="-2" r="5" fill="#6b4423" stroke="${O}" stroke-width=".8"/>
      <path d="M0 -8h-10" stroke="#8b5a2b" stroke-width="1.6"/>
      <ellipse cx="-18" cy="-8" rx="9" ry="5" fill="#8a5a3c" stroke="${O}" stroke-width=".8"/>
      <path d="M-25 -12c-3-2-3-4-1-5M-21 -13c1-3 3-3 4-2" stroke="#f4efe6" stroke-width="1.4" fill="none"/>
      <path d="M-23 -4v6M-14 -4v6" stroke="#5b3a26" stroke-width="2"/>
    </g>
  </g>
</svg>`;
