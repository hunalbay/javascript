import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatMoney, formatDuration, formatNumber } from '../../economy/numbers.js';
import { openModal } from './modal.js';

// "Tekrar hoş geldin" penceresi. Kazanç açılışta zaten eklenmiştir; pencere bilgilendirir.
export function showOfflineModal(host, offline, config, onClose) {
  const t = tr.offline;
  const body = [
    h('p', { class: 'modal__text', text: fill(t.away, { time: formatDuration(offline.elapsed) }) }),
    h('p', { class: 'modal__text', text: t.earned }),
    h('div', { class: 'reward' }, [
      h('span', { class: 'reward__icon', html: icons.coin }),
      h('span', { class: 'reward__amount', text: `+${formatMoney(offline.amount)}` }),
    ]),
    h('p', {
      class: 'modal__note',
      text: fill(t.rule, { pct: formatNumber(config.offline.efficiency * 100, { smallDecimals: 0 }) }),
    }),
    offline.capped
      ? h('p', { class: 'modal__note', text: fill(t.capped, { max: formatDuration(offline.maxSeconds ?? config.offline.maxSeconds) }) })
      : null,
  ];
  return openModal(host, { title: t.title, body, actions: [{ label: t.collect, variant: 'primary' }], onClose });
}
