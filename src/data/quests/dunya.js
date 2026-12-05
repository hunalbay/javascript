// DÜNYA görevleri (alanlar için bkz. koy.js). Ülke görevleri bitince sırayla gelir.
// Sıradaki aşama olmadığı için ödüller, Küresel Patron eşiğinin %5'ini geçmez (tests/stages.test.js).
export const dunyaQuests = [
  { id: 'd-diplomat', title: 'İlk anlaşma', goal: { type: 'unitLevel', unit: 'diplomat', value: 1 }, reward: { money: 3e29, gems: 3 } },
  { id: 'd-diplomat10', title: 'Diplomasi trafiği', goal: { type: 'unitLevel', unit: 'diplomat', value: 10 }, reward: { money: 1.5e30 } },
  { id: 'd-uydu', title: 'Yörüngedeyiz', goal: { type: 'unitLevel', unit: 'uydu', value: 1 }, reward: { money: 5e30, gems: 3 } },
  { id: 'd-ds', title: 'İlk desilyon', goal: { type: 'totalEarned', value: 1e33 }, reward: { money: 1e32 } },
  { id: 'd-tik', title: 'Dünya rekoru', goal: { type: 'clicks', value: 150000 }, reward: { money: 2e32, gems: 3 } },
  { id: 'd-10ds', title: 'On desilyon', goal: { type: 'totalEarned', value: 1e34 }, reward: { money: 1e33, gems: 5 } },
  { id: 'd-kargo', title: 'Kıtalar arası', goal: { type: 'unitLevel', unit: 'kargo', value: 1 }, reward: { money: 1e32, gems: 3 } },
  { id: 'd-ips', title: 'Dünyanın devi', goal: { type: 'incomePerSecond', value: 1e31 }, reward: { money: 3e33, gems: 3 } },
  { id: 'd-diplomat50', title: 'Barış masası', goal: { type: 'unitLevel', unit: 'diplomat', value: 50 }, reward: { money: 8e33, gems: 3 } },
  { id: 'd-uzay', title: 'Fırlatma başarılı', goal: { type: 'unitLevel', unit: 'uzay', value: 1 }, reward: { money: 2e34, gems: 5 } },
  { id: 'd-ud', title: 'İlk undesilyon', goal: { type: 'totalEarned', value: 1e36 }, reward: { money: 1e35, gems: 5 } },
  { id: 'd-yapayzeka', title: 'Makine uyandı', goal: { type: 'unitLevel', unit: 'yapayzeka', value: 1 }, reward: { money: 4e35, gems: 5 } },
  { id: 'd-100ud', title: 'Yüz undesilyon', goal: { type: 'totalEarned', value: 1e38 }, reward: { money: 5e36, gems: 5 } },
  { id: 'd-patron', title: 'Dünyanın patronu', goal: { type: 'unitLevel', unit: 'patron', value: 1 }, reward: { money: 1e37, gems: 10 } },
];
