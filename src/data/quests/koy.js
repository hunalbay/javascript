// KÖY görevleri. Sırayla açılır; aynı anda en fazla CONFIG.quests.activeCount tanesi aktiftir.
// goal: ortak koşul yapısı (economy/unlocks.js). reward.money: ödül olarak verilen para; reward.gems (isteğe bağlı): elmas.
export const koyQuests = [
  { id: 'k-ilk-adim', title: 'İlk adım', goal: { type: 'clicks', value: 10 }, reward: { money: 25 } },
  { id: 'k-ilk-isci', title: 'İlk işçiler', goal: { type: 'unitLevel', unit: 'irgat', value: 5 }, reward: { money: 100 } },
  { id: 'k-tarla', title: 'Tarla başı', goal: { type: 'unitLevel', unit: 'ciftci', value: 1 }, reward: { money: 150 } },
  { id: 'k-nasir', title: 'Elleri nasır', goal: { type: 'clicks', value: 200 }, reward: { money: 1000, gems: 2 } },
  { id: 'k-birikim', title: 'Küçük birikim', goal: { type: 'totalEarned', value: 5000 }, reward: { money: 1500 } },
  { id: 'k-yuk', title: 'Yük hayvanları', goal: { type: 'unitLevel', unit: 'esek', value: 5 }, reward: { money: 8000 } },
  { id: 'k-gelistir', title: 'İlk geliştirme', goal: { type: 'upgradesBought', value: 1 }, reward: { money: 5000, gems: 3 } },
  { id: 'k-500sn', title: 'Çarklar dönüyor', goal: { type: 'incomePerSecond', value: 500 }, reward: { money: 50000, gems: 3 } },
  { id: 'k-atli', title: 'Atlı köy', goal: { type: 'unitLevel', unit: 'at', value: 10 }, reward: { money: 100000 } },
  { id: 'k-milyon', title: 'İlk milyon', goal: { type: 'totalEarned', value: 1000000 }, reward: { money: 250000, gems: 5 } },
  { id: 'k-kervan', title: 'Kervan', goal: { type: 'unitLevel', unit: 'okuz', value: 5 }, reward: { money: 750000 } },
  { id: 'k-aga', title: 'Ağanın gözü', goal: { type: 'unitLevel', unit: 'aga', value: 1 }, reward: { money: 2000000, gems: 5 } },
  { id: 'k-elli', title: 'Elli milyon', goal: { type: 'totalEarned', value: 50000000 }, reward: { money: 5000000, gems: 3 } },
  { id: 'k-agalik', title: 'Ağalık', goal: { type: 'unitLevel', unit: 'aga', value: 5 }, reward: { money: 100000000, gems: 5 } },
  { id: 'k-milyar', title: 'İlk milyar', goal: { type: 'totalEarned', value: 1000000000 }, reward: { money: 200000000, gems: 5 } },
  { id: 'k-zengin', title: 'Köyün zengini', goal: { type: 'totalEarned', value: 10000000000 }, reward: { money: 1000000000, gems: 10 } },
];
