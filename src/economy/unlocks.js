// Birim kilit koşulları. Koşullar yalnızca artan değerlere bağlıdır
// (toplam kazanç, birim seviyesi); bu yüzden açılan bir birim bir daha kilitlenmez.
//   { type: 'always' }
//   { type: 'totalEarned', value }            toplam (ömür boyu) kazanç
//   { type: 'unitLevel', unit, value }        başka bir birimin seviyesi

export function unlockProgress(state, unlock) {
  if (!unlock || unlock.type === 'always') return 1;
  switch (unlock.type) {
    case 'totalEarned':
      return Math.min(1, state.totalEarned / unlock.value);
    case 'unitLevel':
      return Math.min(1, (state.units[unlock.unit] ?? 0) / unlock.value);
    default:
      throw new Error(`Bilinmeyen kilit koşulu: ${unlock.type}`);
  }
}

export const isUnlocked = (state, unit) => unlockProgress(state, unit.unlock) >= 1;
