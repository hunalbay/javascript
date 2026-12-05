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
};

/** Temizlenince çıkan leke/yıldız efekti. */
export const splatArt = svg(`
  <path d="M24 6l4 10 10-5-5 10 11 3-11 4 5 10-10-5-4 11-4-11-10 5 5-10-11-4 11-3-5-10 10 5z"
    fill="#fff3c2" stroke="#ffc83d" stroke-width="2" stroke-linejoin="round"/>`);
