import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';

// Üst bilgi çubuğu. Değerler 2. adımda oyun durumuna bağlanacak; şimdilik iskelet.
export function createHud() {
  const moneyValue = h('span', { class: 'hud__value', text: '0' });
  const perSecValue = h('span', { class: 'hud__rate', text: `+0 ${tr.hud.perSecond}` });

  const money = h('div', { class: 'hud__pill hud__pill--money', role: 'group', 'aria-label': tr.hud.money }, [
    h('span', { class: 'hud__icon', html: icons.coin }),
    h('div', { class: 'hud__stack' }, [moneyValue, perSecValue]),
  ]);

  const gems = h(
    'div',
    { class: 'hud__pill hud__pill--gems', role: 'group', 'aria-label': tr.hud.gems, title: tr.hud.gemsPlaceholder },
    [h('span', { class: 'hud__icon', html: icons.gem }), h('span', { class: 'hud__value', text: '0' })],
  );

  const iconButton = (icon, label) =>
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': label, title: label, html: icons[icon] });

  const el = h('header', { class: 'hud' }, [
    money,
    gems,
    h('div', { class: 'hud__actions' }, [iconButton('settings', tr.hud.settings), iconButton('stats', tr.hud.stats)]),
  ]);

  return {
    el,
    update({ money: m, perSecond } = {}) {
      if (m != null) moneyValue.textContent = m;
      if (perSecond != null) perSecValue.textContent = `+${perSecond} ${tr.hud.perSecond}`;
    },
  };
}
