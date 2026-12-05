import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';

// x1 / x10 / x100 / Maks seçici. Seçili düğme `aria-pressed="true"` taşır.
export function createBuyModeToggle({ modes, current, onChange }) {
  const buttons = modes.map((mode) =>
    h('button', {
      class: 'buy-mode__btn',
      type: 'button',
      dataset: { mode: String(mode) },
      text: tr.units.buyModes[mode],
      onClick: () => onChange(mode),
    }),
  );
  const el = h('div', { class: 'buy-mode', role: 'group', 'aria-label': tr.units.buyModeLabel }, [
    h('span', { class: 'buy-mode__label', text: tr.units.buy }),
    ...buttons,
  ]);

  function sync(active) {
    buttons.forEach((b, i) => {
      const on = modes[i] === active;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  sync(current);
  return { el, sync };
}
