import { describe, it, expect } from 'vitest';
import { simulate } from '../tools/balance.js';

// Denge koruması: ekonomi değerleri değişirse hedef tempo bozulmasın.
// Ölçüm: sade oyuncu (günde 20 dk, reklamsız, haşeresiz, elmassız) Köy'ü 1. gün akşamı bitirir;
// her şeyi kullanan örnek oyuncu ilk gün bitirir.
const HOUR = 3_600_000;

describe('Köy temposu', () => {
  it('sade oyuncu İlçe\'yi 1. günün akşam oturumunda açar (3 tık/sn)', () => {
    const r = simulate({ profile: 'sade' });
    expect(r.finishedAt).not.toBeNull();
    expect(r.finishedAt).toBeGreaterThanOrEqual(20 * HOUR);
    expect(r.finishedAt).toBeLessThan(20 * HOUR + 10 * 60_000);
    expect(r.activeMinutes).toBeGreaterThanOrEqual(10);
  });

  it('hızlı tıklayan sade oyuncu da ilk oturumda bitiremez (5 tık/sn)', () => {
    const r = simulate({ profile: 'sade', clicksPerSecond: 5 });
    expect(r.finishedAt).toBeGreaterThanOrEqual(20 * HOUR);
  });

  it('yavaş sade oyuncu en geç 2. gün sabahı bitirir (2 tık/sn)', () => {
    const r = simulate({ profile: 'sade', clicksPerSecond: 2 });
    expect(r.finishedAt).toBeLessThanOrEqual(32 * HOUR + 10 * 60_000);
  });

  it('reklam, haşere ve marketi kullanan örnek oyuncu ilk gün bitirir', () => {
    const r = simulate({ profile: 'ref' });
    expect(r.finishedAt).toBeLessThan(24 * HOUR);
  });

  it('günde 10 dk oynayan, reklam izlemeyen oyuncu 1,5–7 günde bitirir', () => {
    const r = simulate({ profile: 'casual', days: 10 });
    const days = r.finishedAt / (24 * HOUR);
    expect(days).toBeGreaterThan(1.5);
    expect(days).toBeLessThan(7);
  });

  it('ilk oturumda bütün Köy birimleri (Ağa hariç) açılır: hızlı başlangıç', () => {
    const r = simulate({ profile: 'sade' });
    const firstSession = r.events.filter((e) => e.at < 8 * HOUR + 10 * 60_000).map((e) => e.text);
    for (const name of ['Irgatlar', 'Çiftçiler', 'Eşekler', 'Atlar', 'Öküz Arabaları']) {
      expect(firstSession).toContain(`ilk birim: ${name}`);
    }
  });
});
