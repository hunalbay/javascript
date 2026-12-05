// DÜNYA yükseltmeleri (alanlar için bkz. koy.js). Tıklama üst sınırda olduğu için tıklama çarpanı yoktur.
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

export const dunyaUpgrades = [
  stageUp('serbest-ticaret', 'Serbest Ticaret', 'Ülke şirketleri gümrüksüz satar.', 'diplomat', 'ulke', 5.5e31, 2, { type: 'unitLevel', unit: 'diplomat', value: 10 }),
  unitUp('buyukelcilik', 'Büyükelçilikler', 'Her başkentte bir temsilcilik.', 'diplomat', 1.4e32, 2, 25),
  stageUp('kuresel-marka', 'Küresel Marka', 'Logonuz her kıtada tanınır.', 'diplomat', 'dunya', 4e32, 1.5, { type: 'unitLevel', unit: 'diplomat', value: 40 }),
  unitUp('lazer-baglanti', 'Lazer Bağlantı', 'Uydular birbirine ışıkla bağlanır.', 'uydu', 2e33, 2, 25),
  stageUp('dunya-borsasi', 'Dünya Borsası', 'Hisseler bütün borsalarda işlem görür.', 'coin', 'dunya', 5.5e33, 1.5, { type: 'totalEarned', value: 3.5e33 }),
  unitUp('zirve-toplantisi', 'Zirve Toplantısı', 'Diplomatlar dünya liderleriyle buluşur.', 'diplomat', 2e34, 3, 50),
  unitUp('jumbo-kargo', 'Jumbo Kargo', 'Uçaklar iki kat yük taşır.', 'kargo', 3.5e34, 2, 25),
  unitUp('yorunge-agi', 'Yörünge Ağı', 'Binlerce uydu tek ağda.', 'uydu', 2e35, 3, 50),
  unitUp('yeniden-kullanilan-roket', 'Yeniden Kullanılan Roket', 'Roketler inip tekrar kalkar.', 'uzay', 5.5e35, 2, 25),
  unitUp('ses-ustu-kargo', 'Ses Üstü Kargo', 'Kargo uçakları sesten hızlı uçar.', 'kargo', 3.5e36, 3, 50),
  unitUp('derin-ogrenme', 'Derin Öğrenme', 'Yapay zekâ her gün daha akıllı.', 'yapayzeka', 8e36, 2, 25),
  stageUp('dunya-merkezi', 'Dünya Merkezi', 'Bütün kıtalar tek merkezden yönetilir.', 'patron', 'dunya', 2e37, 2, { type: 'unitLevel', unit: 'patron', value: 1 }),
  unitUp('ay-madeni', 'Ay Madeni', 'Uzay üssü Ay\'dan maden çıkarır.', 'uzay', 7e37, 3, 50),
  unitUp('genel-zeka', 'Genel Zekâ', 'Yapay zekâ bütün işleri tek başına yapar.', 'yapayzeka', 1.4e39, 3, 50),
  stageUp('gezegen-sirketi', 'Gezegen Şirketi', 'Dünyanın tamamı tek şirket.', 'coin', 'dunya', 3.5e39, 2, { type: 'unitLevel', unit: 'patron', value: 4 }),
];
