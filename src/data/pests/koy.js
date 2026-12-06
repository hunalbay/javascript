// Köy haşereleri. Yalnızca veri: denge değerleri buradan değiştirilir.
//
// Alanlar:
//   weight     çıkma ağırlığı (diğerlerine göre ne sıklıkla çıkar)
//   hp         temizlemek için gereken dokunuş sayısı
//   lifetime   temizlenmezse kaç saniye sonra kaçar
//   speed      görsel hareket hızı (1 = normal)
//   swarm      (isteğe bağlı) aynı anda kaç tane birlikte çıkar; sürü tek grup sayılır
//   reward     her biri temizlenince: incomeSeconds × saniyelik gelir + clicks × tıklama değeri,
//              gems = elmas, gemChance = elmasın çıkma olasılığı (yoksa 1)
//   swarmBonus (isteğe bağlı) sürünün tamamı temizlenince gemChance olasılıkla gems elmas
export const koyPests = [
  {
    id: 'bocek',
    name: 'Böcek',
    weight: 50,
    hp: 1,
    lifetime: 12,
    speed: 1,
    reward: { incomeSeconds: 8, clicks: 4 },
  },
  {
    id: 'fare',
    name: 'Fare',
    weight: 25,
    hp: 3,
    lifetime: 14,
    speed: 0.8,
    reward: { incomeSeconds: 45, clicks: 20 },
  },
  {
    id: 'cekirge',
    name: 'Çekirge',
    weight: 18,
    hp: 1,
    lifetime: 11,
    speed: 1.3,
    swarm: 4,
    reward: { incomeSeconds: 5, clicks: 2 },
    swarmBonus: { gemChance: 0.15, gems: 1 },
  },
  {
    id: 'altin-bocek',
    name: 'Altın Böcek',
    weight: 7,
    hp: 1,
    lifetime: 7,
    speed: 1.8,
    reward: { incomeSeconds: 10, clicks: 5, gems: 1, gemChance: 0.5 },
  },
];
