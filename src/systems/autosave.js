// Otomatik kayıt: belirli aralıkla, sekme gizlenince ve sayfa kapanırken.
export function startAutosave({
  game,
  saveStore,
  intervalMs,
  now = () => Date.now(),
  win = globalThis.window,
  doc = globalThis.document,
  onSave = () => {},
}) {
  const saveNow = () => {
    const result = saveStore.save(game.state, now());
    onSave(result);
    return result;
  };

  const timer = setInterval(saveNow, intervalMs);
  const onVisibility = () => {
    if (doc.visibilityState === 'hidden') saveNow();
  };
  doc?.addEventListener('visibilitychange', onVisibility);
  win?.addEventListener('pagehide', saveNow);
  win?.addEventListener('beforeunload', saveNow);

  return {
    saveNow,
    stop() {
      clearInterval(timer);
      doc?.removeEventListener('visibilitychange', onVisibility);
      win?.removeEventListener('pagehide', saveNow);
      win?.removeEventListener('beforeunload', saveNow);
    },
  };
}
