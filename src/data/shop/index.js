// Elmas marketi. Yalnızca veri: fiyatlar ve etkiler buradan değiştirilir.
//
// kind:
//   instant    anında etki (zaman atlama)
//   timed      süreli etki; tekrar alınca süre uzar, en fazla effect.maxSeconds
//   permanent  kalıcı; maxLevel kadar alınabilir, her seviyenin fiyatı prices[seviye]
// effect.type:
//   timeSkip     { seconds }                  o kadar sürelik taban geliri hemen verir
//   potion       { multiplier, seconds }      bütün kazanç × multiplier
//   bait         { spawnFactor, seconds }     haşere bekleme süresi × spawnFactor
//   steward      { seconds }                  çıkan olaylar kendiliğinden çözülür
//   offlineHours { hours }                    çevrimdışı kazanç süresine eklenir (seviye başına)
//   incomeBonus  { perLevel }                 bütün gelir × (1 + perLevel · seviye)
//   respins      { perLevel }                 Bereket Çarkı'nda her süre için ek yeniden çevirme hakkı
export const SHOP = [
  {
    id: 'zaman-1',
    kind: 'instant',
    name: 'Zaman Atlama',
    desc: '1 saatlik geliri hemen al.',
    icon: 'clock',
    price: 5,
    effect: { type: 'timeSkip', seconds: 3600 },
  },
  {
    id: 'zaman-4',
    kind: 'instant',
    name: 'Büyük Zaman Atlama',
    desc: '4 saatlik geliri hemen al.',
    icon: 'clock',
    price: 15,
    effect: { type: 'timeSkip', seconds: 4 * 3600 },
  },
  {
    id: 'hiz-iksiri',
    kind: 'timed',
    name: 'Hız İksiri',
    desc: '15 dakika boyunca bütün kazanç ×3. Reklam ödülüyle çarpılır.',
    icon: 'potion',
    price: 8,
    effect: { type: 'potion', multiplier: 3, seconds: 15 * 60, maxSeconds: 60 * 60 },
  },
  {
    id: 'hasere-yemi',
    kind: 'timed',
    name: 'Haşere Yemi',
    desc: '10 dakika boyunca haşereler çok daha sık çıkar.',
    icon: 'bait',
    price: 4,
    effect: { type: 'bait', spawnFactor: 0.3, seconds: 10 * 60, maxSeconds: 60 * 60 },
  },
  {
    id: 'kahya',
    kind: 'timed',
    name: 'Kâhya',
    desc: '8 saat boyunca çıkan sorunları kendisi çözer.',
    icon: 'steward',
    price: 10,
    effect: { type: 'steward', seconds: 8 * 3600, maxSeconds: 24 * 3600 },
  },
  {
    id: 'uzun-mesai',
    kind: 'permanent',
    name: 'Uzun Mesai',
    desc: 'Çevrimdışı kazanç süresi 2 saat uzar. Kalıcı.',
    icon: 'moon',
    prices: [40],
    effect: { type: 'offlineHours', hours: 2 },
  },
  {
    id: 'bereket',
    kind: 'permanent',
    name: 'Bereket',
    desc: 'Bütün gelir kalıcı olarak +%10. Her seviye ayrıca eklenir.',
    icon: 'harvest',
    prices: [30, 70, 120, 190, 300],
    effect: { type: 'incomeBonus', perLevel: 0.1 },
  },
  {
    id: 'cark-ustasi',
    kind: 'permanent',
    name: 'Çark Ustası',
    desc: 'Bereket Çarkı\'nı her süre için bir kez daha yeniden çevirebilirsin. Kalıcı.',
    icon: 'wheel',
    prices: [60],
    effect: { type: 'respins', perLevel: 1 },
  },
];

export const findShopItem = (id) => SHOP.find((i) => i.id === id);
