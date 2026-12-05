// KÖY birimlerinin portreleri (SVG, 48×48). Her biri bir görsel yuvası:
// gerçek illüstrasyon geldiğinde yalnızca buradaki karşılığı değiştirilir.
// Arka plan karesi CSS'te (.unit__portrait) çizilir; buradaki çizimler şeffaftır.

const O = '#1b2440'; // dış çizgi
const SKIN = '#f3c48e';
const SKIN_SHADE = '#e0a76e';

const svg = (body) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

const eyes = (y = 27, dx = 4) =>
  `<circle cx="${24 - dx}" cy="${y}" r="1.4" fill="${O}"/><circle cx="${24 + dx}" cy="${y}" r="1.4" fill="${O}"/>`;

export const koyIcons = {
  // Irgat: hasır şapkalı, mavi gömlekli tarla işçisi; omzunda orak.
  irgat: svg(`
    <path d="M7 48c1-8 7-12 17-12s16 4 17 12z" fill="#4a7bd0" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M20 36.5 24 42l4-5.5" fill="none" stroke="#2f5aa8" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="20.5" y="31" width="7" height="6" rx="2" fill="${SKIN_SHADE}"/>
    <circle cx="24" cy="26" r="9" fill="${SKIN}" stroke="${O}" stroke-width="1.6"/>
    ${eyes(26.5, 3.6)}
    <path d="M21 30.5q3 2.2 6 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="18.6" cy="29" r="1.6" fill="#f29b8a" opacity=".7"/><circle cx="29.4" cy="29" r="1.6" fill="#f29b8a" opacity=".7"/>
    <ellipse cx="24" cy="19.5" rx="15" ry="3.8" fill="#eac35a" stroke="${O}" stroke-width="1.6"/>
    <path d="M16.5 19.5c.5-6 3.5-9 7.5-9s7 3 7.5 9z" fill="#f2d377" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M17 17.4h14" stroke="#c0392b" stroke-width="2.2"/>
    <path d="M38 40c4-3 5-9 2-13" fill="none" stroke="#c9ced8" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M38 40c4-3 5-9 2-13" fill="none" stroke="${O}" stroke-width="1" stroke-linecap="round" opacity=".5"/>
    <path d="m37 39 3 6" stroke="#8b5a2b" stroke-width="3" stroke-linecap="round"/>`),

  // Çiftçi: kasketli, bıyıklı; yeşil yelek, yanında buğday başağı.
  ciftci: svg(`
    <path d="M7 48c1-8 7-12 17-12s16 4 17 12z" fill="#f2efe6" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M7 48c1-8 5-11 10-11.6L19 48zM41 48c-1-8-5-11-10-11.6L29 48z" fill="#3f7d4a" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="20.5" y="31" width="7" height="6" rx="2" fill="${SKIN_SHADE}"/>
    <circle cx="24" cy="26" r="9" fill="${SKIN}" stroke="${O}" stroke-width="1.6"/>
    ${eyes(25.5, 3.6)}
    <path d="M19 29.6q2.6-2 5 0q2.4-2 5 0q-2.4 2.6-5 1q-2.6 1.6-5-1z" fill="#5a3a22" stroke="${O}" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M14.6 23c0-6 4-9.5 9.4-9.5s9.4 3.5 9.4 9.5z" fill="#6b5b45" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M14.6 23h19.5c2 0 3.4.6 3.4 1.6s-1.4 1.4-3.4 1H14.6z" fill="#7d6b52" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M42 46V22" stroke="#c9952e" stroke-width="1.6"/>
    <g fill="#f2c14e" stroke="${O}" stroke-width="1"><ellipse cx="40" cy="20" rx="1.8" ry="3" transform="rotate(-25 40 20)"/><ellipse cx="44" cy="20" rx="1.8" ry="3" transform="rotate(25 44 20)"/><ellipse cx="40" cy="25" rx="1.8" ry="3" transform="rotate(-25 40 25)"/><ellipse cx="44" cy="25" rx="1.8" ry="3" transform="rotate(25 44 25)"/><ellipse cx="42" cy="16" rx="1.8" ry="3"/></g>`),

  // Eşek: gri, uzun kulaklı, açık renk burunlu sevimli bir eşek başı.
  esek: svg(`
    <path d="M15 20 10 4c-.4-1.5 1.4-2.4 2.4-1.2L21 14z" fill="#8e949d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="m14.4 15-2.6-9 5.6 7.6z" fill="#e7b9b0"/>
    <path d="M33 20 38 4c.4-1.5-1.4-2.4-2.4-1.2L27 14z" fill="#8e949d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="m33.6 15 2.6-9-5.6 7.6z" fill="#e7b9b0"/>
    <path d="M12 26c0-8 5-13 12-13s12 5 12 13c0 4-1 7-2 9H14c-1-2-2-5-2-9z" fill="#9aa0a8" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M20 13.6c1-2.6 2.4-4 4-4s3 1.4 4 4l-4 2.4z" fill="#4b4f57" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="18.5" cy="25" r="2" fill="${O}"/><circle cx="29.5" cy="25" r="2" fill="${O}"/>
    <circle cx="19.1" cy="24.4" r=".6" fill="#fff"/><circle cx="30.1" cy="24.4" r=".6" fill="#fff"/>
    <path d="M13 36c0-5 5-8 11-8s11 3 11 8-5 9-11 9-11-4-11-9z" fill="#d7dade" stroke="${O}" stroke-width="1.6"/>
    <ellipse cx="19.5" cy="36" rx="1.6" ry="2.2" fill="#5b5f66"/><ellipse cx="28.5" cy="36" rx="1.6" ry="2.2" fill="#5b5f66"/>
    <path d="M20.5 41.5q3.5 2 7 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>`),

  // At: yandan görünen kahverengi at başı, koyu yele ve beyaz akıtma.
  at: svg(`
    <path d="M30 6c-1 3-1 5 0 7" fill="none" stroke="${O}" stroke-width="1.6"/>
    <path d="M28 7.5 30.5 2l2.5 6.5z" fill="#a0622d" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M34 46c2-8 2-17-2-25-2-5-6-9-12-10-5 0-8 3-10 8L5.5 30.5C4.6 32.6 5.6 35 8 35.6l5 1c2 .4 3.6-.6 4.4-2.2L20 30c2 6 1 11-2 16z" fill="#b06d32" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M14 18.5c2-1 3.4.4 3.4 2L9 32.6c-1 .9-2.6.4-2.6-1z" fill="#f4efe6"/>
    <path d="M8 35.6l5 1c2 .4 3.6-.6 4.4-2.2l.6-1.4c-3.4.4-7 .2-11.6-1.6-1.2 2.2-.6 3.6 1.6 4.2z" fill="#7a4520" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="9" cy="32" r="1" fill="${O}"/>
    <ellipse cx="22" cy="18.5" rx="2" ry="2.3" fill="${O}"/><circle cx="22.6" cy="17.8" r=".7" fill="#fff"/>
    <path d="M27 9c5 1 9 5 11 11 2 7 2 16 0 26h-4c2-8 2-17-2-25-1.4-3-3.4-5.6-6-7.4z" fill="#4a2c17" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M33 13c2 2 3 4.5 3.6 7M35 24c.6 3 .7 6 .5 9" stroke="#6b4226" stroke-width="1.4" stroke-linecap="round" fill="none"/>`),

  // Öküz arabası: tahta kasa, üstünde saman yığını, iki tekerlek ve önde boynuzlu öküz.
  okuz: svg(`
    <path d="M18 18c0-5 5-8 12-8s13 3 13 8z" fill="#f2c14e" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M22 13.5l2 3M29 11.5v4M36 12.5l-1.6 3.4" stroke="#c9952e" stroke-width="1.3" stroke-linecap="round"/>
    <rect x="16" y="18" width="29" height="11" rx="1.6" fill="#b9793e" stroke="${O}" stroke-width="1.6"/>
    <path d="M16 23.5h29M25.5 18v11M35.5 18v11" stroke="#8b5a2b" stroke-width="1.3"/>
    <path d="M17 26 6 28" stroke="#8b5a2b" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="23" cy="36" r="7" fill="#6b4423" stroke="${O}" stroke-width="1.6"/>
    <circle cx="23" cy="36" r="4.6" fill="none" stroke="#b9793e" stroke-width="1.4"/>
    <path d="M23 29.5v13M16.5 36h13M18.4 31.4l9.2 9.2M27.6 31.4l-9.2 9.2" stroke="#b9793e" stroke-width="1.2"/>
    <circle cx="23" cy="36" r="1.6" fill="#f2c14e" stroke="${O}" stroke-width="1"/>
    <circle cx="39" cy="36" r="7" fill="#6b4423" stroke="${O}" stroke-width="1.6"/>
    <circle cx="39" cy="36" r="4.6" fill="none" stroke="#b9793e" stroke-width="1.4"/>
    <path d="M39 29.5v13M32.5 36h13M34.4 31.4l9.2 9.2M43.6 31.4l-9.2 9.2" stroke="#b9793e" stroke-width="1.2"/>
    <circle cx="39" cy="36" r="1.6" fill="#f2c14e" stroke="${O}" stroke-width="1"/>
    <path d="M1.6 21.6C.6 19 2 17.4 3.6 18.4M12.4 21.6c1-2.6-.4-4.2-2-3.2" fill="none" stroke="#f4efe6" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M2.4 23c0-3 2-4.6 4.6-4.6s4.6 1.6 4.6 4.6v6c0 2.4-2 4-4.6 4s-4.6-1.6-4.6-4z" fill="#8a5a3c" stroke="${O}" stroke-width="1.5"/>
    <ellipse cx="7" cy="30.4" rx="3.6" ry="2.6" fill="#d9b49a" stroke="${O}" stroke-width="1.2"/>
    <circle cx="5.2" cy="24.6" r="1" fill="${O}"/><circle cx="8.8" cy="24.6" r="1" fill="${O}"/>
    <path d="M2 46h44" stroke="#5aa75a" stroke-width="2.4" stroke-linecap="round"/>`),

  // Köy Ağası: kalpaklı, gür bıyıklı, bordo ceketli ve altın düğmeli.
  aga: svg(`
    <path d="M6 48c1-8 7-12.5 18-12.5S41 40 42 48z" fill="#8e2b2b" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M24 36v12" stroke="#5e1a1a" stroke-width="1.4"/>
    <path d="M18.5 36.4 24 41l5.5-4.6" fill="#f4efe6" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="24" cy="43.5" r="1.3" fill="#ffc83d" stroke="${O}" stroke-width=".8"/>
    <path d="M33 39.5q3.6 1 4.6 4" fill="none" stroke="#ffc83d" stroke-width="1.4" stroke-linecap="round"/>
    <rect x="20.5" y="31" width="7" height="6" rx="2" fill="${SKIN_SHADE}"/>
    <circle cx="24" cy="26" r="9" fill="${SKIN}" stroke="${O}" stroke-width="1.6"/>
    ${eyes(25.2, 3.6)}
    <path d="M17.6 22.4q2.4-1.6 4.6-.4M30.4 22.4q-2.4-1.6-4.6-.4" fill="none" stroke="#2b1d14" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M14.5 30.6c2.6 1 5.6.4 9.5-1.6 3.9 2 6.9 2.6 9.5 1.6-1.2 2.6-4.6 3.4-6.6 2.2L24 31.4l-2.9 1.4c-2 1.2-5.4.4-6.6-2.2z" fill="#2b1d14" stroke="${O}" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M15.4 20.4 16 11c.2-2 2-3.4 4-3.4h8c2 0 3.8 1.4 4 3.4l.6 9.4z" fill="#3b2a20" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M18 10.6l.4 8.4M22.6 9v10M27.2 9l-.2 10M30.6 10.6l-.6 8.4" stroke="#5a4232" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M14.6 20.2h18.8" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`),
};
