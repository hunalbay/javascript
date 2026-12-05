import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { formatClock } from '../../economy/numbers.js';
import { tr } from '../../i18n/tr.js';

const EFFECTS = [
  { key: 'potion', icon: 'potion' },
  { key: 'bait', icon: 'bait' },
  { key: 'steward', icon: 'steward' },
];

/** Sahnenin sağ üstünde aktif market etkileri ve kalan süreleri. */
export function createActiveEffects() {
  const chips = EFFECTS.map((e) => {
    const time = h('span', { class: 'effect-chip__time' });
    const el = h('span', { class: `effect-chip effect-chip--${e.key}`, title: tr.market.effects[e.key], hidden: true }, [
      h('span', { class: 'effect-chip__icon', html: icons[e.icon] }),
      time,
    ]);
    return { ...e, el, time };
  });
  const el = h('div', { class: 'active-effects' }, chips.map((c) => c.el));

  /** remaining(key) → kalan saniye */
  function update(remaining) {
    for (const c of chips) {
      const secs = remaining(c.key);
      c.el.hidden = !(secs > 0);
      if (secs > 0) {
        const text = formatClock(secs);
        if (c.time.textContent !== text) c.time.textContent = text;
        c.el.setAttribute('aria-label', `${tr.market.effects[c.key]}: ${text}`);
      }
    }
  }
  return { el, update };
}
