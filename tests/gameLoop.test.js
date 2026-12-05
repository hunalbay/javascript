import { describe, it, expect, vi } from 'vitest';
import { createGameLoop } from '../src/core/gameLoop.js';

// Sahte saat ve kare zamanlayıcısı: döngüyü tarayıcı olmadan adım adım sürer.
function harness({ renderIntervalMs = 100 } = {}) {
  let time = 0;
  let pending = null;
  const update = vi.fn();
  const render = vi.fn();
  const loop = createGameLoop({
    update,
    render,
    renderIntervalMs,
    now: () => time,
    requestFrame: (cb) => {
      pending = cb;
      return 1;
    },
    cancelFrame: () => {
      pending = null;
    },
  });
  const advance = (ms) => {
    time += ms;
    const cb = pending;
    pending = null;
    cb?.();
  };
  return { loop, update, render, advance, hasPending: () => pending != null };
}

describe('oyun döngüsü', () => {
  it('her karede geçen gerçek süreyi saniye olarak verir', () => {
    const { loop, update, advance } = harness();
    loop.start();
    advance(16);
    advance(34);
    expect(update.mock.calls.map(([dt]) => dt)).toEqual([0.016, 0.034]);
  });

  it('arayüzü hesaplamadan ayrı, en fazla belirtilen aralıkla yeniler', () => {
    const { loop, render, update, advance } = harness({ renderIntervalMs: 100 });
    loop.start();
    for (let i = 0; i < 30; i++) advance(10); // 300 ms, 30 kare
    expect(update).toHaveBeenCalledTimes(30);
    expect(render.mock.calls.length).toBeGreaterThanOrEqual(3);
    expect(render.mock.calls.length).toBeLessThanOrEqual(4);
  });

  it('sekme arka plandan dönünce aradaki süreyi tek karede ekler', () => {
    const { loop, update, advance } = harness();
    loop.start();
    advance(16);
    advance(5 * 60 * 1000); // 5 dakika kare gelmedi
    expect(update).toHaveBeenLastCalledWith(300.0);
  });

  it('durdurulunca güncelleme yapmaz; tekrar başlatınca aradaki süreyi saymaz', () => {
    const { loop, update, advance, hasPending } = harness();
    loop.start();
    advance(16);
    loop.stop();
    expect(hasPending()).toBe(false);
    expect(loop.running).toBe(false);
    loop.start();
    advance(20);
    expect(update).toHaveBeenLastCalledWith(0.02);
  });

  it('start iki kez çağrılsa da tek döngü çalışır', () => {
    const { loop, update, advance } = harness();
    loop.start();
    loop.start();
    advance(10);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('renderNow arayüzü hemen yeniler', () => {
    const { loop, render } = harness();
    loop.renderNow();
    expect(render).toHaveBeenCalledTimes(1);
  });
});
