import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';

// Üst bardaki tek düğme: her dokunuşta x1 → x10 → x100 → Maks → x1 döner.
// Seçili mod `data-mode` ve görünen metinde durur.
export function createBuyModeToggle({ modes, current, onChange }) {
  const value = h('span', { class: 'buy-mode__value' });
  const el = h(
    'button',
    {
      class: 'buy-mode',
      type: 'button',
      onClick: () => {
        const i = modes.findIndex((m) => String(m) === el.dataset.mode);
        onChange(modes[(i + 1) % modes.length]);
      },
    },
    [h('span', { class: 'buy-mode__label', text: tr.units.buy }), value],
  );

  function sync(active) {
    el.dataset.mode = String(active);
    value.textContent = tr.units.buyModes[active];
    el.setAttribute('aria-label', `${tr.units.buyModeLabel}: ${tr.units.buyModes[active]}`);
    el.title = tr.units.buyModeHint;
  }
  sync(current);
  return {
    el,
    sync,
    // Kilitli / yakında aşamada düğme yerinde kalır ama işlemez
    setEnabled(on) {
      el.disabled = !on;
    },
  };
}
