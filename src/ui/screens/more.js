import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatDuration } from '../../economy/numbers.js';
import { createInitialState } from '../../core/state.js';
import { exportSave, importSave } from '../../systems/save.js';
import { openModal } from '../components/modal.js';
import { screenHeader } from './index.js';
import { createMarketPanel } from '../components/marketPanel.js';
import { createGiftPanel } from '../components/giftPanel.js';
import { createDailyCard } from '../components/dailyCard.js';
import { createAdminTuningPanel } from '../components/adminTuningPanel.js';
import { createAdminOfferPanel } from '../components/adminOfferPanel.js';

const section = (title, hint, children) =>
  h('section', { class: 'card' }, [
    h('h2', { class: 'card__title', text: title }),
    hint ? h('p', { class: 'card__hint', text: hint }) : null,
    ...children,
  ]);

/**
 * Daha Fazla ekranı: elmas marketi, kayıt durumu, dışa/içe aktarma, sıfırlama.
 * session: { game, openDaily(), saveNow(), lastSavedAt(), replaceState(state), buyShopItem(id), redeemGift(code), modalHost, now() }
 */
export function createMoreScreen(session) {
  const t = tr.screens.more;

  // — Kayıt durumu —
  const lastSaved = h('p', { class: 'card__status', 'aria-live': 'polite' });
  const saveFeedback = h('span', { class: 'card__feedback', 'aria-live': 'polite' });
  const saveBtn = h('button', {
    class: 'btn btn--primary',
    type: 'button',
    text: t.saveNow,
    onClick: () => {
      const r = session.saveNow();
      flash(saveFeedback, r.ok ? t.saved : t.saveFailed, !r.ok);
      update();
    },
  });

  // — Dışa aktar —
  const exportBox = h('textarea', { class: 'code-box', readonly: true, rows: 3, 'aria-label': t.exportTitle, hidden: true });
  const exportFeedback = h('span', { class: 'card__feedback', 'aria-live': 'polite' });
  const copyBtn = h('button', {
    class: 'btn btn--ghost',
    type: 'button',
    text: t.copy,
    hidden: true,
    onClick: async () => {
      exportBox.select();
      try {
        await navigator.clipboard.writeText(exportBox.value);
      } catch {
        document.execCommand?.('copy');
      }
      flash(exportFeedback, t.copied);
    },
  });
  const exportBtn = h('button', {
    class: 'btn btn--primary',
    type: 'button',
    text: t.exportButton,
    onClick: () => {
      session.saveNow();
      exportBox.value = exportSave(session.game.state, session.now());
      exportBox.hidden = false;
      copyBtn.hidden = false;
      exportBox.select();
    },
  });

  // — İçe aktar —
  const importBox = h('textarea', { class: 'code-box', rows: 3, placeholder: t.importPlaceholder, 'aria-label': t.importTitle });
  const importFeedback = h('span', { class: 'card__feedback', 'aria-live': 'polite' });
  const importBtn = h('button', {
    class: 'btn btn--primary',
    type: 'button',
    text: t.importButton,
    onClick: () => {
      try {
        const state = importSave(importBox.value, { now: session.now() });
        session.replaceState(state);
        importBox.value = '';
        flash(importFeedback, t.imported);
      } catch (err) {
        flash(importFeedback, err.message, true);
      }
    },
  });

  // — Sıfırla —
  const resetBtn = h('button', {
    class: 'btn btn--danger',
    type: 'button',
    text: t.resetButton,
    onClick: () =>
      openModal(session.modalHost, {
        title: t.resetConfirmTitle,
        body: [h('p', { class: 'modal__text', text: t.resetConfirmText })],
        actions: [
          { label: t.cancel, variant: 'ghost' },
          { label: t.resetConfirm, variant: 'danger', onClick: () => session.replaceState(createInitialState(session.now())) },
        ],
      }),
  });

  const market = createMarketPanel({ game: session.game, onBuy: (id) => session.buyShopItem(id) });

  const gift = createGiftPanel({ game: session.game, redeem: (code) => session.redeemGift(code) });

  const daily = createDailyCard({ game: session.game, onOpen: () => session.openDaily?.() });

  const tuning = createAdminTuningPanel({ game: session.game, onChange: () => session.saveNow() });
  const offerAdmin = createAdminOfferPanel({ game: session.game, onChange: () => session.saveNow() });

  const nodes = [
    screenHeader(t.title),
    daily.el,
    market.el,
    gift.el,
    tuning.el,
    offerAdmin.el,
    section(t.saveSection, t.saveHint, [lastSaved, h('div', { class: 'card__row' }, [saveBtn, saveFeedback])]),
    section(t.exportTitle, t.exportHint, [exportBox, h('div', { class: 'card__row' }, [exportBtn, copyBtn, exportFeedback])]),
    section(t.importTitle, t.importHint, [importBox, h('div', { class: 'card__row' }, [importBtn, importFeedback])]),
    section(t.resetTitle, t.resetHint, [h('div', { class: 'card__row' }, [resetBtn])]),
  ];

  function update() {
    daily.update();
    tuning.update();
    offerAdmin.update();
    market.update();
    gift.update();
    const at = session.lastSavedAt();
    let text = t.neverSaved;
    if (at) {
      const secs = (session.now() - at) / 1000;
      text = fill(t.lastSaved, { time: secs < 5 ? t.justNow : fill(t.ago, { time: formatDuration(secs) }) });
    }
    if (lastSaved.textContent !== text) lastSaved.textContent = text;
  }

  function flash(node, text, isError = false) {
    node.textContent = text;
    node.classList.toggle('is-error', isError);
    clearTimeout(node._timer);
    node._timer = setTimeout(() => (node.textContent = ''), isError ? 6000 : 2500);
  }

  update();
  return { nodes, update, market, gift, daily, tuning, offerAdmin };
}
