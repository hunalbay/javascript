// DÜNYA birimlerinin portreleri (SVG, 48×48). Görsel yuvaları: gerçek illüstrasyon
// geldiğinde yalnızca buradaki karşılığı değiştirilir. Arka plan karesi CSS'te çizilir.

const O = '#1b2440'; // dış çizgi
const SKIN = '#d9a273';
const SKIN_SHADE = '#c08656';

const svg = (body) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

const eyes = (y = 27, dx = 4) =>
  `<circle cx="${24 - dx}" cy="${y}" r="1.4" fill="${O}"/><circle cx="${24 + dx}" cy="${y}" r="1.4" fill="${O}"/>`;

export const dunyaIcons = {
  // Diplomat: lacivert takım, yaka rozeti; elinde imzalı anlaşma.
  diplomat: svg(`
    <path d="M7 48c1-8 7-12 17-12s16 4 17 12z" fill="#22336b" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M19 36.4 24 42l5-5.6z" fill="#ffffff" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M23 40.6h2l.8 7.4h-3.6z" fill="#4f9ad8" stroke="${O}" stroke-width=".9"/>
    <circle cx="16" cy="41.6" r="1.6" fill="#ffc83d" stroke="${O}" stroke-width=".8"/>
    <rect x="20.5" y="31" width="7" height="6" rx="2" fill="${SKIN_SHADE}"/>
    <circle cx="24" cy="26" r="9" fill="${SKIN}" stroke="${O}" stroke-width="1.6"/>
    ${eyes(26, 3.6)}
    <path d="M21 30.2q3 1.6 6 0" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M15.4 25c-.8-7.6 3.4-12 8.6-12s9.4 4.4 8.6 12c-.6-3-2-4.6-3.6-5.4-3 1.4-7.4 1.4-10 0-1.6.8-3 2.4-3.6 5.4z" fill="#1d1712" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M32 47l2-12h11l-2 12z" fill="#f4efe6" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M35 38.4h7M34.6 41h6" stroke="#a8afbd" stroke-width="1"/>
    <path d="M35 44.4q1.4-1.6 2.4 0t2.4 0" fill="none" stroke="#2f6fbf" stroke-width="1.1" stroke-linecap="round"/>`),

  // Uydu ağı: güneş panelli uydu ve altında dünya kıvrımı.
  uydu: svg(`
    <path d="M-2 50a30 14 0 0 1 52 0z" fill="#3f8fd6" stroke="${O}" stroke-width="1.4"/>
    <path d="M8 44c4-2 8-2 10 0s6 1 8-1M30 45c3-1 6-1 8 1" stroke="#4cc38a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <g transform="rotate(-20 24 18)">
      <rect x="2" y="13" width="13" height="10" fill="#2f6fbf" stroke="${O}" stroke-width="1.3"/>
      <path d="M6.3 13v10M10.6 13v10M2 18h13" stroke="#8fc8f5" stroke-width=".9"/>
      <rect x="33" y="13" width="13" height="10" fill="#2f6fbf" stroke="${O}" stroke-width="1.3"/>
      <path d="M37.3 13v10M41.6 13v10M33 18h13" stroke="#8fc8f5" stroke-width=".9"/>
      <path d="M15 18h4M29 18h4" stroke="${O}" stroke-width="1.6"/>
      <rect x="19" y="12" width="10" height="12" rx="2" fill="#e8b84a" stroke="${O}" stroke-width="1.5"/>
      <path d="M24 12V7" stroke="${O}" stroke-width="1.3"/><circle cx="24" cy="6" r="1.6" fill="#e2302d" stroke="${O}" stroke-width=".8"/>
    </g>
    <path d="M30 30q4 2 6 6M33 28q6 3 8 9" stroke="#ffc83d" stroke-width="1.4" fill="none" stroke-linecap="round"/>`),

  // Kargo uçağı: geniş gövdeli, burnu açık, altında konteyner.
  kargo: svg(`
    <circle cx="38" cy="10" r="5" fill="#ffd36b" opacity=".85"/>
    <path d="M4 26c0-3 3-5 7-5h24l9 5-9 5H11c-4 0-7-2-7-5z" fill="#eef1f5" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M22 21l-6-11h5l11 11zM22 31l-6 11h5l11-11z" fill="#e8743b" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M7 21l-3-7h4l5 7z" fill="#e8743b" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M35 21l9 5h-9z" fill="#5bb8f0" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>
    <g fill="#5bb8f0"><circle cx="14" cy="25" r="1"/><circle cx="18" cy="25" r="1"/><circle cx="26" cy="25" r="1"/><circle cx="30" cy="25" r="1"/></g>
    <rect x="12" y="38" width="16" height="8" fill="#2f6fbf" stroke="${O}" stroke-width="1.3"/>
    <path d="M16 38v8M20 38v8M24 38v8" stroke="#1d4f8f" stroke-width="1"/>
    <path d="M20 31v7" stroke="${O}" stroke-width="1" stroke-dasharray="1.6 1.4"/>`),

  // Uzay üssü: rampada roket, alevler ve yıldızlar.
  uzay: svg(`
    <circle cx="8" cy="8" r="1.2" fill="#ffffff"/><circle cx="40" cy="14" r="1" fill="#ffffff"/><circle cx="12" cy="20" r=".8" fill="#ffffff"/>
    <path d="M30 46V14h4v32M30 20h-3M30 30h-3" stroke="#7a8293" stroke-width="1.6" fill="none"/>
    <path d="M24 4c5 4 7 10 7 18v14h-14V22c0-8 2-14 7-18z" fill="#f4efe6" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M17.4 14h13.2" stroke="#e2302d" stroke-width="2.4"/>
    <circle cx="24" cy="22" r="3" fill="#5bb8f0" stroke="${O}" stroke-width="1.3"/>
    <path d="M17 28l-5 8v2l5-2zM31 28l5 8v2l-5-2z" fill="#e2302d" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M19 36c0 4 2 8 5 10 3-2 5-6 5-10z" fill="#ffb02e" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M22 37c0 3 1 5 2 6 1-1 2-3 2-6z" fill="#fff2a8"/>
    <path d="M4 46h40" stroke="#5d6577" stroke-width="2.6" stroke-linecap="round"/>`),

  // Yapay zekâ merkezi: devre çizgili beyin ve sunucu dolabı.
  yapayzeka: svg(`
    <rect x="4" y="30" width="40" height="16" rx="2" fill="#2f3342" stroke="${O}" stroke-width="1.5"/>
    <path d="M8 35h18M8 41h18" stroke="#4a5068" stroke-width="2.4" stroke-linecap="round"/>
    <g fill="#4cc38a"><circle cx="34" cy="35" r="1.3"/><circle cx="38" cy="35" r="1.3"/></g>
    <g fill="#5bb8f0"><circle cx="34" cy="41" r="1.3"/><circle cx="38" cy="41" r="1.3"/></g>
    <path d="M24 4c-4 0-7 2-8 5-4 0-6 3-6 6 0 3 2 5 4 6 0 3 3 5 6 5 1 1 2 2 4 2s3-1 4-2c3 0 6-2 6-5 2-1 4-3 4-6 0-3-2-6-6-6-1-3-4-5-8-5z" fill="#c49bff" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M24 6v22" stroke="${O}" stroke-width="1.2"/>
    <path d="M24 12h-5v4h-4M24 20h-6M24 14h6v-3M24 22h5v3h4" stroke="#5a3d9a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <g fill="#ffffff"><circle cx="15" cy="16" r="1"/><circle cx="33" cy="25" r="1"/><circle cx="30" cy="11" r="1"/></g>`),

  // Küresel patron: beyaz takım, altın kravat iğnesi; elinde küçük dünya.
  patron: svg(`
    <path d="M6 48c1-8 7-12.5 18-12.5S41 40 42 48z" fill="#e9e4d8" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M18.5 36.4 24 42l5.5-5.6z" fill="#1b2440" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M23 40.4h2l1 7.6h-4z" fill="#c0392b" stroke="${O}" stroke-width=".9"/>
    <path d="M22.4 43.4h3.2" stroke="#ffc83d" stroke-width="1.2"/>
    <path d="M18.5 36.4 22 48M29.5 36.4 26 48" stroke="#b9b2a2" stroke-width="1.4"/>
    <rect x="20.5" y="31" width="7" height="6" rx="2" fill="${SKIN_SHADE}"/>
    <circle cx="24" cy="25.6" r="9" fill="${SKIN}" stroke="${O}" stroke-width="1.6"/>
    ${eyes(25.4, 3.6)}
    <path d="M21 30.2q3 2 6 0" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M15.2 25c-.8-7.6 3.4-12 8.8-12s9.6 4.4 8.8 12c-1-2.4-2.4-4-4.4-4.6-2.6.6-6.6.6-9 0-2 .6-3.4 2.2-4.2 4.6z" fill="#d7d9de" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="39" cy="39" r="6" fill="#3f8fd6" stroke="${O}" stroke-width="1.4"/>
    <path d="M35 37c2-1 3 1 5 0s2 2 3 2M36 42c1-1 3 0 4 1" stroke="#4cc38a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M8 12l2-4 2 3 2-3 2 4z" fill="#ffc83d" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>`),
};
