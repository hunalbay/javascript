import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { formatMoney } from '../../economy/numbers.js';
import { conditionText, progressText } from '../conditionText.js';

const setText = (n, t) => n.textContent !== t && (n.textContent = t);

// Fabrika ekranının üstündeki küçük görev kartı: ilk aktif görevi gösterir.
// Tamamlanınca "Ödülü al" düğmesi çıkar; değilse karta basmak Görevler sekmesini açar.
export function createQuestCard({ onClaim, onOpen }) {
  const t = tr.screens.quests;
  const goal = h('p', { class: 'quest-card__goal' });
  const fillBar = h('span', { class: 'progress__fill' });
  const progress = h('span', { class: 'quest-card__progress' });
  const claimBtn = h('button', { class: 'btn btn--primary quest-card__claim', type: 'button', text: t.claim, hidden: true });
  let currentId = null;
  let label;
  claimBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (currentId) onClaim(currentId);
  });

  const el = h(
    'div',
    { class: 'quest-card', role: 'button', tabindex: '0', 'aria-label': tr.nav.quests },
    [
      h('div', { class: 'quest-card__head' }, [
        (label = h('span', { class: 'quest-card__label', text: t.cardLabel })),
        h('span', { class: 'quest-card__gift', html: icons.gift }),
      ]),
      goal,
      h('div', { class: 'progress' }, [fillBar]),
      h('div', { class: 'quest-card__foot' }, [progress, claimBtn]),
    ],
  );
  el.addEventListener('click', () => onOpen());
  el.addEventListener('keydown', (e) => {
    if (e.target === el && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onOpen();
    }
  });

  function update(active) {
    const q = active[0];
    el.hidden = !q;
    if (!q) return;
    currentId = q.quest.id;
    setText(label, q.repeat ? t.repeatLabel : t.cardLabel);
    setText(goal, conditionText(q.quest.goal));
    fillBar.style.width = `${Math.round((q.current / q.target) * 100)}%`;
    el.classList.toggle('is-complete', q.complete);
    claimBtn.hidden = !q.complete;
    progress.hidden = q.complete;
    setText(progress, progressText(q.quest.goal, q.current, q.target));
    const gems = q.quest.reward.gems ? `, +${q.quest.reward.gems} ${tr.hud.gems}` : '';
    claimBtn.setAttribute('aria-label', `${t.claim}: +${formatMoney(q.quest.reward.money)}${gems}`);
  }

  return { el, update };
}
