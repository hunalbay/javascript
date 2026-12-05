import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { SHOP } from '../../data/shop/index.js';
import { shopLevel, maxLevel, timedKey } from '../../economy/shop.js';
import { formatClock } from '../../economy/numbers.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';

function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

/**
 * Elmas marketi: ürün kartları, elmas bakiyesi ve "yakında" elmas paketleri.
 * @param onBuy (id) => sonuç (game.buyShopItem)
 */
export function createMarketPanel({ game, onBuy }) {
  const t = tr.market;
  const balance = h('span', { class: 'market__balance-value' });

  const rows = SHOP.map((item) => {
    const status = h('span', { class: 'market__status' });
    const price = h('span', { class: 'market__price-value' });
    const button = h('button', { class: 'market__buy', type: 'button', onClick: () => onBuy(item.id) }, [
      h('span', { class: 'market__gem', html: icons.gem }),
      price,
    ]);
    const el = h('article', { class: 'market__item', dataset: { item: item.id } }, [
      h('span', { class: 'market__icon', html: icons[item.icon] ?? icons.gift }),
      h('div', { class: 'market__body' }, [
        h('h3', { class: 'market__name', text: item.name }),
        h('p', { class: 'market__desc', text: item.desc }),
        status,
      ]),
      button,
    ]);
    return { item, el, status, price, button };
  });

  const el = h('section', { class: 'card market', id: 'market' }, [
    h('div', { class: 'market__head' }, [
      h('h2', { class: 'card__title', text: t.title }),
      h('span', { class: 'market__balance' }, [h('span', { class: 'market__gem', html: icons.gem }), balance]),
    ]),
    h('p', { class: 'card__hint', text: t.hint }),
    h('div', { class: 'market__list' }, rows.map((r) => r.el)),
    h('div', { class: 'market__packs' }, [
      h('span', { class: 'market__icon', html: icons.gem }),
      h('div', { class: 'market__body' }, [
        h('h3', { class: 'market__name', text: t.packsTitle }),
        h('p', { class: 'market__desc', text: t.packsSoon }),
      ]),
      h('span', { class: 'market__soon', text: t.soon }),
    ]),
  ]);

  function update() {
    setText(balance, game.infiniteGems ? '∞' : String(game.state.gems));
    for (const r of rows) {
      const { item } = r;
      const check = game.canBuyShopItem(item.id);
      let statusText = '';
      if (item.kind === 'permanent') {
        const lvl = shopLevel(game.state, item.id);
        statusText = check.reason === 'max' ? t.maxed : maxLevel(item) > 1 ? fill(t.level, { level: lvl, max: maxLevel(item) }) : '';
      } else if (item.kind === 'timed') {
        const remaining = game.shopRemaining(timedKey(item));
        if (remaining > 0) statusText = fill(t.active, { time: formatClock(remaining) });
      }
      setText(r.status, statusText);
      r.status.hidden = !statusText;
      r.el.classList.toggle('is-active', item.kind === 'timed' && game.shopRemaining(timedKey(item)) > 0);
      r.el.classList.toggle('is-maxed', check.reason === 'max');
      r.el.classList.toggle('is-poor', check.reason === 'gems');

      const priceText = check.price == null ? '—' : String(check.price);
      setText(r.price, priceText);
      r.button.disabled = !check.ok;
      const label =
        check.reason === 'max'
          ? `${item.name}: ${item.kind === 'timed' ? t.full : t.maxed}`
          : `${fill(t.buy, { name: item.name, price: priceText })}${check.reason === 'gems' ? ` (${t.notEnough})` : ''}`;
      if (r.button.getAttribute('aria-label') !== label) r.button.setAttribute('aria-label', label);
    }
  }

  update();
  return { el, update, rows };
}
