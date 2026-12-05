// Kayıt sürüm dönüştürmeleri. Oyun durumu yapısı değiştiğinde STATE_VERSION artırılır
// ve buraya "eski sürüm → bir sonraki sürüm" dönüştürücüsü eklenir. Örnek:
//   1: (s) => ({ ...s, yeniAlan: 0 }),   // v1 → v2
export const MIGRATIONS = Object.freeze({});

/** `from` sürümündeki ham durumu `to` sürümüne adım adım taşır. */
export function migrate(data, from, to, migrations = MIGRATIONS) {
  if (!Number.isInteger(from) || from < 1) throw new Error('Geçersiz kayıt sürümü');
  if (from > to) throw new Error('Bu kayıt oyunun daha yeni bir sürümünden geliyor');
  let current = data;
  for (let v = from; v < to; v++) {
    const step = migrations[v];
    if (!step) throw new Error(`Sürüm ${v} → ${v + 1} dönüştürücüsü yok`);
    current = step(current);
  }
  return current;
}
