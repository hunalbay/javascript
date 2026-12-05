// Olay efekti ikonları (SVG). Gerçek illüstrasyon gelince yalnızca bu dosya değişir.
const O = '#1b1a2e';
const svg = (body) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

export const incidentArt = {
  // Kavga: patlama yıldızı + yumruklar
  fight: svg(`
    <path d="M24 3l5 9 10-4-3 10 10 4-9 6 6 9-11-1-2 10-6-8-6 8-2-10-11 1 6-9-9-6 10-4-3-10 10 4z"
      fill="#ffd13d" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M17 19h8a3 3 0 0 1 0 6h-8a3 3 0 0 1 0-6zM23 25h5a3 3 0 0 1 0 6h-5" fill="#f2b98d" stroke="${O}" stroke-width="2"/>
    <path d="M26 18l3-3M30 21l4-1M14 30l-3 3" stroke="#e2574c" stroke-width="2.4" stroke-linecap="round"/>`),

  // Tıkalı ark: su damlası + çarpı
  water: svg(`
    <path d="M22 6c6 9 12 15 12 22a12 12 0 0 1-24 0c0-7 6-13 12-22z" fill="#5bb8f0" stroke="${O}" stroke-width="2.2"/>
    <path d="M16 28c0 4 3 7 6 7" stroke="#d6efff" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <circle cx="36" cy="34" r="9" fill="#e2574c" stroke="${O}" stroke-width="2.2"/>
    <path d="M32 30l8 8M40 30l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`),

  // İnat: öfke bulutu
  stubborn: svg(`
    <path d="M10 30a8 8 0 0 1 3-15 10 10 0 0 1 19-3 8 8 0 0 1 8 13 6 6 0 0 1-4 11H14a6 6 0 0 1-4-6z"
      fill="#6b7290" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M17 20l5 3M31 20l-5 3" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M19 30c3-3 7-3 10 0" stroke="${O}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M22 37l-3 8 5-4 1 5 3-9" fill="#ffd13d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`),

  // Yem bitti: boş yemlik
  hunger: svg(`
    <path d="M6 22h36l-4 16H10z" fill="#b0763f" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M9 27h30" stroke="#7f4f24" stroke-width="2"/>
    <path d="M14 22c1-3 3-4 4-2M30 22c1-2 2-3 3-1" stroke="#e8c45a" stroke-width="2" stroke-linecap="round" fill="none"/>
    <circle cx="36" cy="12" r="8" fill="#e2574c" stroke="${O}" stroke-width="2.2"/>
    <path d="M36 7v6" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="36" cy="16.5" r="1.6" fill="#fff"/>`),

  // Kırık tekerlek
  broken: svg(`
    <path d="M24 8a16 16 0 0 0-14 23l14-7z" fill="#c98a4b" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M27 9a16 16 0 0 1 10 26l-11-9z" fill="#c98a4b" stroke="${O}" stroke-width="2.2" stroke-linejoin="round" transform="translate(3 2)"/>
    <circle cx="24" cy="24" r="4" fill="#7f4f24" stroke="${O}" stroke-width="2"/>
    <path d="M24 24l-8-11M24 24l-11 4" stroke="${O}" stroke-width="2"/>
    <path d="M18 40l4-5 3 3 4-5" stroke="#e2574c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`),
  // Grev: elinde pankart, üstünde çarpı
  strike: svg(`
    <path d="M24 44V22" stroke="#8b5a2b" stroke-width="3" stroke-linecap="round"/>
    <rect x="7" y="5" width="34" height="19" rx="2.4" fill="#f4efe6" stroke="${O}" stroke-width="2.2"/>
    <path d="M17 9l14 11M31 9 17 20" stroke="#e2574c" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M14 44c0-5 4-8 10-8s10 3 10 8" fill="#e07b39" stroke="${O}" stroke-width="2"/>`),

  // Sönmüş ocak: soğuk kor ve tüten duman
  fire: svg(`
    <path d="M8 40h32l-3 6H11z" fill="#5d6577" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M12 40c0-4 3-6 6-5 1-3 5-4 7-1 3-2 7 0 7 3 2 0 4 1 4 3z" fill="#3b3f4d" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="19" cy="38" r="1.4" fill="#ff8a3d"/><circle cx="28" cy="37.4" r="1.2" fill="#ff8a3d"/>
    <path d="M18 30c-3-4 3-6 0-10s3-6 1-10M28 29c-2-3 2-5 0-8s2-5 1-8" stroke="#9aa3b5" stroke-width="3" stroke-linecap="round" fill="none"/>
    <circle cx="38" cy="12" r="8" fill="#5bb8f0" stroke="${O}" stroke-width="2.2"/>
    <path d="M38 7.4c2.4 3 3.6 4.6 3.6 6.4a3.6 3.6 0 0 1-7.2 0c0-1.8 1.2-3.4 3.6-6.4z" fill="#fff"/>`),

  // Kör testere: kırık dişli bıçak
  saw: svg(`
    <path d="M4 18h28v12l-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-2-3z" fill="#c9ced8" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M32 16h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-8z" fill="#c98a4b" stroke="${O}" stroke-width="2.2"/>
    <rect x="35" y="21" width="5" height="6" rx="2" fill="#7f4f24"/>
    <path d="M9 23l6 4M20 21l5 5" stroke="#e2574c" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M6 40l6 4M18 42l2-5M28 40l4 4" stroke="#9aa3b5" stroke-width="2.2" stroke-linecap="round"/>`),

  // Sıkışan değirmen taşı
  jam: svg(`
    <ellipse cx="24" cy="30" rx="18" ry="9" fill="#a8a29a" stroke="${O}" stroke-width="2.2"/>
    <ellipse cx="24" cy="26" rx="18" ry="9" fill="#c9c3ba" stroke="${O}" stroke-width="2.2"/>
    <ellipse cx="24" cy="26" rx="4" ry="2" fill="#5d5a6b" stroke="${O}" stroke-width="1.6"/>
    <path d="M12 23l6 2M30 22l6 2M22 30l3 1" stroke="#a8a29a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M30 3l-4 9 6-2-3 9" stroke="#ffd13d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M30 3l-4 9 6-2-3 9" stroke="${O}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`),

  // Yakıt bitti: bidon ve boş gösterge
  fuel: svg(`
    <path d="M8 14l6-6h14l6 6v28a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="#d9412f" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="16" y="4" width="9" height="5" rx="1.4" fill="#5d6577" stroke="${O}" stroke-width="1.8"/>
    <path d="M13 22l16 14M29 22 13 36" stroke="#a5301f" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="37" cy="34" r="9" fill="#f4efe6" stroke="${O}" stroke-width="2.2"/>
    <path d="M37 34l-6-3" stroke="#e2574c" stroke-width="2.6" stroke-linecap="round"/>
    <text x="31" y="41" font-size="5" font-family="sans-serif" font-weight="900" fill="${O}">E</text>`),
};
