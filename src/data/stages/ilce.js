// 2. aşama: İLÇE — esnaflık ve atölyeler.
// Yalnızca veri (alanların açıklaması için bkz. koy.js). İlçe birimleri, toplam kazanç koşulu
// sağlansa bile İlçe aşaması açılmadan satın alınamaz (economy/unlocks.js → isUnlocked).
export const ilce = {
  id: 'ilce',
  name: 'İlçe',
  subtitle: 'Esnaflık ve atölyeler',
  // Köy Ağası en az 1. seviye VE toplam kazanç eşiği
  unlock: {
    type: 'all',
    of: [
      { type: 'totalEarned', value: 50_000_000_000 },
      { type: 'unitLevel', unit: 'aga', value: 1 },
    ],
  },
  scene: 'ilce',
  economy: {
    costGrowth: 1.2,
    incomeMultiplier: 0.6, // aşama denge çarpanı (çevrimdışı tempo ayarı)
  },
  units: [
    {
      id: 'cirak',
      name: 'Çıraklar',
      desc: 'Ustaların yanında yetişen gençler. Tıklama gelirini de artırır.',
      icon: 'cirak',
      baseCost: 2e9,
      baseIncome: 4e6,
      effects: [{ type: 'clickBoost', perLevel: 0.02 }],
      unlock: { type: 'always' },
      incident: { title: 'Çıraklar işi bıraktı!', action: 'İkna et', effect: 'strike' },
    },
    {
      id: 'demirci',
      name: 'Demirci Ocağı',
      desc: 'Nal, çivi ve alet döven ocak.',
      icon: 'demirci',
      baseCost: 3e10,
      baseIncome: 3e7,
      unlock: { type: 'totalEarned', value: 8e10 },
      incident: { title: 'Ocak söndü!', action: 'Körükle', effect: 'fire' },
    },
    {
      id: 'marangoz',
      name: 'Marangozhane',
      desc: 'Kapı, pencere ve mobilya atölyesi.',
      icon: 'marangoz',
      baseCost: 5e11,
      baseIncome: 2.4e8,
      unlock: { type: 'totalEarned', value: 4e11 },
      incident: { title: 'Testere köreldi!', action: 'Bile', effect: 'saw' },
    },
    {
      id: 'degirmen',
      name: 'Un Değirmeni',
      desc: 'Köyün buğdayını una çevirir.',
      icon: 'degirmen',
      baseCost: 8e12,
      baseIncome: 2e9,
      unlock: { type: 'totalEarned', value: 6e12 },
      incident: { title: 'Değirmen taşı sıkıştı!', action: 'Kurtar', effect: 'jam' },
    },
    {
      id: 'traktor',
      name: 'Traktörler',
      desc: 'Tarlaya makine girdi. Köy\'deki Çiftçilerin verimini de artırır.',
      icon: 'traktor',
      baseCost: 1.4e14,
      baseIncome: 1.6e10,
      effects: [{ type: 'groupBoost', target: 'ciftci', perLevel: 0.05 }],
      unlock: { type: 'totalEarned', value: 1e14 },
      incident: { title: 'Traktörün yakıtı bitti!', action: 'Yakıt koy', effect: 'fuel' },
    },
    {
      id: 'kaymakam',
      name: 'Kaymakam',
      desc: 'Doğrudan üretmez; bütün İlçe birimlerini güçlendirir.',
      icon: 'kaymakam',
      baseCost: 2e15,
      costGrowth: 1.6,
      baseIncome: 0,
      effects: [{ type: 'stageBoost', base: 1, perLevel: 0.25 }],
      unlock: { type: 'totalEarned', value: 5e14 },
    },
  ],
};
