// 1. aşama: KÖY — geleneksel üretim.
// Bu dosya yalnızca veridir. Denge değerleri (fiyat, gelir, artış oranı, bonuslar)
// buradan değiştirilir; motor kodu aşamaya özel hiçbir sayı içermez.
//
// Birim alanları:
//   baseCost     ilk seviyenin fiyatı
//   costGrowth   (isteğe bağlı) birime özel fiyat artış oranı; yoksa aşamanınki
//   baseIncome   seviye başına saniyelik taban gelir (0 = doğrudan üretmez)
//   effects      ek etkiler: clickBoost | groupBoost | stageBoost (bkz. economy/income.js)
//   unlock       görünür/satın alınabilir olma koşulu (bkz. economy/unlocks.js)
export const koy = {
  id: 'koy',
  name: 'Köy',
  subtitle: 'Geleneksel üretim',
  unlock: { type: 'always' },
  scene: 'koy', // assets/scenes içindeki sahne anahtarı
  economy: {
    costGrowth: 1.15, // her seviyede fiyat %15 artar
    incomeMultiplier: 1, // aşamanın tüm gelirine uygulanan denge çarpanı
  },
  units: [
    {
      id: 'irgat',
      name: 'Irgatlar',
      desc: 'Elle üretim gücü. Tıklama gelirini de artırır.',
      icon: 'irgat',
      baseCost: 10,
      baseIncome: 0.5,
      effects: [{ type: 'clickBoost', perLevel: 0.02 }],
      unlock: { type: 'always' },
    },
    {
      id: 'ciftci',
      name: 'Çiftçiler',
      desc: 'Tarlalardan düzenli tarımsal üretim.',
      icon: 'ciftci',
      baseCost: 120,
      baseIncome: 4,
      unlock: { type: 'totalEarned', value: 60 },
    },
    {
      id: 'esek',
      name: 'Eşekler',
      desc: 'Küçük yükleri köy içinde taşır.',
      icon: 'esek',
      baseCost: 1300,
      baseIncome: 30,
      unlock: { type: 'totalEarned', value: 650 },
    },
    {
      id: 'at',
      name: 'Atlar',
      desc: 'Daha uzağa, daha fazla yük taşıma kapasitesi.',
      icon: 'at',
      baseCost: 14000,
      baseIncome: 220,
      unlock: { type: 'totalEarned', value: 7000 },
    },
    {
      id: 'okuz',
      name: 'Öküz Arabaları',
      desc: 'Köy içi sevkiyat. Çiftçilerin verimini artırır.',
      icon: 'okuz',
      baseCost: 150000,
      baseIncome: 1600,
      effects: [{ type: 'groupBoost', target: 'ciftci', perLevel: 0.02 }],
      unlock: { type: 'totalEarned', value: 75000 },
    },
    {
      id: 'aga',
      name: 'Köy Ağası',
      desc: 'Doğrudan üretmez; bütün Köy birimlerini güçlendirir.',
      icon: 'aga',
      baseCost: 1000000,
      costGrowth: 1.6,
      baseIncome: 0,
      effects: [{ type: 'stageBoost', perLevel: 0.1 }],
      unlock: { type: 'totalEarned', value: 500000 },
    },
  ],
};
