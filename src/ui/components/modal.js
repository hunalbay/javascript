import { h } from '../dom.js';

/**
 * Oyun alanının içinde açılan pencere. Esc ile kapanır, açılınca ilk düğmeye odaklanır,
 * kapanınca odak önceki elemana döner. Aynı anda tek pencere gösterilir.
 * actions: [{ label, variant: 'primary'|'danger'|'ghost', onClick, keepOpen }]
 */
export function openModal(host, { title, body = [], actions = [], onClose } = {}) {
  host.querySelector('.modal-backdrop')?.remove();
  const previousFocus = document.activeElement;
  const titleId = `modal-title-${Math.random().toString(36).slice(2, 8)}`;

  const buttons = actions.map((a) =>
    h('button', {
      class: `btn btn--${a.variant ?? 'primary'}`,
      type: 'button',
      text: a.label,
      onClick: () => {
        a.onClick?.();
        if (!a.keepOpen) close();
      },
    }),
  );

  const dialog = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId }, [
    h('h2', { class: 'modal__title', id: titleId, text: title }),
    h('div', { class: 'modal__body' }, body),
    buttons.length ? h('div', { class: 'modal__actions' }, buttons) : null,
  ]);
  const backdrop = h('div', { class: 'modal-backdrop' }, [dialog]);

  function onKey(e) {
    if (e.key === 'Escape') close();
  }
  function close() {
    backdrop.remove();
    document.removeEventListener('keydown', onKey);
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    onClose?.();
  }

  document.addEventListener('keydown', onKey);
  host.append(backdrop);
  (buttons[0] ?? dialog).focus?.();
  return { el: backdrop, close };
}
