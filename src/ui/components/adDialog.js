import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatDuration, formatNumber } from '../../economy/numbers.js';
import { openModal } from './modal.js';

// Reklam yerine gösterilen TEST SİMÜLASYONU penceresi. Gerçek reklam SDK'sı yoktur.
export function showAdDialog(host, config, onConfirm) {
  const { durationSeconds, multiplier, maxSeconds } = config.adBoost;
  const minutes = durationSeconds / 60;
  return openModal(host, {
    title: tr.ad.dialogTitle,
    body: [
      h('div', { class: 'ad-dialog__badge' }, [h('span', { class: 'ad-dialog__icon', html: icons.ad }), tr.ad.testTag]),
      h('p', { class: 'modal__text ad-dialog__warning', text: tr.ad.dialogText }),
      h('p', { class: 'modal__text', text: fill(tr.ad.dialogReward, { minutes, mult: formatNumber(multiplier) }) }),
      h('p', { class: 'modal__note', text: fill(tr.ad.dialogStack, { max: formatDuration(maxSeconds) }) }),
    ],
    actions: [
      { label: tr.ad.cancel, variant: 'ghost' },
      { label: tr.ad.confirm, variant: 'primary', onClick: onConfirm },
    ],
  });
}
