import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatMoney, formatNumber } from '../../economy/numbers.js';
import { createEmptyState } from '../components/emptyState.js';
import { openModal } from '../components/modal.js';
import { screenHeader } from './index.js';

const setText = (n, t) => n.textContent !== t && (n.textContent = t);

// Yeniden kuruluş çizimi (özgün SVG): temel taşı üzerinde fabrika ve dönen ok.
const ART = `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <g class="prestige__ring"><path d="M60 8a32 32 0 1 1-30 21" fill="none" stroke="#ffc83d" stroke-width="5" stroke-linecap="round"/>
  <path d="M22 22l8 9 4-11z" fill="#ffc83d" stroke="#1b2440" stroke-width="1.6" stroke-linejoin="round"/></g>
  <path d="M40 58V40l10 6v-6l10 6v-6l10 6V28h8v30z" fill="#e2574c" stroke="#1b2440" stroke-width="2" stroke-linejoin="round"/>
  <path d="M46 50h6M58 50h6" stroke="#ffd36b" stroke-width="3"/>
  <path d="M30 58h60l-4 12H34z" fill="#c9ced8" stroke="#1b2440" stroke-width="2" stroke-linejoin="round"/>
  <path d="M54 64h12" stroke="#7a8293" stroke-width="2" stroke-linecap="round"/>
</svg>`;

const pct = (x) => formatNumber(x * 100, { smallDecimals: 0 });
const count = (n) => formatNumber(n, { smallDecimals: 0 });

export function createPrestigeScreen({ game, modalHost, onPrestige }) {
  const t = tr.screens.prestige;
  const locked = createEmptyState({ icon: 'lock', text: t.empty, tag: t.locked });
  const per = game.config.prestige.perShare;

  // İki büyük sayı: mevcut ustalar ve yeni ülkeye gelecek ustalar (canlı artar)
  const bigCard = (label, extra) => {
    const value = h('strong', { class: 'usta__value' });
    const sub = h('span', { class: 'usta__sub' });
    return { el: h('div', { class: `usta ${extra}` }, [h('span', { class: 'usta__label', text: label }), value, sub]), value, sub };
  };
  const current = bigCard(t.current, 'usta--current');
  const pending = bigCard(t.pending, 'usta--pending');

  // Kârlılık çubuğu: yeni ustalar / mevcut ustalar, %25 çizgisine göre
  const barFill = h('span', { class: 'usta-bar__fill' });
  const barMark = h('span', { class: 'usta-bar__mark' });
  const bar = h('div', { class: 'usta-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' }, [barFill, barMark]);
  const advice = h('p', { class: 'prestige__advice' });

  const row = (label) => {
    const value = h('strong', { class: 'prestige__value' });
    return { el: h('div', { class: 'prestige__row' }, [h('span', { text: label }), value]), value };
  };
  const country = row(t.country);
  const next = row(t.next);
  const resets = row(t.resets);
  const button = h('button', { class: 'btn btn--primary prestige__button', type: 'button', onClick: confirm });

  const panel = h('div', { class: 'prestige' }, [
    h('div', { class: 'prestige__art', html: ART }),
    h('p', { class: 'prestige__lead', text: fill(t.lead, { pct: pct(per) }) }),
    h('div', { class: 'usta-cards' }, [current.el, pending.el]),
    bar,
    advice,
    button,
    h('div', { class: 'prestige__rows' }, [country.el, next.el, resets.el]),
    h('p', { class: 'prestige__note', text: t.loses }),
    h('p', { class: 'prestige__note', text: t.keeps }),
  ]);

  function confirm() {
    const info = game.prestigeInfo();
    if (!info.canPrestige) return;
    const body = [
      h('p', {
        class: 'modal__text',
        text: fill(t.confirmText, { country: info.nextCountry, gained: count(info.pending), total: count(info.shares + info.pending), bonus: pct((info.nextMultiplier - 1)) }),
      }),
    ];
    if (!info.profitable) body.push(h('p', { class: 'modal__note prestige__warn', text: fill(t.confirmWarn, { ratio: pct(info.profitableRatio) }) }));
    openModal(modalHost, {
      title: t.confirmTitle,
      body,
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

    setText(current.value, count(info.shares));
    setText(current.sub, fill(t.currentSub, { per: pct(per), bonus: pct(info.multiplier - 1) }));
    setText(pending.value, `+${count(info.pending)}`);
    setText(pending.sub, fill(t.pendingSub, { bonus: pct(info.nextMultiplier - 1) }));

    // İlk sıfırlamada mevcut usta yok: çubuk dolu sayılır
    const ratio = info.shares > 0 ? info.pending / info.shares : info.pending > 0 ? 1 : 0;
    const scale = info.profitableRatio * 4; // çubuğun tamamı = %100 (işaret %25'te)
    barFill.style.transform = `scaleX(${Math.min(1, ratio / scale)})`;
    barMark.style.left = `${(info.profitableRatio / scale) * 100}%`;
    bar.classList.toggle('is-good', info.profitable);
    bar.setAttribute('aria-valuenow', String(Math.round(Math.min(1, ratio / scale) * 100)));
    let text;
    if (!info.canPrestige) text = t.adviceNone;
    else if (info.shares === 0) text = t.adviceFirst;
    else if (info.profitable) text = fill(t.adviceGood, { ratio: pct(ratio) });
    else text = fill(t.adviceLow, { ratio: pct(ratio), need: pct(info.profitableRatio) });
    setText(advice, text);
    advice.classList.toggle('is-warn', info.canPrestige && !info.profitable);

    setText(country.value, info.country);
    setText(next.value, formatMoney(info.nextShareAt));
    setText(resets.value, fill(t.resetsValue, { count: info.resets }));
    setText(button, info.canPrestige ? fill(t.button, { country: info.nextCountry, shares: count(info.pending) }) : t.buttonNone);
    button.disabled = !info.canPrestige;
    button.classList.toggle('btn--muted', info.canPrestige && !info.profitable);
  }

  update();
  return { nodes: [screenHeader(t.title, t.subtitle), locked, panel], update };
}
