// Prestij turlarının ülkeleri: oyuncu her yeniden başlayışta sıradaki ülkeye taşınır.
// İlk oyun Türkiye'dedir. Liste biterse ülkeler numarayla tekrar eder (ör. "Almanya · 2. kez").
export const COUNTRIES = Object.freeze([
  { name: 'Türkiye' },
  { name: 'Almanya' },
  { name: 'Japonya' },
  { name: 'Brezilya' },
  { name: 'Kanada' },
  { name: 'Hindistan' },
  { name: 'Mısır' },
  { name: 'Avustralya' },
  { name: 'Meksika' },
  { name: 'Güney Kore' },
  { name: 'İtalya' },
  { name: 'Nijerya' },
]);

/** resets kez yeniden başlamış oyuncunun ülkesi: { name, lap } (lap ≥ 2 ise tekrar). */
export function countryFor(resets = 0) {
  const n = Math.max(0, Math.floor(resets));
  const c = COUNTRIES[n % COUNTRIES.length];
  return { ...c, lap: Math.floor(n / COUNTRIES.length) + 1 };
}

export const countryLabel = (c) => (c.lap > 1 ? `${c.name} · ${c.lap}. kez` : c.name);
