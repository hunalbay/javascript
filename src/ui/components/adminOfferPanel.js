import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { OFFER_PRESETS, TUNING_LIMITS } from '../../economy/pests.js';

const setText = (n, t) => n.textContent !== t && (n.textContent = t);

/** "5 dk", "1 saat", "1 sa 30 dk" */
export function durationLabel(seconds) {
  const m = Math.round(seconds / 60);
  const hrs = Math.floor(m / 60);
  const rest = m % 60;
  const t = tr.adminOffer;
  if (!hrs) return fill(t.min, { n: m });
  return rest ? fill(t.hourMin, { h: hrs, m: rest }) : fill(t.hour, { n: hrs });
}

/**
 * Yönetici: postacı (acil sipariş) ödülünün süresi. Hazır seçenekler, elle dakika girişi ve "şimdi çağır".
 * Yalnızca yönetici kodu kullanılmış oyunda görünür ve yalnızca o kayda yazılır.
 */
export function createAdminOfferPanel({ game, onChange }) {
  const t = tr.adminOffer;
  const current = h('p', { class: 'card__hint admin-offer__current' });
  const feedback = h('span', { class: 'card__feedback', 'aria-live': 'polite' });

  const set = (seconds) => {
    game.setOfferSeconds(seconds);
    onChange();
    update();
  };
  const defaultBtn = h('button', { class: 'chip-btn', type: 'button', dataset: { offer: 'default' }, onClick: () => set(null) });
  const presetBtns = OFFER_PRESETS.map((sec) =>
    h('button', { class: 'chip-btn', type: 'button', text: durationLabel(sec), dataset: { offer: String(sec) }, onClick: () => set(sec) }),
  );

  const lim = TUNING_LIMITS.offerSeconds;
  const custom = h('input', {
    class: 'admin-offer__input',
    type: 'number',
    inputmode: 'numeric',
    min: String(lim.min / 60),
    max: String(lim.max / 60),
    step: '1',
    placeholder: t.customPlaceholder,
    'aria-label': t.custom,
  });
  const apply = h('button', {
    class: 'btn btn--ghost',
    type: 'button',
    text: t.apply,
    onClick: () => {
      const minutes = Number(custom.value);
      if (!(minutes > 0)) return;
      set(minutes * 60);
      custom.value = '';
    },
  });
  const summon = h('button', {
    class: 'btn btn--primary',
    type: 'button',
    text: t.summon,
    onClick: () => {
      const r = game.summonOffer();
      feedback.textContent = r.ok ? t.summoned : t.busy;
      clearTimeout(feedback._timer);
      feedback._timer = setTimeout(() => (feedback.textContent = ''), 3000);
    },
  });

  const el = h('section', { class: 'card admin-offer', hidden: true }, [
    h('h2', { class: 'card__title', text: t.title }),
    h('p', { class: 'card__hint', text: t.hint }),
    current,
    h('div', { class: 'admin-offer__chips' }, [defaultBtn, ...presetBtns]),
    h('div', { class: 'card__row' }, [custom, apply]),
    h('div', { class: 'card__row' }, [summon, feedback]),
  ]);

  function update() {
    const { state } = game;
    el.hidden = !state.admin.infiniteGems;
    if (el.hidden) return;
    const own = state.admin.tuning?.offerSeconds;
    const secs = game.offerSeconds();
    setText(defaultBtn, fill(t.default, { time: durationLabel(game.config.offer.rewardSeconds) }));
    setText(current, fill(t.current, { time: durationLabel(secs) }));
    defaultBtn.classList.toggle('is-active', own == null);
    for (const b of presetBtns) b.classList.toggle('is-active', Number(b.dataset.offer) === own);
  }

  update();
  return { el, update };
}
