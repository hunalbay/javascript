// Arayüzde görünen bütün metinler burada tutulur.
// Oyun adı değiştiğinde yalnızca `game.name` güncellenir.
export const tr = {
  game: {
    name: 'Fabrika Tycoon',
  },
  hud: {
    perSecond: '/sn',
    money: 'Para',
    gems: 'Elmas',
    gemsPlaceholder: 'Elmas sistemi yakında',
    settings: 'Ayarlar',
    stats: 'İstatistikler',
  },
  nav: {
    label: 'Ana menü',
    factory: 'Fabrika',
    upgrades: 'Yükseltmeler',
    quests: 'Görevler',
    prestige: 'Prestij',
    more: 'Daha Fazla',
  },
  screens: {
    factory: {
      title: 'Köy',
      subtitle: 'Geleneksel üretim',
      unitsSoon: 'Irgatlar, Çiftçiler ve diğer Köy birimleri bir sonraki adımda burada olacak.',
    },
    upgrades: {
      title: 'Yükseltmeler',
      empty: 'Tek seferlik geliştirmeler burada listelenecek.',
    },
    quests: {
      title: 'Görevler',
      empty: 'Görevler ve ödüller burada görünecek.',
    },
    prestige: {
      title: 'Prestij',
      empty: 'Prestij sistemi ilerleyen aşamalarda açılacak.',
      locked: 'Kilitli',
    },
    more: {
      title: 'Daha Fazla',
      empty: 'Ayarlar, istatistikler ve kayıt seçenekleri burada olacak.',
    },
  },
  units: {
    level: 'Seviye',
    levelShort: 'Sv.',
    buy: 'Satın al',
    buyModeLabel: 'Satın alma miktarı',
    buyModes: { 1: 'x1', 10: 'x10', 100: 'x100', max: 'Maks' },
    noIncome: 'Doğrudan üretmez',
    locked: 'Kilitli',
    unlockTotalEarned: 'Toplam {value} kazançta açılır',
    unlockUnitLevel: '{unit} {value}. seviyede açılır',
    notEnough: 'Yetersiz para',
    nextMilestone: 'Seviye {level}: gelir ×{mult}',
    allMilestones: 'Bütün dönüm noktaları tamam',
    effects: {
      clickBoost: 'Tıklama +%{value}',
      groupBoost: '{target} +%{value}',
      stageBoost: 'Tüm {target} +%{value}',
    },
    // Henüz seviye yokken gösterilir: "Tıklama +%2 / seviye"
    perLevelSuffix: ' / seviye',
  },
  produce: {
    label: 'ÜRETİM YAP',
  },
  common: {
    soon: 'Yakında',
  },
};
