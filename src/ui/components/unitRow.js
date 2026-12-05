import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatMoney, formatRate, formatNumber } from '../../economy/numbers.js';

const pct = (ratio) => formatNumber(ratio * 100, { smallDecimals: 0 });

// Metni yalnızca değiştiyse yazar (saniyede 10 yenilemede gereksiz DOM işini önler).
function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

function unlockText(view) {
  const u = view.unlock;
  if (u.type === 'totalEarned') return fill(tr.units.unlockTotalEarned, { value: formatMoney(u.value) });
  if (u.type === 'unitLevel') return fill(tr.units.unlockUnitLevel, { unit: u.unit, value: u.value });
  return tr.units.locked;
}

/**
 * Tek bir üretim birimi satırı.
 * Durumlar (row üzerinde sınıf olarak):
 *   is-locked      kilitli: portre silik, kilit koşulu ve ilerleme çubuğu görünür
 *   is-affordable  satın alınabilir: turuncu düğme
 *   is-poor        para yetmiyor: düğme soluk, fiyat görünür
 *   is-owned       en az 1 seviye sahip
 */
export function createUnitRow(view, { onBuy }) {
  const { unit } = view;

  const name = h('h3', { class: 'unit__name', text: unit.name });
  const desc = h('p', { class: 'unit__desc', text: unit.desc });
  const level = h('span', { class: 'unit__level' });
  const income = h('span', { class: 'unit__income' });
  const effect = h('span', { class: 'unit__effect' });

  const buyCount = h('span', { class: 'unit__buy-count' });
  const buyCost = h('span', { class: 'unit__buy-cost' });
  const buyBtn = h('button', { class: 'unit__buy', type: 'button', onClick: () => onBuy(unit.id) }, [
    buyCount,
    h('span', { class: 'unit__buy-price' }, [h('span', { class: 'unit__coin', html: icons.coin }), buyCost]),
  ]);

  const lockFill = h('span', { class: 'unit__lock-fill' });
  const lockBox = h('div', { class: 'unit__lock' }, [
    h('span', { class: 'unit__lock-icon', html: icons.lock }),
    h('span', { class: 'unit__lock-bar' }, [lockFill]),
  ]);

  const milestoneFill = h('span', { class: 'unit__milestone-fill' });
  const milestone = h('div', { class: 'unit__milestone' }, [milestoneFill]);

  const el = h('article', { class: 'unit', dataset: { unit: unit.id } }, [
    h('div', { class: 'unit__portrait', html: icons[unit.icon] ?? icons.factory }),
    h('div', { class: 'unit__info' }, [name, desc]),
    h('div', { class: 'unit__stats' }, [level, income, effect]),
    buyBtn,
    lockBox,
    milestone,
  ]);

  function update(v) {
    el.classList.toggle('is-locked', v.locked);
    el.classList.toggle('is-owned', v.level > 0);
    el.classList.toggle('is-affordable', !v.locked && v.quote.affordable);
    el.classList.toggle('is-poor', !v.locked && !v.quote.affordable);

    if (v.locked) {
      setText(desc, unlockText(v));
      lockFill.style.width = `${Math.round(v.unlockProgress * 100)}%`;
      buyBtn.disabled = true;
      return;
    }

    setText(desc, unit.desc);
    setText(level, `${tr.units.levelShort} ${formatNumber(v.level, { smallDecimals: 0 })}`);
    setText(income, v.producesIncome ? `+${formatRate(v.income)} ${tr.hud.perSecond}` : tr.units.noIncome);

    // Bonus etkisi: seviye varsa toplam bonus, yoksa seviye başına kazanılacak bonus
    const fx = v.effects[0];
    effect.hidden = !fx;
    if (fx) {
      const owned = v.level > 0;
      const text = fill(tr.units.effects[fx.type], {
        value: pct(owned ? fx.value : fx.perLevel),
        target: fx.targetName,
      });
      setText(effect, owned ? text : text + tr.units.perLevelSuffix);
    }

    setText(buyCount, `x${formatNumber(v.quote.count, { smallDecimals: 0 })}`);
    setText(buyCost, formatMoney(v.quote.cost));
    buyBtn.disabled = !v.quote.affordable;
    buyBtn.setAttribute(
      'aria-label',
      `${unit.name}: ${tr.units.buy} x${v.quote.count}, ${formatMoney(v.quote.cost)}${v.quote.affordable ? '' : ` (${tr.units.notEnough})`}`,
    );

    if (v.milestone) {
      milestone.hidden = false;
      milestoneFill.style.width = `${Math.round(v.milestone.progress * 100)}%`;
      milestone.title = fill(tr.units.nextMilestone, { level: v.milestone.level, mult: v.milestone.multiplier });
    } else {
      milestone.hidden = true;
    }
  }

  // Satın alma sonrası kısa görsel geri bildirim
  function pulse() {
    el.classList.remove('is-bought');
    void el.offsetWidth; // animasyonu yeniden başlat
    el.classList.add('is-bought');
  }

  update(view);
  return { el, update, pulse };
}
