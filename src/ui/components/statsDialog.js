import { h } from '../dom.js';
import { openModal } from './modal.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatMoney, formatRate, formatNumber, formatDuration } from '../../economy/numbers.js';

const count = (n) => formatNumber(n, { smallDecimals: 0 });

/** İstatistikler penceresi: oyuncunun genel ilerlemesi. */
export function showStatsDialog(host, game, nowMs = Date.now()) {
  const t = tr.statsDialog;
  const { state } = game;
  const s = state.stats;
  const rows = [
    [t.rows.totalEarned, formatMoney(state.totalEarned)],
    [t.rows.perSecond, `${formatRate(game.incomePerSecond())} ${tr.hud.perSecond}`],
    [t.rows.clicks, count(s.clicks)],
    [t.rows.clickEarned, formatMoney(s.clickEarned)],
    [t.rows.unitsBought, count(s.unitsBought)],
    [t.rows.upgrades, count(state.upgrades.length)],
    [t.rows.quests, count(s.questsClaimed)],
    [t.rows.pests, count(s.pestsCleared)],
    [t.rows.incidents, count(s.incidentsResolved + s.incidentsAutoResolved)],
    [t.rows.ads, count(s.adsWatched)],
    [t.rows.gemsEarned, count(s.gemsEarned + s.gemsGifted)],
    [t.rows.gemsSpent, count(s.gemsSpent)],
    [t.rows.offline, formatMoney(s.offlineEarned)],
    [t.rows.playTime, fill(t.ago, { time: formatDuration(Math.max(0, (nowMs - state.createdAt) / 1000)) })],
  ];
  return openModal(host, {
    title: t.title,
    body: [
      h(
        'dl',
        { class: 'stats-list' },
        rows.flatMap(([k, v]) => [h('dt', { text: k }), h('dd', { text: v })]),
      ),
    ],
    actions: [{ label: tr.dialog.close }],
  });
}
