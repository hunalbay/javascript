// İLÇE sahnesi (SVG, 400×200): saat kulesi, çarşı, atölyeler. Bir görsel yuvasıdır.
// data-requires="…" katmanları, oyuncu o birimden en az 1 seviyeye sahip olunca görünür.
// Animasyon sınıfları (scene-cloud, scene-spin, scene-smoke, scene-bob, scene-flag) yalnızca
// transform özniteliği OLMAYAN gruplara verilir (bkz. koy.js açıklaması).

const O = '#2a3350';

const cloud = (x, y, s, delay) => `
  <g class="scene-cloud" style="animation-delay:${delay}s">
    <g transform="translate(${x} ${y}) scale(${s})" fill="#ffffff" opacity=".9">
      <ellipse cx="0" cy="0" rx="18" ry="8"/><ellipse cx="12" cy="-5" rx="11" ry="9"/>
      <ellipse cx="-10" cy="-3" rx="9" ry="7"/><ellipse cx="24" cy="1" rx="10" ry="6"/>
    </g>
  </g>`;

const person = (x, y, shirt, hat = '#3e5d8a', s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})"><g class="scene-bob">
    <rect x="-2.6" y="-9" width="5.2" height="8" rx="2" fill="${shirt}" stroke="${O}" stroke-width=".8"/>
    <rect x="-2.2" y="-1.4" width="1.8" height="4" fill="#3a3a4a"/><rect x=".4" y="-1.4" width="1.8" height="4" fill="#3a3a4a"/>
    <circle cx="0" cy="-12" r="2.8" fill="#f3c48e" stroke="${O}" stroke-width=".8"/>
    <path d="M-3 -13.4c0-2.4 1.4-3.6 3-3.6s3 1.2 3 3.6z" fill="${hat}" stroke="${O}" stroke-width=".6"/>
  </g></g>`;

// İki katlı, cumbalı ev
const house = (x, y, wall, roof, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="0" y="0" width="34" height="32" fill="${wall}" stroke="${O}" stroke-width="1"/>
    <rect x="-3" y="10" width="40" height="12" fill="${wall}" stroke="${O}" stroke-width="1"/>
    <path d="M-5 1 17 -12 39 1z" fill="${roof}" stroke="${O}" stroke-width="1"/>
    <rect x="3" y="13" width="7" height="7" fill="#ffd36b" stroke="${O}" stroke-width=".6"/>
    <rect x="14" y="13" width="7" height="7" fill="#9fd0f2" stroke="${O}" stroke-width=".6"/>
    <rect x="25" y="13" width="7" height="7" fill="#ffd36b" stroke="${O}" stroke-width=".6"/>
    <rect x="5" y="2" width="6" height="6" fill="#9fd0f2" stroke="${O}" stroke-width=".6"/>
    <rect x="23" y="2" width="6" height="6" fill="#9fd0f2" stroke="${O}" stroke-width=".6"/>
    <rect x="13" y="23" width="8" height="9" rx="1" fill="#7a5134" stroke="${O}" stroke-width=".6"/>
  </g>`;

export const ilceScene = `
<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="ilce-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6fb4ea"/><stop offset=".7" stop-color="#bfe0f7"/><stop offset="1" stop-color="#f6e7c8"/>
    </linearGradient>
    <radialGradient id="ilce-sun" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff6c4"/><stop offset=".45" stop-color="#ffd76a"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ilce-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Gökyüzü -->
  <rect width="400" height="200" fill="url(#ilce-sky)"/>
  <circle cx="60" cy="40" r="32" fill="url(#ilce-sun)"/>
  <circle cx="60" cy="40" r="12" fill="#fff1a6"/>
  ${cloud(150, 30, 0.9, -6)}${cloud(280, 20, 0.7, -20)}${cloud(350, 55, 0.55, -32)}

  <!-- Uzak tepeler ve köy tarlaları -->
  <path d="M0 112 50 86l44 18 56-30 60 34 54-22 64 26 72-20v58H0z" fill="#a9c4dc"/>
  <path d="M0 126c50-14 110-16 170-6s140 10 230-6v86H0z" fill="#9ccc74"/>
  <g stroke="${O}" stroke-width=".5" opacity=".8">
    <path d="M6 124l30-4 14 6-32 4z" fill="#e9c46a"/><path d="M40 121l28-2 12 6-28 3z" fill="#a3d977"/>
  </g>

  <!-- Arka sıra evler (her zaman) -->
  ${house(14, 98, '#f4e1c1', '#b5482f', 0.9)}
  ${house(118, 96, '#e6efe0', '#8e2b2b', 0.85)}
  ${house(300, 100, '#f6d9c4', '#9c4a2f', 0.85)}

  <!-- Saat kulesi (her zaman) -->
  <g transform="translate(200 52)">
    <rect x="-11" y="20" width="22" height="78" fill="#e8dcc4" stroke="${O}" stroke-width="1"/>
    <path d="M-11 40h22M-11 64h22" stroke="#c4b393" stroke-width="1"/>
    <rect x="-13" y="14" width="26" height="8" fill="#d4c6a8" stroke="${O}" stroke-width="1"/>
    <path d="M-13 14 0 -6 13 14z" fill="#5e7fa8" stroke="${O}" stroke-width="1"/>
    <path d="M0 -6v-8" stroke="${O}" stroke-width="1"/><circle cx="0" cy="-15" r="1.6" fill="#ffc83d" stroke="${O}" stroke-width=".6"/>
    <circle cx="0" cy="31" r="7.5" fill="#fffaf0" stroke="${O}" stroke-width="1.2"/>
    <g class="scene-spin" style="transform-origin:0px 31px;animation-duration:60s"><path d="M0 31v-6" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/></g>
    <path d="M0 31h4" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>
    <rect x="-4" y="46" width="8" height="12" rx="4" fill="#9fd0f2" stroke="${O}" stroke-width=".7"/>
    <rect x="-5" y="84" width="10" height="14" rx="5" fill="#7a5134" stroke="${O}" stroke-width=".7"/>
  </g>

  <!-- Kaymakamlık binası (Kaymakam alınınca) -->
  <g data-requires="kaymakam">
    <g transform="translate(232 90)">
      <rect x="0" y="6" width="60" height="38" fill="#f2efe6" stroke="${O}" stroke-width="1"/>
      <path d="M-4 7h68l-6-9H2z" fill="#9aa3b5" stroke="${O}" stroke-width="1"/>
      <g fill="#e8e2d4" stroke="${O}" stroke-width=".7"><rect x="6" y="12" width="5" height="32"/><rect x="20" y="12" width="5" height="32"/><rect x="35" y="12" width="5" height="32"/><rect x="49" y="12" width="5" height="32"/></g>
      <rect x="26" y="30" width="8" height="14" fill="#7a5134" stroke="${O}" stroke-width=".7"/>
      <path d="M30 -2v-18" stroke="${O}" stroke-width="1"/>
      <g class="scene-flag" style="transform-origin:30px -18px">
        <path d="M30 -20h14v9H30z" fill="#e2302d"/>
        <circle cx="35.4" cy="-15.5" r="2.6" fill="#fff"/><circle cx="36.3" cy="-15.5" r="2.1" fill="#e2302d"/>
        <path d="M39.4 -15.5l-1.6.6 1-1.4v1.6l-1-1.4z" fill="#fff"/>
      </g>
    </g>
  </g>

  <!-- Demirci ocağı (Demirci alınınca) -->
  <g data-requires="demirci">
    <g transform="translate(62 116)">
      <rect x="22" y="-22" width="8" height="18" fill="#7d6b5a" stroke="${O}" stroke-width=".8"/>
      <g class="scene-smoke"><circle cx="26" cy="-27" r="3.4" fill="#8a8f9c" opacity=".7"/><circle cx="29" cy="-34" r="4.6" fill="#8a8f9c" opacity=".5"/></g>
      <rect x="0" y="-4" width="40" height="26" fill="#a8775a" stroke="${O}" stroke-width="1"/>
      <path d="M-4 -3 20 -15 44 -3z" fill="#5d4a3e" stroke="${O}" stroke-width="1"/>
      <rect x="6" y="4" width="14" height="18" rx="7" fill="#3b2a20" stroke="${O}" stroke-width=".8"/>
      <circle cx="13" cy="16" r="8" fill="url(#ilce-glow)"/>
      <path d="M10 18c0-3 2-4 3-7 1 3 3 4 3 7z" fill="#ffc83d"/>
      <path d="M26 16h10l-1 3h-8z" fill="#5d6577" stroke="${O}" stroke-width=".7"/>
      <path d="M28 19h6v3h-6z" fill="#7d8597"/>
    </g>
  </g>

  <!-- Marangozhane (Marangoz alınınca) -->
  <g data-requires="marangoz">
    <g transform="translate(146 108)">
      <rect x="0" y="0" width="36" height="22" fill="#d9a066" stroke="${O}" stroke-width="1"/>
      <path d="M-3 1 18 -10 39 1z" fill="#8b5a2b" stroke="${O}" stroke-width="1"/>
      <path d="M0 7h36M0 14h36" stroke="#b9793e" stroke-width=".8"/>
      <rect x="12" y="8" width="12" height="14" fill="#5a3a22" stroke="${O}" stroke-width=".7"/>
      <g stroke="${O}" stroke-width=".6"><rect x="-22" y="16" width="20" height="3" fill="#e8c27a"/><rect x="-21" y="13" width="18" height="3" fill="#d9a85a"/><rect x="-20" y="10" width="16" height="3" fill="#e8c27a"/></g>
    </g>
  </g>

  <!-- Un değirmeni: sağda, dönen kanatlarıyla (Değirmen alınınca) -->
  <g data-requires="degirmen">
    <g transform="translate(372 120)">
      <path d="M-9 30 -6 -4h12l3 34z" fill="#e8dcc4" stroke="${O}" stroke-width="1"/>
      <path d="M-7 -4 0 -14l7 10z" fill="#c8553d" stroke="${O}" stroke-width="1"/>
      <rect x="-2.6" y="20" width="5.2" height="10" rx="2.6" fill="#7a5134"/>
      <g class="scene-spin" style="transform-origin:0px -6px">
        <g fill="#fffaf0" stroke="${O}" stroke-width=".8">
          <path d="M0 -6 2 -32h-4z"/><path d="M0 -6 26 -4v4z"/><path d="M0 -6 -2 20h4z"/><path d="M0 -6 -26 -8v-4z"/>
        </g>
        <circle cx="0" cy="-6" r="2.4" fill="${O}"/>
      </g>
      <g stroke="${O}" stroke-width=".7"><path d="M-26 30c0-5 2-7 5-7s5 2 5 7z" fill="#f2efe6"/><path d="M-18 30c0-4 2-6 4-6s4 2 4 6z" fill="#e8e2d4"/></g>
    </g>
  </g>

  <!-- Çarşı meydanı: arnavut kaldırımı -->
  <path d="M0 160c80-10 160-12 240-8s120 6 160 2v46H0z" fill="#d8c3a0"/>
  <g fill="none" stroke="#c2a982" stroke-width="1" opacity=".9">
    <path d="M0 172c90-8 200-8 400-6M0 186c100-6 220-6 400-4"/>
    <path d="M20 162v40M60 160v42M100 158v44M140 157v44M180 156v46M220 156v46M260 157v44M300 158v44M340 158v44M380 157v44" stroke-dasharray="3 11"/>
  </g>

  <!-- Çıraklar: meydanda sandık taşıyanlar (Çırak alınınca) -->
  <g data-requires="cirak">
    ${person(108, 176, '#e07b39')}${person(124, 179, '#e07b39', '#2e4870', 0.9)}
    <rect x="104" y="161" width="8" height="5" rx="1" fill="#b9793e" stroke="${O}" stroke-width=".6"/>
  </g>

  <!-- Traktör: yolda gidip gelir (Traktör alınınca) -->
  <g data-requires="traktor" transform="translate(276 176)">
    <g class="scene-bob">
      <rect x="-4" y="-26" width="2.4" height="9" fill="${O}"/>
      <path d="M-14 -6v-8c0-1 .8-1.8 1.8-1.8H2V-6z" fill="#d9412f" stroke="${O}" stroke-width=".8"/>
      <path d="M0 -6v-18h10c1 0 1.8.8 1.8 1.8V-6z" fill="#d9412f" stroke="${O}" stroke-width=".8"/>
      <rect x="2.4" y="-21.6" width="7" height="6" fill="#bfe6fb" stroke="${O}" stroke-width=".6"/>
      <circle cx="6" cy="-3" r="8" fill="#2f3342" stroke="${O}" stroke-width=".8"/><circle cx="6" cy="-3" r="3.4" fill="#f2c14e"/>
      <circle cx="-10" cy="0" r="5" fill="#2f3342" stroke="${O}" stroke-width=".8"/><circle cx="-10" cy="0" r="2" fill="#f2c14e"/>
    </g>
  </g>

  <!-- Meydandaki ağaçlar ve fenerler -->
  <g transform="translate(36 166)">
    <rect x="-1.6" y="-4" width="3.2" height="12" fill="#7a5134"/>
    <circle cx="0" cy="-12" r="10" fill="#4f9a45" stroke="${O}" stroke-width="1"/><circle cx="-4" cy="-15" r="4" fill="#fff" opacity=".16"/>
  </g>
  <g transform="translate(340 172)">
    <rect x="-1.6" y="-4" width="3.2" height="12" fill="#7a5134"/>
    <circle cx="0" cy="-12" r="9" fill="#5aa54c" stroke="${O}" stroke-width="1"/>
  </g>
  <g stroke="${O}" stroke-width="1.2"><path d="M168 182v-24M232 182v-24"/></g>
  <g fill="#ffd36b" stroke="${O}" stroke-width=".7"><rect x="165" y="152" width="6" height="7" rx="1"/><rect x="229" y="152" width="6" height="7" rx="1"/></g>
</svg>`;
