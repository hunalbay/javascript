import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatMoney, formatNumber } from '../../economy/numbers.js';
import { createEmptyState } from '../components/emptyState.js';
import { openModal } from '../components/modal.js';
import { screenHeader } from './index.js';

const setText = (n, t) => n.textContent !== t && (n.textContent = t);
const mult = (x) => formatNumber(x, { smallDecimals: 1 });

// Yeniden kuruluş çizimi (özgün SVG): temel taşı üzerinde fabrika ve dönen ok.
const ART = `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <g class="prestige__ring"><path d="M60 8a32 32 0 1 1-30 21" fill="none" stroke="#ffc83d" stroke-width="5" stroke-linecap="round"/>
  <path d="M22 22l8 9 4-11z" fill="#ffc83d" stroke="#1b2440" stroke-width="1.6" stroke-linejoin="round"/></g>
  <path d="M40 58V40l10 6v-6l10 6v-6l10 6V28h8v30z" fill="#e2574c" stroke="#1b2440" stroke-width="2" stroke-linejoin="round"/>
  <path d="M46 50h6M58 50h6" stroke="#ffd36b" stroke-width="3"/>
  <path d="M30 58h60l-4 12H34z" fill="#c9ced8" stroke="#1b2440" stroke-width="2" stroke-linejoin="round"/>
  <path d="M54 64h12" stroke="#7a8293" stroke-width="2" stroke-linecap="round"/>
</svg>`;

export function createPrestigeScreen({ game, modalHost, onPrestige }) {
  const t = tr.screens.prestige;
  const locked = createEmptyState({ icon: 'lock', text: t.empty, tag: t.locked });

  const row = (label) => {
    const value = h('strong', { class: 'prestige__value' });
    return { el: h('div', { class: 'prestige__row' }, [h('span', { text: label }), value]), value };
  };
  const country = row(t.country);
  const shares = row(t.shares);
  const multiplier = row(t.multiplier);
  const pending = row(t.pending);
  const next = row(t.next);
  const resets = row(t.resets);
  const button = h('button', { class: 'btn btn--primary prestige__button', type: 'button', onClick: confirm });

  const panel = h('div', { class: 'prestige' }, [
    h('div', { class: 'prestige__art', html: ART }),
    h('p', { class: 'prestige__lead', text: fill(t.lead, { pct: formatNumber(game.config.prestige.perShare * 100, { smallDecimals: 2 }) }) }),
    h('div', { class: 'prestige__rows' }, [country.el, shares.el, multiplier.el, pending.el, next.el, resets.el]),
    button,
    h('p', { class: 'prestige__note', text: t.loses }),
    h('p', { class: 'prestige__note', text: t.keeps }),
  ]);

  function confirm() {
    const info = game.prestigeInfo();
    if (!info.canPrestige) return;
    openModal(modalHost, {
      title: t.confirmTitle,
      body: [h('p', { class: 'modal__text', text: fill(t.confirmText, { country: info.nextCountry, shares: info.pending, from: mult(info.multiplier), to: mult(info.nextMultiplier) }) })],
      actions: [
        { label: t.cancel, variant: 'ghost' }, // önce "Vazgeç": varsayılan odak yıkıcı düğmede olmasın
        { label: t.confirm, variant: 'danger', onClick: () => onPrestige() },
      ],
    });
  }

  function update() {
    const info = game.prestigeInfo();
    locked.hidden = info.unlocked;
    panel.hidden = !info.unlocked;
    if (!info.unlocked) return;
    setText(country.value, info.country);
    setText(shares.value, formatNumber(info.shares, { smallDecimals: 0 }));
    setText(multiplier.value, `×${mult(info.multiplier)}`);
    setText(pending.value, fill(t.pendingValue, { shares: info.pending, mult: mult(info.nextMultiplier) }));
    setText(next.value, formatMoney(info.nextShareAt));
    setText(resets.value, fill(t.resetsValue, { count: info.resets }));
    setText(button, info.canPrestige ? fill(t.button, { country: info.nextCountry, shares: info.pending }) : t.buttonNone);
    button.disabled = !info.canPrestige;
  }

  update();
  return { nodes: [screenHeader(t.title, t.subtitle), locked, panel], update };
}
