import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatClock } from '../../economy/numbers.js';

const setText = (n, t) => n.textContent !== t && (n.textContent = t);

// "Reklam İzle" düğmesi — TEST SİMÜLASYONU olduğu üzerindeki etiketle açıkça belirtilir.
// 2x aktifken kalan süreyi gösterir; basınca süre uzatılabilir (üst sınıra kadar).
export function createAdButton({ minutes, onPress }) {
  const title = h('span', { class: 'ad-btn__title', text: tr.ad.title });
  const sub = h('span', { class: 'ad-btn__sub' });
  const el = h('button', { class: 'ad-btn', type: 'button', onClick: () => onPress() }, [
    h('span', { class: 'ad-btn__tag', text: tr.ad.testTag }),
    h('span', { class: 'ad-btn__icon', html: icons.ad }),
    h('span', { class: 'ad-btn__text' }, [title, sub]),
  ]);

  function update({ remaining, canExtend }) {
    const active = remaining > 0;
    el.classList.toggle('is-active', active);
    setText(title, active ? tr.ad.active : tr.ad.title);
    const subText = active ? formatClock(remaining) : fill(tr.ad.reward, { minutes });
    setText(sub, subText);
    el.disabled = !canExtend;
    el.setAttribute(
      'aria-label',
      `${tr.ad.title} (${tr.ad.testTag}): ${active ? `${tr.ad.active} ${subText}` : subText}`,
    );
  }

  return { el, update };
}
