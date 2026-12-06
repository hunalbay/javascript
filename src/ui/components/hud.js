import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';

// Üst bilgi çubuğu: para, saniyelik gelir, elmas, satın alma miktarı ve istatistik düğmesi.
// Ayarlar alttaki "Daha Fazla" sekmesinde. `buyMode`: satın alma miktarı düğmesi (buyModeToggle).
export function createHud({ onGems = () => {}, onStats = () => {}, buyMode = null } = {}) {
  const moneyValue = h('span', { class: 'hud__value', text: '0' });
  const perSecValue = h('span', { class: 'hud__rate', text: `+0 ${tr.hud.perSecond}` });
  // Reklam çarkı / iksir aktifken gelirin yanında çarpan rozeti (etki görünsün)
  const boostBadge = h('span', { class: 'hud__boost', hidden: true });

  const money = h('div', { class: 'hud__pill hud__pill--money', role: 'group', 'aria-label': tr.hud.money }, [
    h('span', { class: 'hud__icon', html: icons.coin }),
    h('div', { class: 'hud__stack' }, [moneyValue, h('span', { class: 'hud__rate-row' }, [perSecValue, boostBadge])]),
  ]);

  const gemsValue = h('span', { class: 'hud__value', text: '0' });
  // Elmas göstergesi aynı zamanda markete giden düğmedir
  const gems = h(
    'button',
    { class: 'hud__pill hud__pill--gems', type: 'button', 'aria-label': tr.hud.gemsOpen, title: tr.hud.gemsPlaceholder, onClick: () => onGems() },
    [h('span', { class: 'hud__icon', html: icons.gem }), gemsValue],
  );

  const iconButton = (icon, label, onClick) =>
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': label, title: label, html: icons[icon], onClick });

  const el = h('header', { class: 'hud' }, [
    money,
    gems,
    h('div', { class: 'hud__actions' }, [
      ...(buyMode ? [buyMode.el] : []),
      iconButton('stats', tr.hud.stats, () => onStats()),
    ]),
  ]);

  return {
    el,
    update({ money: m, perSecond, gems: g, boost } = {}) {
      if (m != null && moneyValue.textContent !== m) moneyValue.textContent = m;
      if (g != null && gemsValue.textContent !== g) gemsValue.textContent = g;
      if (perSecond != null) perSecValue.textContent = `+${perSecond} ${tr.hud.perSecond}`;
      if (boost !== undefined) {
        boostBadge.hidden = !boost;
        if (boost && boostBadge.textContent !== boost) boostBadge.textContent = boost;
      }
    },
  };
}
