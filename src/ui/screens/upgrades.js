import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatMoney, formatNumber } from '../../economy/numbers.js';
import { getUpgradeViews } from '../../core/selectors.js';
import { conditionText } from '../conditionText.js';
import { screenHeader } from './index.js';

const setText = (n, t) => n.textContent !== t && (n.textContent = t);

function effectText(view) {
  const e = view.upgrade.effect;
  return fill(tr.screens.upgrades.effects[e.type], {
    target: view.targetName,
    value: formatNumber(e.multiplier, { smallDecimals: 2 }),
  });
}

function createUpgradeRow(view, onBuy) {
  const t = tr.screens.upgrades;
  const { upgrade } = view;
  const desc = h('p', { class: 'unit__desc upgrade__desc' });
  const cost = h('span', { class: 'unit__buy-cost' });
  const buyBtn = h('button', { class: 'unit__buy upgrade__buy', type: 'button', onClick: () => onBuy(upgrade.id) }, [
    h('span', { class: 'unit__buy-count', text: t.buy }),
    h('span', { class: 'unit__buy-price' }, [h('span', { class: 'unit__coin', html: icons.coin }), cost]),
  ]);
  const done = h('span', { class: 'upgrade__done' }, [h('span', { class: 'upgrade__check', html: icons.check }), t.purchased]);
  const lockFill = h('span', { class: 'unit__lock-fill' });
  const lock = h('div', { class: 'unit__lock' }, [
    h('span', { class: 'unit__lock-icon', html: icons.lock }),
    h('span', { class: 'unit__lock-bar' }, [lockFill]),
  ]);

  const el = h('article', { class: 'unit upgrade', dataset: { upgrade: upgrade.id } }, [
    h('div', { class: 'unit__portrait', html: icons[upgrade.icon] ?? icons.upgrades }),
    h('div', { class: 'unit__info' }, [h('h3', { class: 'unit__name', text: upgrade.name }), desc]),
    h('div', { class: 'unit__stats' }, [h('span', { class: 'upgrade__effect', text: effectText(view) })]),
    buyBtn,
    lock,
    done,
  ]);

  function update(v) {
    el.classList.toggle('is-locked', v.status === 'locked');
    el.classList.toggle('is-purchased', v.status === 'purchased');
    el.classList.toggle('is-affordable', v.status === 'available' && v.affordable);
    el.classList.toggle('is-poor', v.status === 'available' && !v.affordable);
    setText(desc, v.status === 'locked' ? conditionText(upgrade.unlock, 'unlock') : upgrade.desc);
    lockFill.style.width = `${Math.round(v.unlockProgress * 100)}%`;
    setText(cost, formatMoney(upgrade.cost));
    buyBtn.disabled = !v.affordable;
    buyBtn.setAttribute('aria-label', `${upgrade.name}: ${t.buy}, ${formatMoney(upgrade.cost)}`);
  }
  update(view);
  return { el, update };
}

export function createUpgradesScreen({ game, onBuy }) {
  const t = tr.screens.upgrades;
  const list = h('div', { class: 'unit-list' });
  let rows = new Map();
  let key = '';

  function update() {
    const views = getUpgradeViews(game);
    const nextKey = views.map((v) => `${v.upgrade.id}:${v.status}`).join('|');
    if (nextKey !== key) {
      // Sıralama/durum değişti: satırları yeni sırayla yerleştir (satır nesneleri korunur)
      key = nextKey;
      for (const v of views) if (!rows.has(v.upgrade.id)) rows.set(v.upgrade.id, createUpgradeRow(v, onBuy));
      list.replaceChildren(...views.map((v) => rows.get(v.upgrade.id).el));
    }
    for (const v of views) rows.get(v.upgrade.id).update(v);
  }

  update();
  return { nodes: [screenHeader(t.title, t.subtitle), list], update };
}
