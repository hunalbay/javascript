import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { ACHIEVEMENTS, ACHIEVEMENT_GROUPS } from '../../data/achievements.js';
import { conditionValues } from '../../economy/unlocks.js';
import { conditionText, progressText } from '../conditionText.js';

const setText = (n, t) => n.textContent !== t && (n.textContent = t);

function createRow(ach) {
  const fillBar = h('span', { class: 'progress__fill' });
  const progress = h('span', { class: 'ach__progress' });
  const el = h('article', { class: 'ach', dataset: { achievement: ach.id } }, [
    h('span', { class: 'ach__icon', html: icons[ach.icon] }),
    h('div', { class: 'ach__body' }, [
      h('h4', { class: 'ach__title', text: ach.title }),
      h('p', { class: 'ach__goal', text: conditionText(ach.goal) }),
      h('div', { class: 'progress progress--thin' }, [fillBar]),
      progress,
    ]),
    h('span', { class: 'ach__reward' }, [h('span', { class: 'ach__gem', html: icons.gem }), `+${ach.reward.gems}`]),
    h('span', { class: 'ach__check', html: icons.check }),
  ]);
  function update(state, owned) {
    const done = owned.has(ach.id);
    el.classList.toggle('is-done', done);
    const { current, target } = conditionValues(state, ach.goal);
    const cur = done ? target : Math.min(current, target);
    fillBar.style.width = `${Math.round((cur / target) * 100)}%`;
    setText(progress, done ? tr.achievements.done : progressText(ach.goal, cur, target));
  }
  return { el, update };
}

/** Görevler ekranının altındaki başarım listesi: gruplara ayrılmış, açılır kapanır. */
export function createAchievementsPanel({ game }) {
  const t = tr.achievements;
  const counter = h('p', { class: 'screen__subtitle achievements__count' });
  const groups = ACHIEVEMENT_GROUPS.map((g) => {
    const rows = ACHIEVEMENTS.filter((a) => a.group === g).map(createRow);
    const count = h('span', { class: 'ach-group__count' });
    const el = h('details', { class: 'ach-group', dataset: { group: g } }, [
      h('summary', { class: 'ach-group__summary' }, [h('span', { class: 'ach-group__name', text: t.groups[g] }), count]),
      h('div', { class: 'ach-group__list' }, rows.map((r) => r.el)),
    ]);
    return { el, rows, count };
  });
  const el = h('section', { class: 'achievements' }, [
    h('h2', { class: 'screen__title achievements__title', text: t.title }),
    counter,
    ...groups.map((g) => g.el),
  ]);

  function update() {
    const { state } = game;
    const owned = new Set(state.achievements);
    setText(counter, fill(t.progress, { done: owned.size, total: ACHIEVEMENTS.length }));
    for (const g of groups) {
      let done = 0;
      for (const r of g.rows) r.update(state, owned);
      for (const r of g.rows) if (r.el.classList.contains('is-done')) done++;
      setText(g.count, `${done} / ${g.rows.length}`);
    }
  }

  update();
  return { el, update };
}
