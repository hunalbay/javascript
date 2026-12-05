// BÖLGE birimlerinin portreleri (SVG, 48×48). Görsel yuvaları: gerçek illüstrasyon
// geldiğinde yalnızca buradaki karşılığı değiştirilir. Arka plan karesi CSS'te çizilir.

const O = '#1b2440'; // dış çizgi
const SKIN = '#f3c48e';
const SKIN_SHADE = '#e0a76e';

const svg = (body) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

const eyes = (y = 27, dx = 4) =>
  `<circle cx="${24 - dx}" cy="${y}" r="1.4" fill="${O}"/><circle cx="${24 + dx}" cy="${y}" r="1.4" fill="${O}"/>`;

export const bolgeIcons = {
  // Mühendis: beyaz baret, gözlük, elinde rulo proje.
  muhendis: svg(`
    <path d="M7 48c1-8 7-12 17-12s16 4 17 12z" fill="#f2efe6" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M20 36.5 24 42l4-5.5" fill="#5b8def" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M14 40h6v8h-6z" fill="#ff8a3d" stroke="${O}" stroke-width="1.2"/>
    <rect x="20.5" y="32" width="7" height="6" rx="2" fill="${SKIN_SHADE}"/>
    <circle cx="24" cy="27" r="9" fill="${SKIN}" stroke="${O}" stroke-width="1.6"/>
    <g fill="#ffffff" fill-opacity=".35" stroke="${O}" stroke-width="1.3"><rect x="16.6" y="24.4" width="6" height="4.6" rx="1.6"/><rect x="25.4" y="24.4" width="6" height="4.6" rx="1.6"/></g>
    <path d="M22.6 26.6h2.8" stroke="${O}" stroke-width="1.3"/>
    <circle cx="19.6" cy="26.8" r="1" fill="${O}"/><circle cx="28.4" cy="26.8" r="1" fill="${O}"/>
    <path d="M21 32q3 1.8 6 0" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M14 22c0-7 4.4-11 10-11s10 4 10 11z" fill="#ffffff" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M12 22h24" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    <path d="M12 22h24" stroke="#e8ecf2" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M24 11v11" stroke="#d4d8e0" stroke-width="2.4"/>
    <rect x="32" y="30" width="14" height="5" rx="2.5" fill="#bfe6fb" stroke="${O}" stroke-width="1.3" transform="rotate(-30 39 32.5)"/>
    <path d="M36 32l6-3.4" stroke="#3a6bc8" stroke-width="1"/>`),

  // Çelik fabrikası: yüksek fırın, akan erimiş çelik.
  celik: svg(`
    <path d="M6 44V20h12v24z" fill="#5d6577" stroke="${O}" stroke-width="1.6"/>
    <path d="M8 20l2-12h4l2 12z" fill="#7d8597" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="12" cy="5" r="2.4" fill="#c9ced8" opacity=".9"/>
    <path d="M18 30h10v14H18z" fill="#4a5068" stroke="${O}" stroke-width="1.4"/>
    <path d="M26 30c4 0 6 2 7 6" fill="none" stroke="#ff8a3d" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M26 30c4 0 6 2 7 6" fill="none" stroke="#ffd13d" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M28 36h14l-2 8H30z" fill="#7d8597" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>
    <ellipse cx="35" cy="36.6" rx="6.6" ry="1.8" fill="#ff8a3d" stroke="${O}" stroke-width="1"/>
    <g fill="#ffd13d"><circle cx="38" cy="31" r="1"/><circle cx="41" cy="33" r=".8"/><circle cx="31" cy="32" r=".8"/></g>
    <rect x="9" y="26" width="6" height="5" fill="#ff8a3d" stroke="${O}" stroke-width="1"/>
    <path d="M2 46h44" stroke="#5d6577" stroke-width="2.4" stroke-linecap="round"/>`),

  // Otomobil fabrikası: robot kol ve kırmızı araba.
  otomobil: svg(`
    <path d="M4 40c0-4 2-7 6-7l5-6h14l6 6h5c3 0 5 2 5 5v2z" fill="#d9412f" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M16 29h6v4h-9zM24 29h4l4 4h-8z" fill="#bfe6fb" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>
    <g stroke="${O}" stroke-width="1.5"><circle cx="13" cy="40" r="4" fill="#2f3342"/><circle cx="35" cy="40" r="4" fill="#2f3342"/></g>
    <g fill="#c9ced8"><circle cx="13" cy="40" r="1.5"/><circle cx="35" cy="40" r="1.5"/></g>
    <rect x="40" y="35" width="4" height="2" fill="#ffd36b"/>
    <path d="M30 4h10v4H30z" fill="#5d6577" stroke="${O}" stroke-width="1.2"/>
    <path d="M35 8v8l-8 6" fill="none" stroke="#ff8a3d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M35 8v8l-8 6" fill="none" stroke="${O}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>
    <circle cx="35" cy="16" r="2.2" fill="#5d6577" stroke="${O}" stroke-width="1"/>
    <path d="M27 22l-3 2M27 22l-1 3" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M2 46h44" stroke="#5d6577" stroke-width="2.4" stroke-linecap="round"/>`),

  // Yük treni: lokomotif ve vagon, raylar.
  tren: svg(`
    <path d="M2 40h44" stroke="#7a5134" stroke-width="2"/>
    <path d="M4 43h40" stroke="#5d6577" stroke-width="1.6" stroke-dasharray="3 3"/>
    <path d="M4 34V20c0-1.4 1-2.4 2.4-2.4H20V34z" fill="#3f9a4a" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M7 21h9v6H7z" fill="#bfe6fb" stroke="${O}" stroke-width="1.1"/>
    <path d="M20 34V24h6l2 4v6z" fill="#3f9a4a" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="26" y="29" width="3" height="2.4" fill="#ffd36b" stroke="${O}" stroke-width=".8"/>
    <rect x="31" y="22" width="14" height="12" rx="1" fill="#c8553d" stroke="${O}" stroke-width="1.5"/>
    <path d="M35 22v12M40 22v12" stroke="#a5301f" stroke-width="1.2"/>
    <path d="M28 32h4" stroke="${O}" stroke-width="1.6"/>
    <g stroke="${O}" stroke-width="1.3"><circle cx="9" cy="36" r="3" fill="#2f3342"/><circle cx="17" cy="36" r="3" fill="#2f3342"/><circle cx="24" cy="36" r="2.6" fill="#2f3342"/><circle cx="35" cy="36" r="2.6" fill="#2f3342"/><circle cx="42" cy="36" r="2.6" fill="#2f3342"/></g>
    <circle cx="12" cy="12" r="2.6" fill="#c9ced8" opacity=".85"/><circle cx="8" cy="8" r="2" fill="#c9ced8" opacity=".6"/>
    <path d="M12 17.6v-3" stroke="${O}" stroke-width="2.4"/>`),

  // Konteyner limanı: vinç ve renkli konteynerler.
  konteyner: svg(`
    <path d="M2 44c6-2 10 2 16 0s10-2 16 0 8 2 12 0v4H2z" fill="#5bb8f0"/>
    <path d="M8 40V8h3v32M8 8h30v3H8M30 11v10" stroke="${O}" stroke-width="1.2" fill="#f2c14e"/>
    <path d="M8 40V8M11 40V8" stroke="${O}" stroke-width="1.2"/>
    <path d="M8 16l3 4M11 16l-3 4M8 26l3 4M11 26l-3 4" stroke="${O}" stroke-width=".9"/>
    <rect x="26" y="21" width="8" height="5" fill="#3f9a4a" stroke="${O}" stroke-width="1.1"/>
    <g stroke="${O}" stroke-width="1.2">
      <rect x="14" y="34" width="12" height="6" fill="#d9412f"/><rect x="26" y="34" width="12" height="6" fill="#2f6fbf"/>
      <rect x="20" y="28" width="12" height="6" fill="#ffc83d"/><rect x="34" y="28" width="10" height="6" fill="#d9412f"/>
      <rect x="38" y="34" width="8" height="6" fill="#3f9a4a"/>
    </g>
    <path d="M17 34v6M20 34v6M23 34v6M29 34v6M32 34v6M35 34v6M23 28v6M26 28v6M29 28v6" stroke="${O}" stroke-width=".6" opacity=".5"/>`),

  // Kalkınma ajansı: cam cepheli bina ve yükselen grafik.
  ajans: svg(`
    <path d="M8 46V12l16-6 16 6v34z" fill="#7aa7d6" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <g fill="#bfe6fb" stroke="${O}" stroke-width=".8">
      <rect x="12" y="15" width="6" height="5"/><rect x="21" y="15" width="6" height="5"/><rect x="30" y="15" width="6" height="5"/>
      <rect x="12" y="23" width="6" height="5"/><rect x="21" y="23" width="6" height="5"/><rect x="30" y="23" width="6" height="5"/>
      <rect x="12" y="31" width="6" height="5"/><rect x="30" y="31" width="6" height="5"/>
    </g>
    <rect x="20" y="36" width="8" height="10" fill="#2c3550" stroke="${O}" stroke-width="1"/>
    <rect x="26" y="2" width="20" height="16" rx="3" fill="#ffffff" stroke="${O}" stroke-width="1.4"/>
    <path d="M29 14l4-4 3 2 6-6" fill="none" stroke="#3f9a4a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M39 6h3v3" fill="none" stroke="#3f9a4a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`),
};
