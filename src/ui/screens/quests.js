import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatMoney } from '../../economy/numbers.js';
import { questTotals } from '../../economy/quests.js';
import { conditionText, progressText } from '../conditionText.js';
import { screenHeader } from './index.js';
import { createAchievementsPanel } from '../components/achievementsPanel.js';

const setText = (n, t) => n.textContent !== t && (n.textContent = t);

function createQuestRow(entry, onClaim) {
  const { quest } = entry;
  const t = tr.screens.quests;
  const fillBar = h('span', { class: 'progress__fill' });
  const progress = h('span', { class: 'quest__progress' });
  const claim = h('button', {
    class: 'btn btn--primary quest__claim',
    type: 'button',
    text: tr.screens.quests.claim,
    onClick: () => onClaim(quest.id),
  });
  const el = h('article', { class: `quest${entry.repeat ? ' quest--repeat' : ''}`, dataset: { quest: quest.id } }, [
    h('span', { class: 'quest__icon', html: icons.gift }),
    h('div', { class: 'quest__body' }, [
      h('h3', { class: 'quest__title' }, [quest.title, entry.repeat ? h('span', { class: 'chip quest__repeat', text: t.repeat }) : null]),
      h('p', { class: 'quest__goal', text: conditionText(quest.goal) }),
      h('div', { class: 'progress' }, [fillBar]),
      h('div', { class: 'quest__foot' }, [
        progress,
        h('span', { class: 'quest__reward' }, [
          h('span', { class: 'quest__coin', html: icons.coin }),
          `+${formatMoney(quest.reward.money)}`,
        ]),
        quest.reward.gems
          ? h('span', { class: 'quest__reward quest__reward--gem' }, [
              h('span', { class: 'quest__coin', html: icons.gem }),
              `+${quest.reward.gems}`,
            ])
          : null,
      ]),
    ]),
    claim,
  ]);

  function update(e) {
    el.classList.toggle('is-complete', e.complete);
    fillBar.style.width = `${Math.round((e.current / e.target) * 100)}%`;
    setText(progress, progressText(quest.goal, e.current, e.target));
    claim.disabled = !e.complete;
  }
  update(entry);
  return { el, update };
}

export function createQuestsScreen({ game, onClaim }) {
  const t = tr.screens.quests;
  const summary = h('p', { class: 'screen__subtitle quests__summary' });
  const list = h('div', { class: 'quest-list' });
  let allDoneText;
  const allDone = h('div', { class: 'empty-state', hidden: true }, [
    h('span', { class: 'empty-state__icon', html: icons.check }),
    (allDoneText = h('p', { class: 'empty-state__text', text: t.allDone })),
  ]);
  const repeatHint = h('p', { class: 'screen__subtitle quests__repeat-hint', text: t.repeatHint, hidden: true });
  const achievements = createAchievementsPanel({ game });
  let rows = new Map();
  let key = '';

  function update() {
    const active = game.activeQuests();
    const nextKey = active.map((e) => `${e.quest.id}${e.repeat ? '*' : ''}`).join('|');
    if (nextKey !== key) {
      // Aktif görev kümesi değişti (ödül alındı): listeyi yeniden kur
      key = nextKey;
      rows = new Map(active.map((e) => [e.quest.id, createQuestRow(e, onClaim)]));
      list.replaceChildren(...[...rows.values()].map((r) => r.el));
    } else {
      for (const e of active) rows.get(e.quest.id).update(e);
    }
    allDone.hidden = active.length > 0;
    const repeats = game.state.prestige.resets > 0;
    setText(allDoneText, repeats ? t.allDoneRun : t.allDone);
    repeatHint.hidden = !repeats;
    const { claimed, total } = questTotals(game.state);
    setText(summary, fill(t.progress, { done: claimed, total }));
    achievements.update();
  }

  update();
  return { nodes: [screenHeader(t.title, t.subtitle), summary, repeatHint, list, allDone, achievements.el], update, achievements };
}
