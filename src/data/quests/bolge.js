// BÖLGE görevleri (alanlar için bkz. koy.js). İl görevleri bitince sırayla gelir.
export const bolgeQuests = [
  { id: 'b-muhendis', title: 'İlk proje', goal: { type: 'unitLevel', unit: 'muhendis', value: 1 }, reward: { money: 2e18, gems: 3 } },
  { id: 'b-muhendis10', title: 'Proje ofisi', goal: { type: 'unitLevel', unit: 'muhendis', value: 10 }, reward: { money: 1e19 } },
  { id: 'b-celik', title: 'İlk döküm', goal: { type: 'unitLevel', unit: 'celik', value: 1 }, reward: { money: 5e19, gems: 3 } },
  { id: 'b-50sk', title: 'Elli sekstilyon', goal: { type: 'totalEarned', value: 5e22 }, reward: { money: 5e21 } },
  { id: 'b-tik', title: 'Mesai bitmez', goal: { type: 'clicks', value: 60000 }, reward: { money: 1e22, gems: 3 } },
  { id: 'b-otomobil', title: 'Banttan ilk araba', goal: { type: 'unitLevel', unit: 'otomobil', value: 1 }, reward: { money: 5e21, gems: 3 } },
  { id: 'b-sp', title: 'İlk septilyon', goal: { type: 'totalEarned', value: 1e24 }, reward: { money: 1e23, gems: 5 } },
  { id: 'b-ips', title: 'Sanayi devi', goal: { type: 'incomePerSecond', value: 1e20 }, reward: { money: 5e23, gems: 3 } },
  { id: 'b-tren', title: 'Kalkış düdüğü', goal: { type: 'unitLevel', unit: 'tren', value: 1 }, reward: { money: 1e23, gems: 3 } },
  { id: 'b-muhendis50', title: 'Baş mühendis', goal: { type: 'unitLevel', unit: 'muhendis', value: 50 }, reward: { money: 1e24, gems: 3 } },
  { id: 'b-10sp', title: 'On septilyon', goal: { type: 'totalEarned', value: 1e25 }, reward: { money: 1e24, gems: 5 } },
  { id: 'b-konteyner', title: 'Gemi yanaştı', goal: { type: 'unitLevel', unit: 'konteyner', value: 1 }, reward: { money: 2e24, gems: 5 } },
  { id: 'b-100sp', title: 'Yüz septilyon', goal: { type: 'totalEarned', value: 1e26 }, reward: { money: 5e24, gems: 5 } },
  { id: 'b-ajans', title: 'Kalkınma hamlesi', goal: { type: 'unitLevel', unit: 'ajans', value: 1 }, reward: { money: 1e25, gems: 10 } },
];
