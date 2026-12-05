import { describe, it, expect } from 'vitest';
import { getStage } from '../src/data/stages/index.js';
import { roomArt } from '../src/assets/rooms/index.js';
import { koyRooms } from '../src/assets/rooms/koy.js';
import { createUnitRow } from '../src/ui/components/unitRow.js';
import { createGame } from '../src/core/game.js';
import { getUnitViews } from '../src/core/selectors.js';

describe('atölye panelleri', () => {
  it('her Köy biriminin paneli var ve 360×96 SVG', () => {
    for (const u of getStage('koy').units) {
      expect(roomArt[u.id], u.id).toMatch(/^<svg viewBox="0 0 360 96"/);
    }
  });

  it('animasyon sınıfı, transform özniteliği olan grupta kullanılmaz', () => {
    const conflict = /<g[^>]*transform="[^"]*"[^>]*class="(scene|room)-|<g[^>]*class="(scene|room)-[^"]*"[^>]*transform=/;
    for (const [id, art] of Object.entries(koyRooms)) expect(art, id).not.toMatch(conflict);
  });

  it('gradyan kimlikleri paneller arasında çakışmaz', () => {
    const ids = Object.values(koyRooms).flatMap((a) => [...a.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
    expect(new Set(ids).size).toBe(ids.length);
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
    const old = createUnitRow(cirak, { onBuy: () => {} });
    expect(old.el.classList.contains('unit--room')).toBe(false);
    expect(old.el.querySelector('.unit__portrait')).not.toBeNull();
  });
});
