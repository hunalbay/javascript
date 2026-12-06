import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';

/** Daha Fazla ekranındaki günlük ödül kartı: durum metni + "Aç" düğmesi. */
export function createDailyCard({ game, onOpen }) {
  const t = tr.daily;
  const status = h('p', { class: 'card__hint daily-card__status', 'aria-live': 'polite' });
  const btn = h('button', { class: 'btn btn--primary', type: 'button', text: t.open, onClick: () => onOpen() });
  const el = h('section', { class: 'card daily-card' }, [
    h('h2', { class: 'card__title', text: t.cardTitle }),
    status,
    h('div', { class: 'card__row' }, [btn]),
  ]);

  function update() {
    const st = game.dailyStatus();
    const text = st.available ? t.cardReady : fill(t.cardDone, { n: st.streak });
    if (status.textContent !== text) status.textContent = text;
    el.classList.toggle('is-ready', st.available);
    btn.className = st.available ? 'btn btn--primary' : 'btn btn--ghost';
  }

  update();
  return { el, update };
}
