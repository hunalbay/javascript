import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';
import { createEmptyState } from '../components/emptyState.js';
import { TAB_IDS } from '../../core/navigation.js';

// Her sekme bir ekran. Ekranlar bir kez oluşturulur ve gizlenip gösterilir;
// böylece sekmeler arası geçişte kaydırma konumu korunur.
export const screenHeader = (title, subtitle) =>
  h('div', { class: 'screen__header' }, [
    h('h1', { class: 'screen__title', text: title }),
    subtitle ? h('p', { class: 'screen__subtitle', text: subtitle }) : null,
  ]);

export const screens = {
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

// `custom`: dışarıdan hazır gelen ekran içerikleri (ör. oyun durumuna bağlı Fabrika ekranı).
export function createScreenHost(navigation, custom = {}) {
  const panels = new Map();
  for (const id of TAB_IDS) {
    const content = custom[id] ?? screens[id]();
    const panel = h('section', { class: 'screen', dataset: { screen: id }, 'aria-label': tr.nav[id] }, content);
    panel.hidden = id !== navigation.active;
    panels.set(id, panel);
  }

  const el = h('main', { class: 'screen-host' }, [...panels.values()]);

  navigation.subscribe((active) => {
    for (const [id, panel] of panels) panel.hidden = id !== active;
  });

  return { el, panels };
}
