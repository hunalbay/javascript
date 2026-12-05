import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';
import { formatMoney, formatDuration, formatNumber } from '../../economy/numbers.js';
import { openModal } from './modal.js';

// Kupa çizimi (özgün SVG): altın kupa, üstünde dünya.
const TROPHY = `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <g class="finale__rays"><path d="M48 4v12M48 80v12M4 48h12M80 48h12M17 17l8 8M71 71l8 8M79 17l-8 8M25 71l-8 8" stroke="#ffd13d" stroke-width="4" stroke-linecap="round"/></g>
  <path d="M30 34h-8c0 10 4 16 12 18M66 34h8c0 10-4 16-12 18" fill="none" stroke="#1b2440" stroke-width="3"/>
  <path d="M30 30h36v8c0 14-8 22-18 22s-18-8-18-22z" fill="#ffc83d" stroke="#1b2440" stroke-width="3" stroke-linejoin="round"/>
  <path d="M44 60h8v8h-8z" fill="#e8a91e" stroke="#1b2440" stroke-width="2.4"/>
  <path d="M34 68h28v8H34z" fill="#7a5134" stroke="#1b2440" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="48" cy="22" r="10" fill="#3f8fd6" stroke="#1b2440" stroke-width="2.6"/>
  <path d="M41 19c3-2 5 1 8-1s4 2 6 2M42 26c2-1 5 0 7 2" stroke="#4cc38a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M36 36c0 8 3 13 8 16" stroke="#fff3c2" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;

/** Oyun tamamlanınca (Küresel Patron ilk kez alınınca) bir kez açılan tebrik penceresi. */
export function showFinaleDialog(host, state) {
  const t = tr.finale;
  const seconds = Math.max(0, (state.stats.completedAt - state.createdAt) / 1000);
  const row = (label, value) => h('div', { class: 'finale__row' }, [h('span', { text: label }), h('strong', { text: value })]);
  const body = [
    h('div', { class: 'finale__art', html: TROPHY }),
    h('p', { class: 'modal__text', text: t.lead }),
    h('div', { class: 'finale__rows' }, [
      row(t.time, formatDuration(seconds)),
      row(t.earned, formatMoney(state.totalEarned)),
      row(t.units, formatNumber(state.stats.unitsBought, { smallDecimals: 0 })),
    ]),
    h('p', { class: 'modal__note', text: t.note }),
  ];
  const modal = openModal(host, { title: t.title, body, actions: [{ label: t.ok, variant: 'primary' }] });
  modal.el.classList.add('modal-backdrop--finale');
  return modal;
}
