import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { sceneFor } from '../../assets/scenes/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';

const SWIPE_MIN_PX = 50;
const ARROW_LEFT =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARROW_RIGHT =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/**
 * Aşama sahnesi: canlı görsel, aşama adı, önceki/sonraki okları, aşama noktaları.
 * Sahne yatay kaydırmayla (dokunma/fare) da değiştirilebilir.
 * Sahnedeki data-requires katmanları, oyuncu o birime sahip olunca görünür.
 */
export function createStageScene({ onNavigate }) {
  const art = h('div', { class: 'scene__art' });
  const lockLayer = h('div', { class: 'scene__lock', html: icons.lock });
  const name = h('h1', { class: 'scene__name' });
  const subtitle = h('p', { class: 'scene__subtitle' });
  const dots = h('div', { class: 'scene__dots', 'aria-hidden': 'true' });
  const position = h('span', { class: 'visually-hidden' });

  const prev = h('button', { class: 'scene__arrow scene__arrow--prev', type: 'button', 'aria-label': tr.stages.prev, html: ARROW_LEFT });
  const next = h('button', { class: 'scene__arrow scene__arrow--next', type: 'button', 'aria-label': tr.stages.next, html: ARROW_RIGHT });
  // Başka aşamada haşere/haberci varsa o yöndeki okta işaret
  const alertBadge = (btn) => {
    const badge = h('span', { class: 'scene__alert', hidden: true });
    btn.append(badge);
    return badge;
  };
  const prevAlert = alertBadge(prev);
  const nextAlert = alertBadge(next);

  const el = h('section', { class: 'scene', 'aria-roledescription': 'aşama', title: tr.stages.swipeHint }, [
    art,
    lockLayer,
    h('div', { class: 'scene__label' }, [name, subtitle, position]),
    dots,
    prev,
    next,
  ]);

  let renderedStage = null;
  let current = { viewable: [], index: 0 };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  function go(delta) {
    const target = current.viewable[current.index + delta];
    if (target) onNavigate(target.stage.id);
  }

  // Kaydırma: yatay hareket SWIPE_MIN_PX'i geçerse aşama değişir; dikey kaydırma engellenmez.
  let startX = null;
  let startY = null;
  art.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    startY = e.clientY;
  });
  const end = (e) => {
    if (startX == null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  };
  art.addEventListener('pointerup', end);
  art.addEventListener('pointercancel', () => (startX = null));

  /**
   * @param statuses  game.stageStatuses()
   * @param currentId görüntülenen aşama
   * @param units     state.units (sahne katmanları için)
   * @param alerts    game.stageAlerts(): { [stageId]: { pests, offer } }
   */
  function update(statuses, currentId, units, alerts = {}) {
    const viewable = statuses.filter((s) => s.viewable);
    const index = viewable.findIndex((s) => s.stage.id === currentId);
    const st = viewable[index] ?? viewable[0];
    current = { viewable, index: Math.max(0, index) };

    if (renderedStage !== st.stage.id) {
      renderedStage = st.stage.id;
      art.innerHTML = sceneFor(st.stage.id, st.index);
      el.classList.remove('is-entering');
      void el.offsetWidth;
      el.classList.add('is-entering');
      name.textContent = st.stage.name;
      subtitle.textContent = st.stage.subtitle;
      position.textContent = fill(tr.stages.position, { n: st.index + 1, total: statuses.length });
    }

    el.classList.toggle('is-locked', !st.unlocked);
    el.classList.toggle('is-soon', st.unlocked && !st.playable);
    lockLayer.hidden = st.unlocked;

    for (const layer of art.querySelectorAll('[data-requires]')) {
      layer.classList.toggle('is-owned', (units[layer.dataset.requires] ?? 0) > 0);
    }

    prev.disabled = current.index <= 0;
    next.disabled = current.index >= viewable.length - 1;

    // Noktalar: her aşama için bir nokta; açık/kilitli/görüntülenen
    if (dots.childElementCount !== statuses.length) {
      dots.replaceChildren(...statuses.map(() => h('span', { class: 'scene__dot' })));
    }
    statuses.forEach((s, i) => {
      const dot = dots.children[i];
      dot.classList.toggle('is-unlocked', s.unlocked);
      dot.classList.toggle('is-current', s.stage.id === st.stage.id);
      const a = s.stage.id === st.stage.id ? null : alerts[s.stage.id];
      dot.classList.toggle('is-pest', !!a?.pests);
      dot.classList.toggle('is-offer', !!a?.offer);
    });

    // Oklar: o yönde haşere/haberci olan aşama varsa işaret (haberci önceliklidir)
    const side = (list) => {
      const found = list.map((s) => alerts[s.stage.id]).filter((a) => a && (a.pests || a.offer));
      if (!found.length) return null;
      return found.some((a) => a.offer) ? 'offer' : 'pest';
    };
    const setAlert = (badge, btn, kind, label) => {
      badge.hidden = !kind;
      badge.className = `scene__alert${kind ? ` scene__alert--${kind}` : ''}`;
      btn.setAttribute('aria-label', kind ? `${label} · ${kind === 'offer' ? tr.stages.alertOffer : tr.stages.alertPests}` : label);
    };
    setAlert(prevAlert, prev, side(viewable.slice(0, current.index)), tr.stages.prev);
    setAlert(nextAlert, next, side(viewable.slice(current.index + 1)), tr.stages.next);
  }

  return { el, update };
}
