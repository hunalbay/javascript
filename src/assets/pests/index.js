// Haşere çizimleri (SVG, sağa bakar). Gerçek illüstrasyon gelince yalnızca bu dosya değişir.
// Gradyan/ID kullanılmaz: aynı çizim sahnede birden çok kez çakışmadan kullanılabilir.

const O = '#1b1a2e';
const svg = (body) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

const legs = (color) => `
  <g stroke="${color}" stroke-width="2.2" stroke-linecap="round" fill="none">
    <path d="M18 30l-4 7M24 31l-1 8M30 30l3 7"/>
    <path d="M18 20l-5-6M24 19l-1-7M30 20l4-6"/>
  </g>`;

const beetle = (shell, shellDark, shine) => `
  ${legs(O)}
  <path d="M37 21c4-4 6-7 7-10M37 27c4 1 7 0 9-2" stroke="${O}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  <ellipse cx="24" cy="25" rx="13" ry="9.5" fill="${shell}" stroke="${O}" stroke-width="2.2"/>
  <path d="M13 25h22" stroke="${shellDark}" stroke-width="2"/>
  <circle cx="36.5" cy="24.5" r="5" fill="${O}"/>
  <circle cx="38" cy="23" r="1.3" fill="#fff"/>
  <ellipse cx="20" cy="20.5" rx="5" ry="2" fill="${shine}" opacity=".7"/>
  <circle cx="18" cy="28.5" r="1.6" fill="${shellDark}"/><circle cx="27" cy="28.8" r="1.6" fill="${shellDark}"/>`;

export const pestArt = {
  bocek: svg(beetle('#7a4a2a', '#4d2c17', '#c58b5c')),

  'altin-bocek': svg(`
    <g fill="#ffe27a" stroke="${O}" stroke-width="1.2">
      <path d="M7 8l1.5 3.5L12 13l-3.5 1.5L7 18l-1.5-3.5L2 13l3.5-1.5z"/>
      <path d="M42 36l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1z"/>
    </g>
    ${beetle('#ffc83d', '#c98a12', '#fff3c2')}`),

  fare: svg(`
    <path d="M10 30c-5 1-8 5-7 9" stroke="#d9849a" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M9 30c0-9 8-15 18-15 7 0 12 4 15 8l4 3c1 1 0 3-1 3l-5 1c-2 3-6 4-11 4H13c-3 0-4-2-4-4z"
      fill="#9aa3b5" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="30" cy="16" r="5.5" fill="#9aa3b5" stroke="${O}" stroke-width="2.2"/>
    <circle cx="30" cy="16" r="3" fill="#e9a7b8"/>
    <circle cx="38" cy="23.5" r="1.8" fill="${O}"/><circle cx="38.6" cy="22.9" r=".6" fill="#fff"/>
    <circle cx="45.5" cy="27" r="1.6" fill="#e9748f"/>
    <path d="M42 29l5 1M42 30l4 3" stroke="${O}" stroke-width="1" stroke-linecap="round"/>
    <path d="M16 38l-1 3M26 38l1 3" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M14 26c3-4 8-6 12-6" stroke="#c4cad6" stroke-width="2" stroke-linecap="round" fill="none"/>`),

  cekirge: svg(`
    <g stroke="${O}" stroke-width="2" stroke-linecap="round" fill="none">
      <path d="M22 28l-6 9M30 29l2 8"/>
      <path d="M17 26c-3-9 2-12 6-5l-7 15" stroke-width="2.4"/>
      <path d="M38 20c3-6 6-10 9-11M38 21c4-3 7-4 9-3" stroke-width="1.5"/>
    </g>
    <path d="M8 27c0-4 6-7 14-7h12c4 0 7 3 7 6s-3 5-7 5H15c-4 0-7-1-7-4z" fill="#7ccf4a" stroke="${O}" stroke-width="2.2"/>
    <path d="M13 22c5-6 15-6 21-2" fill="#b4e67a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M14 27h18" stroke="#4f9a2c" stroke-width="1.6"/>
    <circle cx="37" cy="24" r="2" fill="${O}"/><circle cx="37.6" cy="23.4" r=".6" fill="#fff"/>`),
  // Hamam böceği: yassı, parlak kahverengi gövde, uzun antenler.
  'hamam-bocegi': svg(`
    <g stroke="${O}" stroke-width="2" stroke-linecap="round" fill="none">
      <path d="M17 30l-5 8M24 31l-1 9M31 30l4 8M17 20l-6-6M24 19l-2-8M31 20l5-6"/>
      <path d="M38 21c4-6 7-10 9-12M38 27c5 0 8 2 9 5" stroke-width="1.4"/>
    </g>
    <ellipse cx="23" cy="25" rx="15" ry="8.5" fill="#8a3f1c" stroke="${O}" stroke-width="2.2"/>
    <path d="M23 17v16" stroke="#5a2610" stroke-width="1.8"/>
    <ellipse cx="38" cy="24.5" rx="4.6" ry="4.2" fill="#5a2610" stroke="${O}" stroke-width="2"/>
    <circle cx="39.6" cy="23" r="1.1" fill="#fff"/>
    <ellipse cx="17" cy="21" rx="5" ry="1.8" fill="#d08a5a" opacity=".7"/>
    <ellipse cx="29" cy="21" rx="4" ry="1.6" fill="#d08a5a" opacity=".5"/>`),

  // Lağım faresi: koyu, iri; uzun çıplak kuyruk ve sivri burun.
  sican: svg(`
    <path d="M9 31c-6 0-8 4-6 9" stroke="#c97a8a" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M8 31c0-10 9-16 19-16 7 0 12 4 15 8l5 3c1 1 0 3-1 3l-6 1c-2 3-6 5-12 5H12c-3 0-4-2-4-4z"
      fill="#5d5a6b" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="29" cy="16" r="5" fill="#5d5a6b" stroke="${O}" stroke-width="2.2"/>
    <circle cx="29" cy="16" r="2.6" fill="#c98a9a"/>
    <circle cx="38" cy="23" r="2" fill="#ff5b4d"/><circle cx="38.6" cy="22.4" r=".6" fill="#fff"/>
    <circle cx="46.4" cy="27" r="1.6" fill="#e9748f"/>
    <path d="M42 29l5 1M42 30l4 3M42 28l5-1" stroke="${O}" stroke-width="1" stroke-linecap="round"/>
    <path d="M15 39l-1 3M27 39l1 3" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M13 27c3-4 8-6 12-6" stroke="#7d7a8c" stroke-width="2" stroke-linecap="round" fill="none"/>`),

  // Güve: soluk kanatlı küçük gece kelebeği.
  guve: svg(`
    <path d="M24 24C16 10 4 12 6 22c1 6 9 8 18 4z" fill="#d9cdb0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24 26c-7 3-14 6-12 13 2 5 9 1 12-9z" fill="#c4b593" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M26 24c6-14 18-12 16-2-1 6-9 8-16 4z" fill="#d9cdb0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M26 26c6 3 12 6 10 13-2 5-8 1-10-9z" fill="#c4b593" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="13" cy="19" r="2.2" fill="#9a8a68"/><circle cx="35" cy="19" r="2.2" fill="#9a8a68"/>
    <ellipse cx="25" cy="26" rx="3" ry="9" fill="#8a7a5a" stroke="${O}" stroke-width="1.8"/>
    <path d="M24 17c-2-4-4-6-6-7M26 17c2-4 4-6 6-7" stroke="${O}" stroke-width="1.4" stroke-linecap="round" fill="none"/>`),
  // Karasinek: koyu gövde, şeffaf kanatlar, kırmızı gözler.
  sinek: svg(`
    <g stroke="${O}" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M20 32l-4 7M26 33l0 7M32 32l4 6"/></g>
    <ellipse cx="18" cy="16" rx="10" ry="6" fill="#d6efff" fill-opacity=".75" stroke="${O}" stroke-width="1.8" transform="rotate(-25 18 16)"/>
    <ellipse cx="30" cy="15" rx="9" ry="5.4" fill="#d6efff" fill-opacity=".75" stroke="${O}" stroke-width="1.8" transform="rotate(20 30 15)"/>
    <ellipse cx="22" cy="27" rx="11" ry="7" fill="#2f3342" stroke="${O}" stroke-width="2"/>
    <path d="M16 23v8M21 22v10M26 22v10" stroke="#4a5068" stroke-width="1.6"/>
    <circle cx="35" cy="25" r="6" fill="#2f3342" stroke="${O}" stroke-width="2"/>
    <circle cx="37" cy="22.6" r="2.6" fill="#c0392b"/><circle cx="37.6" cy="27.6" r="2.2" fill="#c0392b"/>`),

  // Yarasa: açık kanatlı, sivri kulaklı.
  yarasa: svg(`
    <path d="M24 22c-5-6-12-9-21-6 4 2 5 5 4 9 3-2 6-1 7 2 2-2 5-2 6 0 1-2 2-4 4-5z" fill="#4a4060" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24 22c5-6 12-9 21-6-4 2-5 5-4 9-3-2-6-1-7 2-2-2-5-2-6 0-1-2-2-4-4-5z" fill="#4a4060" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="24" cy="25" rx="5.4" ry="7" fill="#5d5378" stroke="${O}" stroke-width="2"/>
    <path d="M20 19l-1-6 4 4M28 19l1-6-4 4" fill="#5d5378" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="22" cy="22" r="1.3" fill="#ffd13d"/><circle cx="26" cy="22" r="1.3" fill="#ffd13d"/>
    <path d="M22.4 26.4l.8 1.4.8-1.4.8 1.4.8-1.4" stroke="#fff" stroke-width="1" fill="none"/>`),

  // İri fare: kahverengi, kocaman, kalın kuyruklu.
  'iri-fare': svg(`
    <path d="M8 32c-6 1-7 6-4 10" stroke="#c97a8a" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <path d="M6 32c0-12 10-19 21-19 8 0 13 5 16 9l4 3c1 1 0 3-1 3l-6 2c-2 4-7 6-13 6H11c-3 0-5-2-5-4z"
      fill="#7a5a44" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="28" cy="14" r="5.6" fill="#7a5a44" stroke="${O}" stroke-width="2.2"/>
    <circle cx="28" cy="14" r="3" fill="#d99aa8"/>
    <circle cx="37" cy="22" r="2.2" fill="${O}"/><circle cx="37.7" cy="21.3" r=".7" fill="#fff"/>
    <path d="M33 19.4l5-1.4" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="46.4" cy="26" r="1.8" fill="#e9748f"/>
    <path d="M42 28l5 1M42 29l4 3" stroke="${O}" stroke-width="1" stroke-linecap="round"/>
    <path d="M14 41l-1 3M28 41l1 3" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M12 27c3-5 9-7 14-7" stroke="#9a7a62" stroke-width="2.2" stroke-linecap="round" fill="none"/>`),
  // Sivrisinek: ince uzun bacaklar, iğne gibi hortum.
  sivrisinek: svg(`
    <g stroke="${O}" stroke-width="1.4" stroke-linecap="round" fill="none"><path d="M18 28l-8 12M22 29l-3 13M27 29l4 12M18 22l-9-8M24 21l-2-10"/></g>
    <ellipse cx="17" cy="14" rx="9" ry="4.4" fill="#d6efff" fill-opacity=".7" stroke="${O}" stroke-width="1.6" transform="rotate(-30 17 14)"/>
    <ellipse cx="28" cy="14" rx="8" ry="4" fill="#d6efff" fill-opacity=".7" stroke="${O}" stroke-width="1.6" transform="rotate(25 28 14)"/>
    <ellipse cx="18" cy="25" rx="10" ry="4" fill="#8a6a4a" stroke="${O}" stroke-width="1.8"/>
    <path d="M12 23v4M16 22v6M20 22v6" stroke="#5a4232" stroke-width="1.2"/>
    <circle cx="31" cy="24" r="4" fill="#5a4232" stroke="${O}" stroke-width="1.8"/>
    <circle cx="32.4" cy="22.8" r="1.2" fill="#e2574c"/>
    <path d="M34 26l12 5" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`),

  // Martı: beyaz gövde, gri kanat, sarı gaga.
  marti: svg(`
    <path d="M22 22C16 12 8 10 2 12c5 2 9 6 11 12z" fill="#c9ced8" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M6 13c1 2 3 3 5 3" stroke="#3b3f4d" stroke-width="2" fill="none"/>
    <path d="M10 28c0-6 6-9 14-9 6 0 10 2 13 5l7 1-6 3c-3 4-8 6-14 6-8 0-14-2-14-6z" fill="#ffffff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M26 22c4-10 12-14 18-14-3 4-6 9-9 15z" fill="#9aa3b5" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M44 25l-6 1.4 6 1.6z" fill="#ffc83d" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="36" cy="24" r="1.6" fill="${O}"/>
    <path d="M18 34l-2 6M24 34l1 6" stroke="#ff8a3d" stroke-width="2" stroke-linecap="round"/>`),

  // Pas böceği: turuncu-kahve, lekeli kabuk, sağlam.
  'pas-bocegi': svg(`
    <g stroke="${O}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M16 32l-5 7M24 33l-1 8M32 32l4 7M16 18l-6-6M24 17l-1-8M32 18l5-6"/></g>
    <path d="M37 21c4-4 7-6 9-6M37 28c4 1 7 2 9 4" stroke="${O}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <ellipse cx="24" cy="25" rx="15" ry="11" fill="#b5622f" stroke="${O}" stroke-width="2.4"/>
    <path d="M24 14v22" stroke="#7a3f1c" stroke-width="2"/>
    <g fill="#7a3f1c"><circle cx="17" cy="21" r="2.4"/><circle cx="31" cy="21" r="2.4"/><circle cx="16" cy="29" r="2"/><circle cx="32" cy="29" r="2"/><circle cx="20" cy="33" r="1.4"/><circle cx="28" cy="33" r="1.4"/></g>
    <ellipse cx="38" cy="25" rx="4.4" ry="4.6" fill="#4d2c17" stroke="${O}" stroke-width="2"/>
    <circle cx="39.6" cy="23.4" r="1.2" fill="#fff"/>
    <ellipse cx="19" cy="18" rx="4" ry="1.6" fill="#e0955f" opacity=".7"/>`),
  // Güvercin: gri, yeşil-mor boyunlu.
  guvercin: svg(`
    <path d="M8 30c0-8 7-12 15-12 4 0 7 1 9 3l6-1c2-4 6-6 9-4-2 1-3 3-3 5l-4 3c-2 6-8 10-16 10-9 0-16-2-16-4z" fill="#9aa3b5" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M30 21c3 1 5 3 6 6" stroke="#4cc38a" stroke-width="3" fill="none"/>
    <path d="M28 23c2 1 4 3 5 5" stroke="#a855f7" stroke-width="2" fill="none"/>
    <path d="M12 26c4-6 10-8 16-6-4 3-6 8-6 12-4 0-8-2-10-6z" fill="#7d8597" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M14 28l4 2M16 25l4 2" stroke="#5d6577" stroke-width="1.4"/>
    <circle cx="41" cy="19" r="1.4" fill="#e2574c"/><circle cx="41" cy="19" r=".6" fill="${O}"/>
    <path d="M46 18l2 1-2 1" fill="#f4c9a0" stroke="${O}" stroke-width="1"/>
    <path d="M18 38l-1 5M24 38l1 5" stroke="#e2574c" stroke-width="2" stroke-linecap="round"/>
    <path d="M8 30c-4 0-6 2-6 4 3 0 5-1 7-2" fill="#7d8597" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`),

  // Robot böcek: metal gövde, anten ve kırmızı göz.
  'robot-bocek': svg(`
    <g stroke="${O}" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M17 31l-5 6h-3M24 32v7M31 31l5 6h3M17 19l-5-6h-3M24 18v-7M31 19l5-6h3"/></g>
    <rect x="11" y="16" width="26" height="18" rx="7" fill="#9aa3b5" stroke="${O}" stroke-width="2.2"/>
    <path d="M24 16v18" stroke="#5d6577" stroke-width="1.6"/>
    <circle cx="17" cy="25" r="1.6" fill="#5d6577"/><circle cx="30" cy="25" r="1.6" fill="#5d6577"/>
    <rect x="36" y="19" width="9" height="12" rx="3" fill="#5d6577" stroke="${O}" stroke-width="2"/>
    <circle cx="41" cy="25" r="2.4" fill="#e2574c"/><circle cx="41.6" cy="24.4" r=".8" fill="#fff"/>
    <path d="M44 19l3-6" stroke="${O}" stroke-width="1.4"/><circle cx="47" cy="12" r="1.4" fill="#ffc83d" stroke="${O}" stroke-width=".8"/>
    <path d="M14 20h6" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`),

  // Köstebek: kadife gövde, pembe burun, kocaman pençeler, toprak yığını.
  kostebek: svg(`
    <path d="M2 42c4-6 10-8 16-6s4 6-2 8H2z" fill="#a0622d" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M8 34c0-10 8-16 18-16 8 0 14 4 16 10l3 2c1 1 0 3-1 3l-4 1c-2 4-8 7-15 7-10 0-17-2-17-7z" fill="#4a4060" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="45" cy="31" r="2.6" fill="#f29bb1" stroke="${O}" stroke-width="1.4"/>
    <path d="M34 25l2 1" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
    <path d="M30 38c2 3 6 3 8 1l-2-3M18 38c-2 3-6 3-8 1l2-3" fill="#f29bb1" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M14 26c3-4 8-5 12-5" stroke="#6b5d8a" stroke-width="2.2" stroke-linecap="round" fill="none"/>`),
  // Başıboş dron: dört pervaneli, kırmızı ışıklı.
  dron: svg(`
    <path d="M10 16h28" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M14 16v-4M34 16v-4" stroke="${O}" stroke-width="2"/>
    <ellipse cx="14" cy="11" rx="8" ry="2" fill="#c9ced8" stroke="${O}" stroke-width="1.6"/>
    <ellipse cx="34" cy="11" rx="8" ry="2" fill="#c9ced8" stroke="${O}" stroke-width="1.6"/>
    <rect x="15" y="16" width="18" height="12" rx="5" fill="#3a3f52" stroke="${O}" stroke-width="2.2"/>
    <circle cx="30" cy="22" r="3" fill="#5bb8f0" stroke="${O}" stroke-width="1.4"/><circle cx="31" cy="21" r="1" fill="#fff"/>
    <circle cx="18" cy="20" r="1.4" fill="#e2574c"/>
    <path d="M18 28l-3 6M30 28l3 6M13 34h5M30 34h5" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`),

  // Meteor: alev kuyruklu kaya.
  meteor: svg(`
    <path d="M2 12c8 2 16 6 20 12M4 22c6 0 12 2 16 6M8 4c6 4 12 10 14 16" stroke="#ffb02e" stroke-width="3.4" stroke-linecap="round" fill="none"/>
    <path d="M6 14c6 2 11 5 14 9" stroke="#fff2a8" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    <path d="M22 22c2-6 9-9 15-7s10 8 8 15-9 11-16 9-10-10-7-17z" fill="#7a6a5c" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="31" cy="24" r="3" fill="#5e5146"/><circle cx="38" cy="32" r="2.2" fill="#5e5146"/><circle cx="29" cy="34" r="1.6" fill="#5e5146"/>
    <path d="M27 19c3-2 6-2 9-1" stroke="#a89888" stroke-width="1.6" stroke-linecap="round" fill="none"/>`),

  // Bilgisayar virüsü: dikenli yeşil küre, kızgın yüz.
  virus: svg(`
    <g stroke="${O}" stroke-width="2" stroke-linecap="round">
      <path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M11 37l4-4"/>
    </g>
    <g fill="#c6f26b" stroke="${O}" stroke-width="1.4">
      <circle cx="24" cy="5" r="2.4"/><circle cx="24" cy="43" r="2.4"/><circle cx="5" cy="24" r="2.4"/><circle cx="43" cy="24" r="2.4"/>
      <circle cx="10" cy="10" r="2.2"/><circle cx="38" cy="38" r="2.2"/><circle cx="38" cy="10" r="2.2"/><circle cx="10" cy="38" r="2.2"/>
    </g>
    <circle cx="24" cy="24" r="13" fill="#6fcf4a" stroke="${O}" stroke-width="2.4"/>
    <path d="M17 20l5 2M31 20l-5 2" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="20" cy="24" r="1.8" fill="${O}"/><circle cx="28" cy="24" r="1.8" fill="${O}"/>
    <path d="M19 31q5-4 10 0" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M18 16h4" stroke="#d6ffb0" stroke-width="2" stroke-linecap="round"/>`),
};

/** Temizlenince çıkan leke/yıldız efekti. */
export const splatArt = svg(`
  <path d="M24 6l4 10 10-5-5 10 11 3-11 4 5 10-10-5-4 11-4-11-10 5 5-10-11-4 11-3-5-10 10 5z"
    fill="#fff3c2" stroke="#ffc83d" stroke-width="2" stroke-linejoin="round"/>`);
