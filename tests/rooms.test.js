import { describe, it, expect } from 'vitest';
import { STAGES } from '../src/data/stages/index.js';
import { roomArt } from '../src/assets/rooms/index.js';
import { createUnitRow } from '../src/ui/components/unitRow.js';
import { createGame } from '../src/core/game.js';
import { getUnitViews } from '../src/core/selectors.js';

describe('atölye panelleri', () => {
  it('bütün aşamalardaki her birimin paneli var ve 360×96 SVG', () => {
    for (const stage of STAGES) {
      for (const u of stage.units) expect(roomArt[u.id], `${stage.id}/${u.id}`).toMatch(/^<svg viewBox="0 0 360 96"/);
    }
    expect(Object.keys(roomArt)).toHaveLength(STAGES.reduce((n, s) => n + s.units.length, 0));
  });

  it('animasyon sınıfı, transform özniteliği olan grupta kullanılmaz', () => {
    const conflict = /<g[^>]*transform="[^"]*"[^>]*class="(scene|room)-|<g[^>]*class="(scene|room)-[^"]*"[^>]*transform=/;
    for (const [id, art] of Object.entries(roomArt)) expect(art, id).not.toMatch(conflict);
  });

  it('gradyan/desen kimlikleri paneller arasında çakışmaz', () => {
    const ids = Object.values(roomArt).flatMap((a) => [...a.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of Object.values(roomArt)) {
      for (const [, ref] of a.matchAll(/url\(#([^)]+)\)/g)) expect(ids, ref).toContain(ref);
    }
  });

  it('paneller çizimde hata üretmez (geçerli SVG)', () => {
    for (const [id, art] of Object.entries(roomArt)) {
      const doc = new DOMParser().parseFromString(art, 'image/svg+xml');
      expect(doc.querySelector('parsererror'), id).toBeNull();
      expect(art, id).not.toMatch(/undefined|NaN/);
    }
  });

  it('paneli olan birim panel düzeninde, olmayan portreli düzende çizilir', () => {
    const game = createGame();
    const [irgat] = getUnitViews(game, 'koy');
    const row = createUnitRow(irgat, { onBuy: () => {} });
    expect(row.el.classList.contains('unit--room')).toBe(true);
    expect(row.el.querySelector('.unit__room svg')).not.toBeNull();
    expect(row.el.querySelector('.unit__tag .unit__name').textContent).toBe('Irgatlar');
    expect(row.el.querySelector('.unit__portrait')).toBeNull();

    const [cirak] = getUnitViews(game, 'ilce');
    expect(createUnitRow(cirak, { onBuy: () => {} }).el.classList.contains('unit--room')).toBe(true);

    // Paneli tanımlanmamış (yeni eklenen) bir birim portreli düzene düşer
    const fresh = { ...cirak, unit: { ...cirak.unit, id: 'yeni-birim' }, id: 'yeni-birim' };
    const old = createUnitRow(fresh, { onBuy: () => {} });
    expect(old.el.classList.contains('unit--room')).toBe(false);
    expect(old.el.querySelector('.unit__portrait')).not.toBeNull();
  });
});
