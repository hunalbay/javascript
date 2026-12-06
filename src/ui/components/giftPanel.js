import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';

/**
 * Hediye kodu kartı: oyuncu kodunu gösterir, hediye/yönetici kodu kullanır.
 * @param redeem (code) => Promise<{ ok, message, error? }>
 */
export function createGiftPanel({ game, redeem }) {
  const t = tr.gifts;
  const idValue = h('code', { class: 'gift__id' });
  const copyFeedback = h('span', { class: 'card__feedback', 'aria-live': 'polite' });
  const copyBtn = h('button', {
    class: 'btn btn--ghost',
    type: 'button',
    text: t.copy,
    onClick: async () => {
      try {
        await navigator.clipboard.writeText(game.playerId);
      } catch {
        /* pano yoksa kod zaten ekranda */
      }
      flash(copyFeedback, t.copied);
    },
  });

  const input = h('textarea', { class: 'code-box', rows: 2, placeholder: t.placeholder, 'aria-label': t.title });
  const feedback = h('span', { class: 'card__feedback', 'aria-live': 'polite' });
  const redeemBtn = h('button', {
    class: 'btn btn--primary',
    type: 'button',
    text: t.redeem,
    onClick: async () => {
      if (!input.value.trim()) return;
      redeemBtn.disabled = true;
      feedback.textContent = t.checking;
      feedback.classList.remove('is-error');
      const r = await redeem(input.value);
      redeemBtn.disabled = false;
      if (r.ok) input.value = '';
      flash(feedback, r.message, !r.ok);
    },
  });

  const el = h('section', { class: 'card gift' }, [
    h('h2', { class: 'card__title', text: t.title }),
    h('p', { class: 'card__hint', text: t.hint }),
    h('div', { class: 'gift__player' }, [h('span', { class: 'gift__label', text: t.playerId }), idValue, copyBtn, copyFeedback]),
    input,
    h('div', { class: 'card__row' }, [redeemBtn, feedback]),
  ]);

  function flash(node, text, isError = false) {
    node.textContent = text;
    node.classList.toggle('is-error', isError);
    clearTimeout(node._timer);
    node._timer = setTimeout(() => (node.textContent = ''), isError ? 6000 : 3500);
  }

  function update() {
    if (idValue.textContent !== game.playerId) idValue.textContent = game.playerId;
  }

  update();
  return { el, update, input, redeemBtn, feedback };
}

/** Kod doğrulama + uygulama akışı (arayüzden bağımsız, test edilebilir). */
export async function redeemGiftCode(game, code, { verify, publicKey }) {
  const t = tr.gifts;
  try {
    const payload = await verify(code, publicKey);
    const r = game.redeemGift(payload);
    if (!r.ok) return { ok: false, message: { player: t.wrongPlayer, expired: t.expired }[r.reason] ?? t.used };
    const added = r.label ? fill(t.gemsAddedLabel, { gems: r.gems, label: r.label }) : fill(t.gemsAdded, { gems: r.gems });
    return { ok: true, ...r, message: r.type === 'admin' ? t.adminOn : added };
  } catch (err) {
    return { ok: false, message: err.message };
  }
}
