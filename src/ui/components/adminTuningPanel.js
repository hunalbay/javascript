import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { TUNING_LIMITS } from '../../economy/pests.js';
import { pestsForStage } from '../../data/pests/index.js';

const pct = (x) => `%${Math.round(x * 100)}`;
const setText = (n, t) => n.textContent !== t && (n.textContent = t);

/**
 * Yönetici ayarları (yalnızca yönetici kodu kullanılmışsa görünür): haşere altını, elmas şansı, sıklığı.
 * Değerler çarpandır (1 = varsayılan) ve yalnızca bu oyuncunun kaydına yazılır.
 */
export function createAdminTuningPanel({ game, onChange }) {
  const t = tr.adminTuning;
  const rows = ['gold', 'gemChance', 'frequency'].map((key) => {
    const lim = TUNING_LIMITS[key];
    const value = h('output', { class: 'tuning__value' });
    const input = h('input', {
      class: 'tuning__range',
      type: 'range',
      min: String(lim.min),
      max: String(lim.max),
      step: String(lim.step),
      'aria-label': t[key],
      dataset: { tuning: key },
    });
    input.addEventListener('input', () => {
      game.setPestTuning(key, Number(input.value));
      onChange();
      update();
    });
    const el = h('label', { class: 'tuning__row' }, [
      h('span', { class: 'tuning__head' }, [h('span', { class: 'tuning__name', text: t[key] }), value]),
      input,
    ]);
    return { key, el, input, value };
  });
  const summary = h('p', { class: 'card__hint tuning__summary' });
  const reset = h('button', {
    class: 'btn btn--ghost',
    type: 'button',
    text: t.reset,
    onClick: () => {
      game.resetPestTuning();
      onChange();
      update();
    },
  });
  const el = h('section', { class: 'card tuning', hidden: true }, [
    h('h2', { class: 'card__title', text: t.title }),
    h('p', { class: 'card__hint', text: t.hint }),
    ...rows.map((r) => r.el),
    summary,
    h('div', { class: 'card__row' }, [reset]),
  ]);

  function update() {
    const { state } = game;
    el.hidden = !state.admin.infiniteGems;
    if (el.hidden) return;
    const mine = state.admin.tuning ?? {};
    for (const r of rows) {
      const v = mine[r.key] ?? 1;
      if (document.activeElement !== r.input) r.input.value = String(v);
      setText(r.value, `×${(Math.round(v * 100) / 100).toLocaleString('tr-TR')}`);
    }
    // Bu aşamadaki gerçek olasılıklar ve sıklık
    const tune = game.pestTuning();
    const parts = [];
    for (const p of pestsForStage(state.stages.current)) {
      if (p.reward?.gems) parts.push(fill(t.chanceOf, { name: p.name, pct: pct(Math.min(1, (p.reward.gemChance ?? 1) * tune.gemChance)) }));
      if (p.swarmBonus) parts.push(fill(t.chanceSwarm, { name: p.name, pct: pct(Math.min(1, p.swarmBonus.gemChance * tune.gemChance)) }));
    }
    const [a, b] = game.config.pests.spawnDelaySeconds;
    const every = fill(t.every, { min: Math.round(a / tune.frequency), max: Math.round(b / tune.frequency) });
    setText(summary, [every, ...parts].join(' · '));
  }

  update();
  return { el, update };
}
