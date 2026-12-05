// Henüz içeriği (birimleri) eklenmemiş aşamalar. Geçişte görünürler; açılma koşulu ekranda yazar.
// İçerik eklenince ilgili aşama kendi veri dosyasına (örn. ilce.js) taşınır ve `units` kazanır.
// Dünya eşiği TASLAKTIR; o aşamalar geliştirilirken dengelenecek.
export const ROADMAP = [
  {
    id: 'ulke',
    name: 'Ülke',
    subtitle: 'Holding ve mega tesisler',
    unlock: {
      type: 'all',
      of: [
        { type: 'totalEarned', value: 6.5e26 },
        { type: 'unitLevel', unit: 'ajans', value: 1 },
      ],
    },
  },
  { id: 'dunya', name: 'Dünya', subtitle: 'Küresel imparatorluk', unlock: { type: 'totalEarned', value: 1e33 } },
];
