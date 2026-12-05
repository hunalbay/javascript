import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { TAB_IDS } from '../../core/navigation.js';

// Sabit alt menü. Aktif sekme `aria-current="page"` ile işaretlenir.
export function createBottomNav(navigation) {
  const buttons = new Map();
  const badges = new Map();

  for (const id of TAB_IDS) {
    const badge = h('span', { class: 'nav__badge', hidden: true, 'aria-hidden': 'true' });
    const btn = h(
      'button',
      { class: 'nav__item', type: 'button', dataset: { tab: id }, onClick: () => navigation.go(id) },
      [h('span', { class: 'nav__icon', html: icons[id] }), h('span', { class: 'nav__label', text: tr.nav[id] }), badge],
    );
    buttons.set(id, btn);
    badges.set(id, badge);
  }

  const el = h('nav', { class: 'nav', 'aria-label': tr.nav.label }, [...buttons.values()]);

  const sync = (active) => {
    for (const [id, btn] of buttons) {
      const on = id === active;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    }
  };
  sync(navigation.active);
  navigation.subscribe(sync);

  return {
    el,
    setBadge(id, count) {
      const badge = badges.get(id);
      if (!badge) return;
      badge.hidden = !count;
      badge.textContent = count > 9 ? '9+' : String(count || '');
    },
  };
}
