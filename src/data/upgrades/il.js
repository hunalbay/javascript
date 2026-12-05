// İL yükseltmeleri (alanlar için bkz. koy.js).
const unitUp = (id, name, desc, unit, cost, multiplier, level) => ({
  id,
  name,
  desc,
  icon: unit,
  cost,
  effect: { type: 'unitMultiplier', target: unit, multiplier },
  unlock: { type: 'unitLevel', unit, value: level },
});
const stageUp = (id, name, desc, icon, stage, cost, multiplier, unlock) => ({
  id,
  name,
  desc,
  icon,
  cost,
  effect: { type: 'stageMultiplier', stage, multiplier },
  unlock,
});

export const ilUpgrades = [
  stageUp('cevre-yolu', 'Çevre Yolu', 'İlçe atölyeleri şehre doğrudan bağlanır.', 'traktor', 'ilce', 5e15, 2, { type: 'unitLevel', unit: 'isci', value: 10 }),
  unitUp('is-eldiveni', 'İş Eldiveni', 'İşçiler güvenle, hızla çalışır.', 'isci', 1e16, 2, 25),
  {
    id: 'sendika',
    name: 'Sendika',
    desc: 'Mutlu işçi, bereketli tıklama: her "Üretim Yap" daha çok kazandırır.',
    icon: 'coin',
    cost: 3e16,
    effect: { type: 'clickMultiplier', multiplier: 2 },
    unlock: { type: 'unitLevel', unit: 'isci', value: 40 },
  },
  unitUp('otomatik-tezgah', 'Otomatik Tezgâh', 'Dokuma makineleri kendi kendine çalışır.', 'tekstil', 2e17, 2, 25),
  stageUp('organize-sanayi', 'Organize Sanayi', 'Fabrikalar tek bölgede toplanır.', 'coin', 'il', 3e17, 1.5, { type: 'totalEarned', value: 2e17 }),
  unitUp('vardiya-sistemi', 'Üç Vardiya', 'Fabrika gece gündüz durmaz.', 'isci', 1.2e18, 3, 50),
  unitUp('vakum-kapak', 'Vakumlu Kapak', 'Konserveler daha uzun dayanır.', 'konserve', 3e18, 2, 25),
  unitUp('boya-hane', 'Boyahane', 'Renkli kumaş, çifte fiyat.', 'tekstil', 1.5e19, 3, 50),
  unitUp('dorse', 'Uzun Dorse', 'Kamyonlar bir seferde daha çok taşır.', 'kamyon', 5e19, 2, 25),
  stageUp('valilik-konagi', 'Valilik Konağı', 'Vali bütün ile düzen getirir.', 'vali', 'il', 2e21, 2, { type: 'unitLevel', unit: 'vali', value: 1 }),
  unitUp('yuruyen-bant', 'Yürüyen Bant', 'Konserve hattı iki kat hızlı.', 'konserve', 2.5e20, 3, 50),
  unitUp('turbin', 'Yeni Türbin', 'Santral daha çok elektrik üretir.', 'santral', 8e20, 2, 25),
  unitUp('otoyol', 'Otoyol', 'Kamyonlar trafiğe takılmaz.', 'kamyon', 4e21, 3, 50),
  unitUp('yuksek-gerilim', 'Yüksek Gerilim Hattı', 'Elektrik kayıpsız taşınır.', 'santral', 6e22, 3, 50),
  stageUp('liman', 'Liman', 'İlin ürünleri denizaşırı satılır.', 'kamyon', 'il', 3e23, 2, { type: 'unitLevel', unit: 'vali', value: 4 }),
];
