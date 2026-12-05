import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';

const MAX_FLOATERS = 12;

// Büyük "ÜRETİM YAP" butonu. Fare, dokunma ve klavye (Enter/Boşluk) ile çalışır.
// Her basışta butonun üstünde kazanılan miktar kısa süre yükselerek kaybolur.
export function createProduceButton({ onProduce }) {
  const valueText = h('span', { class: 'produce__value-text', text: '+1' });
  const fx = h('div', { class: 'produce__fx', 'aria-hidden': 'true' });

  const button = h('button', { class: 'produce', type: 'button' }, [
    h('span', { class: 'produce__gear', html: icons.settings }),
    h('span', { class: 'produce__body' }, [
      h('span', { class: 'produce__label', text: tr.produce.label }),
      h('span', { class: 'produce__value' }, [valueText, h('span', { class: 'produce__coin', html: icons.coin })]),
    ]),
  ]);

  button.addEventListener('click', (event) => {
    const text = onProduce();
    if (!text) return;
    const rect = button.getBoundingClientRect();
    const fxRect = fx.getBoundingClientRect();
    // Klavye ile basıldığında (koordinat 0) butonun ortası kullanılır.
    const fromPointer = event.clientX || event.clientY;
    const x = (fromPointer ? event.clientX : rect.left + rect.width / 2) - fxRect.left;
    const y = (fromPointer ? event.clientY : rect.top + rect.height / 3) - fxRect.top;
    spawnFloater(text, x, y);
  });

  function spawnFloater(text, x, y) {
    while (fx.childElementCount >= MAX_FLOATERS) fx.firstElementChild.remove();
    const drift = Math.round((Math.random() - 0.5) * 40);
    const el = h('span', { class: 'floater', text: `+${text}` });
    el.style.setProperty('--x', `${x}px`);
    el.style.setProperty('--y', `${y}px`);
    el.style.setProperty('--drift', `${drift}px`);
    el.addEventListener('animationend', () => el.remove(), { once: true });
    fx.append(el);
  }

  const el = h('div', { class: 'produce-wrap' }, [button, fx]);

  return {
    el,
    button,
    setValue(text) {
      const next = `+${text}`;
      if (valueText.textContent !== next) valueText.textContent = next;
      button.setAttribute('aria-label', `${tr.produce.label}, ${next}`);
    },
  };
}
