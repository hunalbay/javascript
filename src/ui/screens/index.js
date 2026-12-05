import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';
import { createEmptyState } from '../components/emptyState.js';

// Her sekme bir ekran. Ekranlar bir kez oluşturulur ve gizlenip gösterilir;
// böylece sekmeler arası geçişte kaydırma konumu korunur.
const screenHeader = (title, subtitle) =>
  h('div', { class: 'screen__header' }, [
    h('h1', { class: 'screen__title', text: title }),
    subtitle ? h('p', { class: 'screen__subtitle', text: subtitle }) : null,
  ]);

export const screens = {
  factory: () => {
    const t = tr.screens.factory;
    return [screenHeader(t.title, t.subtitle), createEmptyState({ icon: 'factory', text: t.empty })];
  },
  upgrades: () => {
    const t = tr.screens.upgrades;
    return [screenHeader(t.title), createEmptyState({ icon: 'upgrades', text: t.empty })];
  },
  quests: () => {
    const t = tr.screens.quests;
    return [screenHeader(t.title), createEmptyState({ icon: 'quests', text: t.empty })];
  },
  prestige: () => {
    const t = tr.screens.prestige;
    return [screenHeader(t.title), createEmptyState({ icon: 'lock', text: t.empty, tag: t.locked })];
  },
  more: () => {
    const t = tr.screens.more;
    return [screenHeader(t.title), createEmptyState({ icon: 'more', text: t.empty })];
  },
};

export function createScreenHost(navigation) {
  const panels = new Map();
  for (const [id, build] of Object.entries(screens)) {
    const panel = h('section', { class: 'screen', dataset: { screen: id }, 'aria-label': tr.nav[id] }, build());
    panel.hidden = id !== navigation.active;
    panels.set(id, panel);
  }

  const el = h('main', { class: 'screen-host' }, [...panels.values()]);

  navigation.subscribe((active) => {
    for (const [id, panel] of panels) panel.hidden = id !== active;
  });

  return { el, panels };
}
