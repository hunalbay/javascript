import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';

// Bisikletli haberci (özgün SVG, 64×48): kasket, heybe, elinde ünlemli zarf.
const O = '#1b2440';
export const courierArt = `<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">
  <g class="courier__wheel"><circle cx="14" cy="38" r="8" fill="none" stroke="${O}" stroke-width="2.4"/><path d="M14 30v16M6 38h16" stroke="${O}" stroke-width="1"/></g>
  <g class="courier__wheel courier__wheel--front"><circle cx="48" cy="38" r="8" fill="none" stroke="${O}" stroke-width="2.4"/><path d="M48 30v16M40 38h16" stroke="${O}" stroke-width="1"/></g>
  <path d="M14 38l10-12h16l8 12M24 26l-4-6M40 26l3-8h5" fill="none" stroke="#e2302d" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M18 20h6" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M26 32l2-8M30 32l-1-8" stroke="#2f4f8f" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M22 22c0-6 3-10 8-10s7 4 7 10z" fill="#3a7bd5" stroke="${O}" stroke-width="1.4"/>
  <rect x="16" y="16" width="9" height="9" rx="2" fill="#a5752a" stroke="${O}" stroke-width="1.2"/>
  <path d="M35 16l8 2" stroke="#3a7bd5" stroke-width="3" stroke-linecap="round"/>
  <circle cx="30" cy="8" r="5" fill="#f3c48e" stroke="${O}" stroke-width="1.4"/>
  <path d="M25 7c0-4 2.4-6 5-6s5 2 5 6z" fill="#2f4f8f" stroke="${O}" stroke-width="1.2"/><path d="M33 6h5" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
  <g class="courier__letter"><rect x="42" y="2" width="16" height="11" rx="1.6" fill="#fff" stroke="${O}" stroke-width="1.4"/><path d="M42 3l8 6 8-6" fill="none" stroke="${O}" stroke-width="1.1"/><circle cx="58" cy="2" r="5" fill="#ffc83d" stroke="${O}" stroke-width="1.2"/><path d="M58 -.6v3M58 4.6v.4" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>
</svg>`;

/**
 * Sahneden geçen haberci. Oyun teklifi bildirir (update); dokunulunca onTake çağrılır.
 * Geçiş süresi teklifin ömrüdür; yeniden çizimde kaldığı yerden devam eder.
 */
export function createOfferLayer({ onTake }) {
  const el = h('div', { class: 'offer-layer' });
  let current = null; // { id, button }

  function update(offer, visible) {
    if (!offer || !visible) {
      if (current) {
        current.button.remove();
        current = null;
      }
      return;
    }
    if (current?.id === offer.id) return;
    current?.button.remove();
    const button = h(
      'button',
      {
        class: 'courier',
        type: 'button',
        'aria-label': tr.offer.aria,
        style: `animation-duration:${offer.lifetime}s;animation-delay:-${offer.age}s`,
        onClick: () => onTake?.(),
      },
      [h('span', { class: 'courier__bubble', text: tr.offer.bubble }), h('span', { class: 'courier__art', html: courierArt })],
    );
    current = { id: offer.id, button };
    el.append(button);
  }

  return { el, update };
}
