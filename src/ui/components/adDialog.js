import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatDuration, formatNumber } from '../../economy/numbers.js';
import { openModal } from './modal.js';

// Reklam yerine gösterilen TEST SİMÜLASYONU penceresi. Gerçek reklam SDK'sı yoktur.
// mode: 'spin' (çark döner), 'extend' (süre uzar, çarpan korunur), 'respin' (çark yeniden döner)
export function showAdDialog(host, config, onConfirm, { mode = 'spin', mult = config.adBoost.multiplier, amount = '', offerMinutes = config.offer.rewardSeconds / 60, onCancel } = {}) {
  const { durationSeconds, maxSeconds, wheel } = config.adBoost;
  const minutes = durationSeconds / 60;
  const rewardText = {
    spin: fill(tr.ad.dialogReward, { minutes, min: formatNumber(Math.min(...wheel)), max: formatNumber(Math.max(...wheel)) }),
    extend: fill(tr.ad.dialogExtend, { minutes, mult: formatNumber(mult) }),
    respin: tr.ad.dialogRespin,
    offer: fill(tr.offer.dialogReward, { minutes: formatNumber(offerMinutes), amount }),
    offline: fill(tr.offline.adReward, { mult: formatNumber(mult), amount }),
  }[mode];
  let confirmed = false;
  return openModal(host, {
    title: tr.ad.dialogTitle,
    body: [
      h('div', { class: 'ad-dialog__badge' }, [h('span', { class: 'ad-dialog__icon', html: icons.ad }), tr.ad.testTag]),
      h('p', { class: 'modal__text ad-dialog__warning', text: tr.ad.dialogText }),
      h('p', { class: 'modal__text', text: rewardText }),
      mode === 'respin' || mode === 'offer' || mode === 'offline' ? null : h('p', { class: 'modal__note', text: fill(tr.ad.dialogStack, { max: formatDuration(maxSeconds) }) }),
    ],
    actions: [
      { label: tr.ad.cancel, variant: 'ghost' },
      {
        label: tr.ad.confirm,
        variant: 'primary',
        onClick: () => {
          confirmed = true;
          onConfirm();
        },
      },
    ],
    onClose: () => {
      if (!confirmed) onCancel?.();
    },
  });
}
