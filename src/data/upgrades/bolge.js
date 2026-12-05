// BÖLGE yükseltmeleri (alanlar için bkz. koy.js).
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

export const bolgeUpgrades = [
  stageUp('sanayi-sitesi', 'Sanayi Sitesi', 'İl fabrikaları bölgenin tedarikçisi olur.', 'tekstil', 'il', 3e20, 2, { type: 'unitLevel', unit: 'muhendis', value: 10 }),
  unitUp('cizim-masasi', 'Çizim Masası', 'Mühendisler daha hızlı proje çizer.', 'muhendis', 6e20, 2, 25),
  {
    id: 'ar-ge',
    name: 'Ar-Ge Merkezi',
    desc: 'Her "Üretim Yap" daha çok kazandırır.',
    icon: 'coin',
    cost: 2e21,
    effect: { type: 'clickMultiplier', multiplier: 2 },
    unlock: { type: 'unitLevel', unit: 'muhendis', value: 40 },
  },
  unitUp('yuksek-firin', 'Yüksek Fırın', 'Çelik daha saf, daha sağlam.', 'celik', 1e22, 2, 25),
  stageUp('bolge-planlama', 'Bölge Planlaması', 'Fabrikalar, yollar ve limanlar uyum içinde.', 'coin', 'bolge', 2e22, 1.5, { type: 'totalEarned', value: 2e22 }),
  unitUp('bilgisayar-tasarim', 'Bilgisayarlı Tasarım', 'Mühendisler ekranda tasarlar.', 'muhendis', 8e22, 3, 50),
  unitUp('robot-hatti', 'Robot Hattı', 'Otomobiller robotlarla birleşir.', 'otomobil', 3e23, 2, 25),
  unitUp('paslanmaz', 'Paslanmaz Çelik', 'Çelik dünyaya satılır.', 'celik', 1e24, 3, 50),
  unitUp('elektrikli-lokomotif', 'Elektrikli Lokomotif', 'Trenler daha hızlı, daha uzun.', 'tren', 5e24, 2, 25),
  unitUp('elektrikli-otomobil', 'Elektrikli Otomobil', 'Yeni model kapış kapış satılır.', 'otomobil', 3e25, 3, 50),
  unitUp('dev-vinc', 'Dev Vinç', 'Konteynerler bir saatte boşaltılır.', 'konteyner', 1e26, 2, 25),
  stageUp('ajans-fonu', 'Kalkınma Fonu', 'Ajans bütün bölgeye yatırım yapar.', 'ajans', 'bolge', 3e26, 2, { type: 'unitLevel', unit: 'ajans', value: 1 }),
  unitUp('hizli-tren', 'Hızlı Tren', 'Yük trenleri yolcu trenleri kadar hızlı.', 'tren', 8e26, 3, 50),
  unitUp('otomatik-liman', 'Otomatik Liman', 'Liman gece gündüz insansız çalışır.', 'konteyner', 1.5e28, 3, 50),
  stageUp('serbest-bolge', 'Serbest Bölge', 'Vergisiz ticaret, sınırsız büyüme.', 'konteyner', 'bolge', 5e28, 2, { type: 'unitLevel', unit: 'ajans', value: 4 }),
];
