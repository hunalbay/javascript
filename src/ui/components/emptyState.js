import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';

export function createEmptyState({ icon, text, tag = tr.common.soon }) {
  return h('div', { class: 'empty-state' }, [
    h('span', { class: 'empty-state__icon', html: icons[icon] }),
    h('p', { class: 'empty-state__text', text }),
    tag ? h('span', { class: 'chip', text: tag }) : null,
  ]);
}
