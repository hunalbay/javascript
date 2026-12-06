import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { openModal } from './modal.js';

// Günlük ödül penceresi: 7 günlük takvim, bugünün kutusu vurgulu; alınabiliyorsa "Ödülü al".
const rewardCell = (reward, i, st) => {
  const t = tr.daily;
  const parts = [];
  if (reward.gems) parts.push(h('span', { class: 'daily__gain' }, [h('span', { class: 'daily__icon', html: icons.gem }), `+${reward.gems}`]));
  if (reward.incomeSeconds) {
    parts.push(h('span', { class: 'daily__gain' }, [h('span', { class: 'daily__icon', html: icons.coin }), fill(t.income, { minutes: reward.incomeSeconds / 60 })]));
  }
  const pos = st.day % st.rewards.length;
  const state = i < pos || (i === pos && !st.available) ? 'is-done' : i === pos ? 'is-today' : '';
  return h('div', { class: `daily__cell ${state}`.trim(), dataset: { day: String(i + 1) } }, [
    h('span', { class: 'daily__day', text: fill(t.day, { n: i + 1 }) }),
    ...parts,
    state === 'is-done' ? h('span', { class: 'daily__check', html: icons.check }) : null,
  ]);
};

/** onClaim(): ödülü verir ve sonucu döner. onClose: pencere kapanınca (açılış zinciri için). */
export function showDailyDialog(host, { game, onClaim, onClose }) {
  const t = tr.daily;
  const st = game.dailyStatus();
  const body = [
    h('p', { class: 'modal__text', text: t.lead }),
    h('div', { class: 'daily__grid' }, st.rewards.map((r, i) => rewardCell(r, i, st))),
    h('p', { class: 'modal__note daily__streak', text: fill(t.streak, { n: st.available ? st.streak : st.day + 1 }) }),
  ];
  const actions = st.available ? [{ label: t.claim, variant: 'primary', onClick: () => onClaim() }] : [{ label: t.claimed, variant: 'ghost' }];
  const modal = openModal(host, { title: t.title, body, actions, onClose });
  modal.el.classList.add('modal-backdrop--daily');
  return modal;
}
