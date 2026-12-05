import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { conditionValues, unlockProgress } from '../../economy/unlocks.js';
import { conditionText, progressText } from '../conditionText.js';

// Oynanamayan aşama görüntülenirken birim listesi yerine gösterilen kart:
// kilitliyse açılma koşulları ve ilerlemesi; açık ama içeriği yoksa "yakında".
export function createStageInfo() {
  const title = h('h2', { class: 'card__title' });
  const hint = h('p', { class: 'card__hint' });
  const list = h('ul', { class: 'requirements' });
  const el = h('section', { class: 'card stage-info' }, [
    h('span', { class: 'stage-info__icon' }),
    title,
    list,
    hint,
  ]);
  let key = '';

  function update(status, state) {
    const { stage } = status;
    const icon = el.querySelector('.stage-info__icon');
    if (status.unlocked) {
      icon.innerHTML = icons.check;
      title.textContent = fill(tr.stages.comingSoonTitle, { name: stage.name });
      hint.textContent = tr.stages.comingSoon;
      list.replaceChildren();
      key = '';
      return;
    }

    icon.innerHTML = icons.lock;
    title.textContent = fill(tr.stages.requirementsTitle, { name: stage.name });
    hint.textContent = tr.stages.requirementsHint;
    const reqs = stage.unlock.type === 'all' ? stage.unlock.of : [stage.unlock];
    const nextKey = stage.id;
    if (nextKey !== key) {
      key = nextKey;
      list.replaceChildren(
        ...reqs.map(() =>
          h('li', { class: 'requirement' }, [
            h('span', { class: 'requirement__check', html: icons.check }),
            h('span', { class: 'requirement__text' }),
            h('div', { class: 'progress' }, [h('span', { class: 'progress__fill' })]),
            h('span', { class: 'requirement__progress' }),
          ]),
        ),
      );
    }
    reqs.forEach((cond, i) => {
      const li = list.children[i];
      const { current, target } = conditionValues(state, cond);
      const done = unlockProgress(state, cond) >= 1;
      li.classList.toggle('is-done', done);
      li.querySelector('.requirement__text').textContent = conditionText(cond);
      li.querySelector('.progress__fill').style.width = `${Math.round(Math.min(1, current / target) * 100)}%`;
      li.querySelector('.requirement__progress').textContent = progressText(cond, Math.min(current, target), target);
    });
  }

  return { el, update };
}
