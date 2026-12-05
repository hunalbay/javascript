// İLÇE görevleri (alanlar için bkz. koy.js). Köy görevleri bitince sırayla gelir.
export const ilceQuests = [
  { id: 'i-ilk-cirak', title: 'Çırak kapıda', goal: { type: 'unitLevel', unit: 'cirak', value: 1 }, reward: { money: 1e9, gems: 3 } },
  { id: 'i-cirak10', title: 'Atölye kalabalık', goal: { type: 'unitLevel', unit: 'cirak', value: 10 }, reward: { money: 5e9 } },
  { id: 'i-ocak', title: 'Ocak yandı', goal: { type: 'unitLevel', unit: 'demirci', value: 1 }, reward: { money: 2e10, gems: 3 } },
  { id: 'i-100mr', title: 'Yüz milyar', goal: { type: 'totalEarned', value: 1e11 }, reward: { money: 2e10 } },
  { id: 'i-atolye', title: 'Rende sesi', goal: { type: 'unitLevel', unit: 'marangoz', value: 1 }, reward: { money: 2e11, gems: 3 } },
  { id: 'i-tik', title: 'Esnafın eli', goal: { type: 'clicks', value: 10000 }, reward: { money: 3e11, gems: 3 } },
  { id: 'i-trilyon', title: 'İlk trilyon', goal: { type: 'totalEarned', value: 1e12 }, reward: { money: 2e11, gems: 5 } },
  { id: 'i-ips', title: 'Çarşı canlandı', goal: { type: 'incomePerSecond', value: 1e9 }, reward: { money: 1e12, gems: 3 } },
  { id: 'i-un', title: 'Un çuvalları', goal: { type: 'unitLevel', unit: 'degirmen', value: 1 }, reward: { money: 3e12, gems: 3 } },
  { id: 'i-10trilyon', title: 'On trilyon', goal: { type: 'totalEarned', value: 1e13 }, reward: { money: 2e12, gems: 5 } },
  { id: 'i-cirak50', title: 'Usta çıraklar', goal: { type: 'unitLevel', unit: 'cirak', value: 50 }, reward: { money: 5e12, gems: 3 } },
  { id: 'i-traktor', title: 'Makine tarlada', goal: { type: 'unitLevel', unit: 'traktor', value: 1 }, reward: { money: 5e13, gems: 5 } },
  { id: 'i-yuz-trilyon', title: 'Yüz trilyon', goal: { type: 'totalEarned', value: 1e14 }, reward: { money: 2e13, gems: 5 } },
  { id: 'i-kaymakam', title: 'Kaymakam bey', goal: { type: 'unitLevel', unit: 'kaymakam', value: 1 }, reward: { money: 2e14, gems: 10 } },
];
