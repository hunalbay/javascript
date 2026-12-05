import { describe, it, expect } from 'vitest';
import { formatNumber, formatMoney, formatRate } from '../src/economy/numbers.js';

describe('formatNumber — Türkçe sayı biçimi', () => {
  it.each([
    [0, '0'],
    [7, '7'],
    [0.5, '0,5'],
    [12.34, '12,3'],
    [100, '100'],
    [999, '999'],
    [1000, '1.000'],
    [12480, '12.480'],
    [320000, '320.000'],
    [999999, '999.999'],
  ])('%d → %s', (n, expected) => {
    expect(formatNumber(n)).toBe(expected);
  });

  it.each([
    [1e6, '1 Mn'],
    [1234567, '1,23 Mn'],
    [12480750, '12,4 Mn'],
    [125600000, '125 Mn'],
    [1e9, '1 Mr'],
    [3.4e9, '3,4 Mr'],
    [1.23e12, '1,23 Tn'],
    [5e15, '5 Kt'],
    [7.5e18, '7,5 Kn'],
    [1e21, '1 Sk'],
    [1e24, '1 Sp'],
    [1e27, '1 Ok'],
    [1e30, '1 Nn'],
    [4.56e33, '4,56 Ds'],
  ])('kısaltma: %d → %s', (n, expected) => {
    expect(formatNumber(n)).toBe(expected);
  });

  it('kademe sınırlarında doğru birime geçer (kayan nokta hatası yok)', () => {
    expect(formatNumber(999999999)).toBe('999 Mn');
    expect(formatNumber(999999999999)).toBe('999 Mr');
    expect(formatNumber(1e12)).toBe('1 Tn');
  });

  it('yuvarlamaz, keser: sahip olunmayan tutar gösterilmez', () => {
    expect(formatNumber(99.99)).toBe('99,9');
    expect(formatNumber(9.96)).toBe('9,9');
    expect(formatNumber(1999.99)).toBe('1.999');
    expect(formatNumber(1.999e6)).toBe('1,99 Mn');
    expect(formatNumber(0.29)).toBe('0,2');
  });

  it('sondaki gereksiz sıfırları göstermez', () => {
    expect(formatNumber(2)).toBe('2');
    expect(formatNumber(1.5e6)).toBe('1,5 Mn');
    expect(formatNumber(2e6)).toBe('2 Mn');
  });

  it('kısaltma listesinin ötesinde bilimsel gösterime geçer', () => {
    expect(formatNumber(1e36)).toBe('1 Ud');
    expect(formatNumber(1.234e45)).toBe('1,23 Kd');
    expect(formatNumber(4.5e63)).toBe('4,5 Vg');
    expect(formatNumber(1e66)).toBe('1e66');
    expect(formatNumber(1.234e70)).toBe('1,23e70');
  });

  it('negatif ve geçersiz değerleri güvenli biçimde gösterir', () => {
    expect(formatNumber(-1500)).toBe('-1.500');
    expect(formatNumber(-0.01)).toBe('0');
    expect(formatNumber(NaN)).toBe('0');
    expect(formatNumber(undefined)).toBe('0');
    expect(formatNumber(Infinity)).toBe('∞');
  });

  it('smallDecimals seçeneği küçük değerlerin ondalığını belirler', () => {
    expect(formatNumber(12.345, { smallDecimals: 0 })).toBe('12');
    expect(formatNumber(1.237, { smallDecimals: 2 })).toBe('1,23');
  });

  it('para ve saniyelik kazanç yardımcıları', () => {
    expect(formatMoney(12480750)).toBe('12,4 Mn');
    expect(formatRate(0.5)).toBe('0,5');
  });
});
