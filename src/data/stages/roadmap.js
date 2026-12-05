// Henüz içeriği (birimleri) eklenmemiş aşamalar. Geçişte görünürler; açılma koşulu ekranda yazar.
// İçerik eklenince ilgili aşama kendi veri dosyasına (örn. ilce.js) taşınır ve `units` kazanır.
// Ülke ve Dünya eşikleri TASLAKTIR; o aşamalar geliştirilirken dengelenecek.
export const ROADMAP = [
  {
    id: 'bolge',
    name: 'Bölge',
    subtitle: 'Büyük sanayi',
    unlock: {
      type: 'all',
      of: [
        { type: 'totalEarned', value: 2e21 },
        { type: 'unitLevel', unit: 'vali', value: 1 },
      ],
    },
  },
  { id: 'ulke', name: 'Ülke', subtitle: 'Holding ve mega tesisler', unlock: { type: 'totalEarned', value: 1e27 } },
  { id: 'dunya', name: 'Dünya', subtitle: 'Küresel imparatorluk', unlock: { type: 'totalEarned', value: 1e33 } },
];
