// ÜLKE yükseltmeleri (alanlar için bkz. koy.js). Tıklama üst sınırda olduğu için tıklama çarpanı yoktur.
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

export const ulkeUpgrades = [
  stageUp('ulusal-ag', 'Ulusal Lojistik Ağı', 'Bölge fabrikaları bütün ülkeye bağlanır.', 'tren', 'bolge', 8e25, 2, { type: 'unitLevel', unit: 'plaza', value: 10 }),
  unitUp('acik-ofis', 'Açık Ofis', 'Plaza çalışanları birlikte daha verimli.', 'plaza', 2e26, 2, 25),
  stageUp('marka-degeri', 'Marka Değeri', 'Holdingin adı güven verir.', 'plaza', 'ulke', 6e26, 1.5, { type: 'unitLevel', unit: 'plaza', value: 40 }),
  unitUp('ikinci-pist', 'İkinci Pist', 'Hava limanında iki kat sefer.', 'havalimani', 3e27, 2, 25),
  stageUp('ihracat', 'İhracat Seferberliği', 'Her ürün yurt dışında satılır.', 'coin', 'ulke', 8e27, 1.5, { type: 'totalEarned', value: 5e27 }),
  unitUp('uzaktan-calisma', 'Uzaktan Çalışma', 'Plaza her yerden çalışır.', 'plaza', 3e28, 3, 50),
  unitUp('hidroelektrik', 'Hidroelektrik Türbin', 'Barajlar daha çok elektrik üretir.', 'baraj', 5e28, 2, 25),
  unitUp('kargo-terminali', 'Kargo Terminali', 'Hava kargosu katlanır.', 'havalimani', 3e29, 3, 50),
  unitUp('kuru-havuz', 'Kuru Havuz', 'Tersane aynı anda iki gemi yapar.', 'tersane', 8e29, 2, 25),
  unitUp('akilli-sebeke', 'Akıllı Şebeke', 'Baraj enerjisi kayıpsız dağıtılır.', 'baraj', 5e30, 3, 50),
  unitUp('yapay-zeka', 'Yapay Zekâ', 'Teknopark kendi kendini geliştirir.', 'teknopark', 1.2e31, 2, 25),
  stageUp('holding-kulesi', 'Holding Kulesi', 'Bütün şirketler tek merkezden yönetilir.', 'holding', 'ulke', 3e31, 2, { type: 'unitLevel', unit: 'holding', value: 1 }),
  unitUp('dev-tanker', 'Dev Tanker', 'Tersane dünyanın en büyük gemilerini yapar.', 'tersane', 1e32, 3, 50),
  unitUp('kuantum', 'Kuantum Bilgisayar', 'Teknopark çağ atlar.', 'teknopark', 2e33, 3, 50),
  stageUp('borsa', 'Borsa', 'Holding hisseleri her gün değer kazanır.', 'coin', 'ulke', 5e33, 2, { type: 'unitLevel', unit: 'holding', value: 4 }),
];
