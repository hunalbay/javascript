// Henüz içeriği (birimleri) eklenmemiş aşamalar. Geçişte görünürler; açılma koşulu ekranda yazar.
// İçerik eklenince ilgili aşama kendi veri dosyasına (örn. ilce.js) taşınır ve `units` kazanır.
// Bütün eşikler dengelenmiştir (npm run balance).
export const ROADMAP = [
  {
    id: 'dunya',
    name: 'Dünya',
    subtitle: 'Küresel imparatorluk',
    unlock: {
      type: 'all',
      of: [
        { type: 'totalEarned', value: 4.5e32 },
        { type: 'unitLevel', unit: 'holding', value: 1 },
      ],
    },
  },
];
