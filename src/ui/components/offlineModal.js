import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatMoney, formatDuration, formatNumber } from '../../economy/numbers.js';
import { openModal } from './modal.js';

const pct = (x) => formatNumber(x * 100, { smallDecimals: 0 });

/** Uzakta kalınan süreye uygun esprili cümle (süreye göre sabit seçilir). */
export function offlineQuip(elapsed) {
  const tiers = tr.offline.quips;
  let list = tiers[0][1];
  for (const [min, lines] of tiers) if (elapsed >= min) list = lines;
  return list[Math.floor(elapsed / 60) % list.length];
}

// "Tekrar hoş geldin" penceresi. Kazanç açılışta zaten eklenmiştir; pencere bilgilendirir.
export function showOfflineModal(host, offline, config, onClose, { onAd = null } = {}) {
  const t = tr.offline;
  const o = config.offline;
  const body = [
    h('p', { class: 'modal__text offline__quip', text: offlineQuip(offline.elapsed) }),
    h('p', { class: 'modal__text', text: fill(t.away, { time: formatDuration(offline.elapsed) }) }),
    h('p', { class: 'modal__text', text: t.earned }),
    h('div', { class: 'reward' }, [
      h('span', { class: 'reward__icon', html: icons.coin }),
      h('span', { class: 'reward__amount', text: `+${formatMoney(offline.amount)}` }),
    ]),
    h('p', {
      class: 'modal__note',
      text: fill(t.rule, {
        full: formatDuration(offline.fullSeconds ?? o.fullSeconds),
        reduced: pct(o.reducedEfficiency),
        avg: pct(offline.average ?? 1),
      }),
    }),
    offline.pestGroups ? h('p', { class: 'modal__note offline__warn', text: fill(t.pests, { n: offline.pestGroups }) }) : null,
    offline.disorder ? h('p', { class: 'modal__note offline__warn', text: t.disorder }) : null,
    offline.atFloor ? h('p', { class: 'modal__note', text: fill(t.floor, { floor: pct(o.floor) }) }) : null,
    offline.stopped ? h('p', { class: 'modal__note offline__warn', text: t.stopped }) : null,
  ];
  const [first] = config.offline.adMultipliers ?? [];
  if (onAd && first && o.adMaxSeconds > 0) body.push(h('p', { class: 'modal__note offline__adnote', text: fill(t.adNote, { time: formatDuration(o.adMaxSeconds) }) }));
  const actions = [{ label: t.collect, variant: onAd && first ? 'ghost' : 'primary' }];
  // Reklamla katlama: pencere kapanmadan reklam penceresine geçilir (onClose çağrılmaz, akışı onAd sürdürür)
  if (onAd && first) actions.push({ label: fill(t.adButton, { mult: first }), variant: 'primary', keepOpen: true, onClick: () => onAd(1, first) });
  return openModal(host, { title: t.title, body, actions, onClose });
}
