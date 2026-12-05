// ÜLKE görevleri (alanlar için bkz. koy.js). Bölge görevleri bitince sırayla gelir.
// Ödüller, sıradaki aşamanın eşiğinin %5'ini geçmez (tests/stages.test.js).
export const ulkeQuests = [
  { id: 'u-plaza', title: 'Plazaya taşındık', goal: { type: 'unitLevel', unit: 'plaza', value: 1 }, reward: { money: 5e23, gems: 3 } },
  { id: 'u-plaza10', title: 'Kat kat ofis', goal: { type: 'unitLevel', unit: 'plaza', value: 10 }, reward: { money: 2e24 } },
  { id: 'u-havalimani', title: 'İlk uçuş', goal: { type: 'unitLevel', unit: 'havalimani', value: 1 }, reward: { money: 1e25, gems: 3 } },
  { id: 'u-ok', title: 'İlk oktilyon', goal: { type: 'totalEarned', value: 1e27 }, reward: { money: 1e26 } },
  { id: 'u-tik', title: 'Mesai rekoru', goal: { type: 'clicks', value: 100000 }, reward: { money: 2e26, gems: 3 } },
  { id: 'u-10ok', title: 'On oktilyon', goal: { type: 'totalEarned', value: 1e28 }, reward: { money: 1e27, gems: 5 } },
  { id: 'u-baraj', title: 'Su tutuldu', goal: { type: 'unitLevel', unit: 'baraj', value: 1 }, reward: { money: 1e26, gems: 3 } },
  { id: 'u-ips', title: 'Ülkenin devi', goal: { type: 'incomePerSecond', value: 1e25 }, reward: { money: 5e27, gems: 3 } },
  { id: 'u-plaza50', title: 'Yönetim kurulu', goal: { type: 'unitLevel', unit: 'plaza', value: 50 }, reward: { money: 1e28, gems: 3 } },
  { id: 'u-tersane', title: 'Denize indirildi', goal: { type: 'unitLevel', unit: 'tersane', value: 1 }, reward: { money: 3e28, gems: 5 } },
  { id: 'u-nn', title: 'İlk nonilyon', goal: { type: 'totalEarned', value: 1e30 }, reward: { money: 1e29, gems: 5 } },
  { id: 'u-teknopark', title: 'Çip üretildi', goal: { type: 'unitLevel', unit: 'teknopark', value: 1 }, reward: { money: 5e29, gems: 5 } },
  { id: 'u-100nn', title: 'Yüz nonilyon', goal: { type: 'totalEarned', value: 1e32 }, reward: { money: 5e30, gems: 5 } },
  { id: 'u-holding', title: 'Başkanlık koltuğu', goal: { type: 'unitLevel', unit: 'holding', value: 1 }, reward: { money: 1e31, gems: 10 } },
];
