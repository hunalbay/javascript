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
};
