// Zaman farkına dayalı oyun döngüsü.
// - Gelir her karede gerçek geçen süreye göre hesaplanır (kare hızından bağımsız).
// - Monoton saat (performance.now) kullanılır: sistem saatini değiştirmek döngüyü etkilemez.
// - Sekme arka plandayken tarayıcı kareleri durdurur; geri dönüldüğünde aradaki süre
//   ilk karede tek seferde eklenir. (Sayfa kapalıyken geçen süre 4. adımdaki
//   çevrimdışı kazanç sistemine aittir.)
// - Arayüz, hesaplamadan ayrı olarak en fazla `renderIntervalMs` aralıkla yenilenir.
export function createGameLoop({
  update,
  render,
  renderIntervalMs = 100,
  now = () => performance.now(),
  requestFrame = (cb) => requestAnimationFrame(cb),
  cancelFrame = (id) => cancelAnimationFrame(id),
}) {
  let last = 0;
  let lastRender = -Infinity;
  let handle = null;
  let running = false;

  function frame() {
    if (!running) return;
    const t = now();
    const dt = (t - last) / 1000;
    last = t;
    if (dt > 0) update(dt);
    if (t - lastRender >= renderIntervalMs) {
      lastRender = t;
      render();
    }
    handle = requestFrame(frame);
  }

  return {
    get running() {
      return running;
    },
    start() {
      if (running) return;
      running = true;
      last = now();
      lastRender = -Infinity;
      handle = requestFrame(frame);
    },
    stop() {
      running = false;
      if (handle != null) cancelFrame(handle);
      handle = null;
    },
    // Bir sonraki kareyi beklemeden arayüzü hemen yenile (ör. tıklamadan sonra).
    renderNow() {
      lastRender = now();
      render();
    },
  };
}
