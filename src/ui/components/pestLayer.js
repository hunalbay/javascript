import { h } from '../dom.js';
import { pestArt, splatArt } from '../../assets/pests/index.js';
import { icons } from '../../assets/icons/index.js';
import { findPestType } from '../../data/pests/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';

const MAX_FLOATERS = 6;
const TAU = Math.PI * 2;

/**
 * Haşerenin sahnedeki konumu (0–1 arası oranlar). Saf fonksiyon: aynı tohum ve zaman
 * her zaman aynı noktayı verir. Haşereler sahnenin alt (zemin) bölümünde dolaşır.
 */
export function pestPosition(seed, t, speed = 1) {
  const p1 = seed * TAU;
  const p2 = seed * 7.13;
  const p3 = seed * 3.71;
  const w = 0.55 * speed;
  const x = 0.5 + 0.3 * Math.sin(w * t + p1) + 0.12 * Math.sin(2.3 * w * t + p2);
  const y = 0.7 + 0.12 * Math.sin(1.7 * w * t + p3) + 0.05 * Math.sin(3.1 * w * t + p1);
  return { x, y };
}

/**
 * Sahne üstündeki haşere katmanı. Haşerelerin listesi oyundan gelir (update);
 * hareket bu katmanın kendi animasyon döngüsüyle çizilir.
 */
export function createPestLayer({ onHit, escapeSeconds = 1.2, now = () => performance.now() }) {
  const field = h('div', { class: 'pests' });
  const fx = h('div', { class: 'pests__fx', 'aria-hidden': 'true' });
  const penalty = h('div', { class: 'pests__penalty', title: tr.pests.penaltyTitle, hidden: true }, [
    h('span', { class: 'pests__penalty-icon', html: pestArt.bocek }),
    h('span', { class: 'pests__penalty-text' }),
  ]);
  const el = h('div', { class: 'pest-layer' }, [field, fx, penalty]);

  const live = new Map(); // id → { el, born, pest, type }
  let frame = null;

  function label(pest, type) {
    return pest.hp > 1 ? fill(tr.pests.hitLeft, { name: type.name, hp: pest.hp }) : fill(tr.pests.hit, { name: type.name });
  }

  function create(pest) {
    const type = findPestType(pest.type);
    const pips = pest.maxHp > 1 ? h('span', { class: 'pest__hp' }) : null;
    const button = h(
      'button',
      { class: `pest pest--${pest.type}`, type: 'button', dataset: { pest: String(pest.id) }, 'aria-label': label(pest, type) },
      [h('span', { class: 'pest__body' }, [h('span', { class: 'pest__art', html: pestArt[pest.type] ?? pestArt.bocek })]), pips],
    );
    const entry = { el: button, born: now() - pest.age * 1000, pest, type, pips, dir: 1 };

    // Dokunmatikte hareketli hedefi kaçırmamak için basma anında vurulur; klavye için click.
    let pointerHit = false;
    button.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      pointerHit = true;
      hit(entry);
    });
    button.addEventListener('click', () => {
      if (pointerHit) {
        pointerHit = false;
        return;
      }
      hit(entry);
    });

    live.set(pest.id, entry);
    field.append(button);
    sync(entry);
    place(entry, now());
  }

  function sync(entry) {
    const { pest, pips } = entry;
    if (pips) {
      pips.replaceChildren(...Array.from({ length: pest.maxHp }, (_, i) => h('i', { class: i < pest.hp ? 'is-full' : '' })));
    }
    entry.el.setAttribute('aria-label', label(pest, entry.type));
  }

  function hit(entry) {
    if (entry.dead) return;
    const result = onHit(entry.pest.id);
    if (!result?.ok) return;
    if (!result.killed) {
      entry.pest = { ...entry.pest, hp: result.hp };
      sync(entry);
      entry.el.classList.remove('is-hit');
      void entry.el.offsetWidth;
      entry.el.classList.add('is-hit');
      return;
    }
    kill(entry, result);
  }

  function kill(entry, result) {
    entry.dead = true;
    live.delete(entry.pest.id);
    const x = entry.el.offsetLeft;
    const y = entry.el.offsetTop;
    entry.el.remove();
    const splat = h('span', { class: 'pest-splat', html: splatArt });
    splat.style.left = `${x}px`;
    splat.style.top = `${y}px`;
    splat.addEventListener('animationend', () => splat.remove(), { once: true });
    fx.append(splat);
    if (result.text) floater(result.text, x, y, false);
    if (result.gemsText) floater(result.gemsText, x, y - 22, true);
  }

  function floater(text, x, y, gem) {
    while (fx.querySelectorAll('.pest-floater').length >= MAX_FLOATERS) fx.querySelector('.pest-floater').remove();
    const el = h('span', { class: `pest-floater${gem ? ' pest-floater--gem' : ''}` }, [
      h('span', { class: 'pest-floater__icon', html: gem ? icons.gem : icons.coin }),
      h('span', { text }),
    ]);
    // Kenardaki haşerede yazı sahneden taşmasın
    const w = fx.clientWidth;
    const left = w > 120 ? Math.min(Math.max(x, 60), w - 60) : x;
    el.style.left = `${left}px`;
    el.style.top = `${Math.max(y, 40)}px`;
    el.addEventListener('animationend', () => el.remove(), { once: true });
    fx.append(el);
  }

  function place(entry, t) {
    const { pest, type } = entry;
    const age = (t - entry.born) / 1000;
    const pos = pestPosition(pest.seed, age, type.speed);
    const ahead = pestPosition(pest.seed, age + 0.05, type.speed);
    const dx = ahead.x - pos.x;
    const dy = ahead.y - pos.y;
    if (Math.abs(dx) > 0.0005) entry.dir = dx > 0 ? 1 : -1;

    // Kaçış: ömrünün sonunda en yakın kenara doğru hızlanarak çıkar
    let x = pos.x;
    const escapeStart = pest.lifetime - escapeSeconds;
    if (age > escapeStart) {
      const e = Math.min(1, (age - escapeStart) / escapeSeconds);
      const side = pos.x < 0.5 ? -1 : 1;
      x += side * e * e * 0.7;
      entry.dir = side;
      entry.el.classList.add('is-escaping');
    }
    const w = field.clientWidth;
    const hgt = field.clientHeight;
    const tilt = Math.max(-25, Math.min(25, (Math.atan2(dy * hgt, Math.abs(dx) * w + 1e-6) * 180) / Math.PI));
    entry.el.style.transform = `translate(${(x * w).toFixed(1)}px, ${(pos.y * hgt).toFixed(1)}px)`;
    entry.el.style.setProperty('--dir', entry.dir);
    entry.el.style.setProperty('--tilt', `${(tilt * entry.dir).toFixed(1)}deg`);
  }

  function animate() {
    const t = now();
    for (const entry of live.values()) place(entry, t);
    frame = live.size && typeof requestAnimationFrame === 'function' ? requestAnimationFrame(animate) : null;
  }

  /**
   * @param pests       game.pests
   * @param multiplier  game.pestIncomeMultiplier()
   * @param visible     sahne oynanabilir aşamayı mı gösteriyor
   */
  function update(pests, multiplier, visible = true) {
    el.hidden = !visible;
    const ids = new Set(pests.map((p) => p.id));
    for (const [id, entry] of live) {
      if (!ids.has(id)) {
        live.delete(id);
        entry.el.remove();
      }
    }
    for (const pest of pests) {
      const entry = live.get(pest.id);
      if (!entry) create(pest);
      else if (entry.pest.hp !== pest.hp) {
        entry.pest = pest;
        sync(entry);
      }
    }
    const percent = Math.round((1 - multiplier) * 100);
    penalty.hidden = percent <= 0;
    const text = fill(tr.pests.penalty, { percent });
    const textEl = penalty.lastElementChild;
    if (textEl.textContent !== text) textEl.textContent = text;
    if (live.size && frame == null && typeof requestAnimationFrame === 'function') frame = requestAnimationFrame(animate);
  }

  return { el, update, live };
}
