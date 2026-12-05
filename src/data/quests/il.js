// İL görevleri (alanlar için bkz. koy.js). İlçe görevleri bitince sırayla gelir.
export const ilQuests = [
  { id: 'il-isci', title: 'Fabrika düdüğü', goal: { type: 'unitLevel', unit: 'isci', value: 1 }, reward: { money: 3e13, gems: 3 } },
  { id: 'il-isci10', title: 'Vardiya başladı', goal: { type: 'unitLevel', unit: 'isci', value: 10 }, reward: { money: 1e14 } },
  { id: 'il-tekstil', title: 'İlk top kumaş', goal: { type: 'unitLevel', unit: 'tekstil', value: 1 }, reward: { money: 5e14, gems: 3 } },
  { id: 'il-50kt', title: 'Elli katrilyon', goal: { type: 'totalEarned', value: 5e16 }, reward: { money: 5e15 } },
  { id: 'il-tik', title: 'Mesai saati', goal: { type: 'clicks', value: 30000 }, reward: { money: 1e16, gems: 3 } },
  { id: 'il-konserve', title: 'Kutu kutu', goal: { type: 'unitLevel', unit: 'konserve', value: 1 }, reward: { money: 1e16, gems: 3 } },
  { id: 'il-kn', title: 'İlk kentilyon', goal: { type: 'totalEarned', value: 1e18 }, reward: { money: 1e17, gems: 5 } },
  { id: 'il-ips', title: 'Bacalar tütüyor', goal: { type: 'incomePerSecond', value: 1e15 }, reward: { money: 5e17, gems: 3 } },
  { id: 'il-kamyon', title: 'Yola çıktık', goal: { type: 'unitLevel', unit: 'kamyon', value: 1 }, reward: { money: 1e17, gems: 3 } },
  { id: 'il-isci50', title: 'Usta işçiler', goal: { type: 'unitLevel', unit: 'isci', value: 50 }, reward: { money: 1e18, gems: 3 } },
  { id: 'il-10kn', title: 'On kentilyon', goal: { type: 'totalEarned', value: 1e19 }, reward: { money: 1e18, gems: 5 } },
  { id: 'il-santral', title: 'Işıklar yandı', goal: { type: 'unitLevel', unit: 'santral', value: 1 }, reward: { money: 2e18, gems: 5 } },
  { id: 'il-sp', title: 'Yüz kentilyon', goal: { type: 'totalEarned', value: 1e20 }, reward: { money: 1e19, gems: 5 } },
  { id: 'il-vali', title: 'Vali bey', goal: { type: 'unitLevel', unit: 'vali', value: 1 }, reward: { money: 5e20, gems: 10 } },
];
