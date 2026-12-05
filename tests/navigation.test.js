import { describe, it, expect, vi } from 'vitest';
import { createNavigation, TAB_IDS } from '../src/core/navigation.js';

describe('navigation', () => {
  it('varsayılan olarak Fabrika sekmesiyle başlar', () => {
    expect(createNavigation().active).toBe('factory');
  });

  it('beş sekme tanımlıdır', () => {
    expect(TAB_IDS).toEqual(['factory', 'upgrades', 'quests', 'prestige', 'more']);
  });

  it('geçerli sekmeye geçer ve dinleyicileri bilgilendirir', () => {
    const nav = createNavigation();
    const spy = vi.fn();
    nav.subscribe(spy);
    expect(nav.go('quests')).toBe(true);
    expect(nav.active).toBe('quests');
    expect(spy).toHaveBeenCalledWith('quests', 'factory');
  });

  it('bilinmeyen veya zaten aktif sekmeyi yok sayar', () => {
    const nav = createNavigation();
    const spy = vi.fn();
    nav.subscribe(spy);
    expect(nav.go('yok')).toBe(false);
    expect(nav.go('factory')).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('abonelik iptal edilebilir', () => {
    const nav = createNavigation();
    const spy = vi.fn();
    const off = nav.subscribe(spy);
    off();
    nav.go('more');
    expect(spy).not.toHaveBeenCalled();
  });

  it('geçersiz başlangıç sekmesinde hata verir', () => {
    expect(() => createNavigation('yok')).toThrow();
  });
});
