import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';

const MAX_TOASTS = 3;

// Oyun alanının üstünde kısa süreli bildirimler (görev tamamlandı, yeni birim açıldı…).
// Ekran okuyucular için `role="status"` ile duyurulur.
export function createToaster({ durationMs = 2800 } = {}) {
  const el = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });

  function show({ icon = 'check', title, text = '', variant = '' }) {
    while (el.childElementCount >= MAX_TOASTS) el.firstElementChild.remove();
    const toast = h('div', { class: `toast ${variant ? `toast--${variant}` : ''}` }, [
      h('span', { class: 'toast__icon', html: icons[icon] ?? icons.check }),
      h('span', { class: 'toast__text' }, [
        h('strong', { class: 'toast__title', text: title }),
        text ? h('span', { class: 'toast__body', text }) : null,
      ]),
    ]);
    el.append(toast);
    setTimeout(() => {
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 300);
    }, durationMs);
    return toast;
  }

  return { el, show };
}
