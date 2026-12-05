// Henüz içeriği (birimleri) eklenmemiş aşamalar. Geçişte görünürler; açılma koşulu ekranda yazar.
// İçerik eklenince ilgili aşama kendi veri dosyasına (örn. ilce.js) taşınır ve `units` kazanır.
// Bölge ve sonrasının eşikleri TASLAKTIR; o aşamalar geliştirilirken dengelenecek.
export const ROADMAP = [
  {
    id: 'il',
    name: 'İl',
    subtitle: 'Sanayileşme',
    unlock: {
      type: 'all',
      of: [
        { type: 'totalEarned', value: 1e16 },
        { type: 'unitLevel', unit: 'kaymakam', value: 1 },
      ],
    },
  },
  { id: 'bolge', name: 'Bölge', subtitle: 'Büyük sanayi', unlock: { type: 'totalEarned', value: 1e20 } },
  { id: 'ulke', name: 'Ülke', subtitle: 'Holding ve mega tesisler', unlock: { type: 'totalEarned', value: 1e26 } },
  { id: 'dunya', name: 'Dünya', subtitle: 'Küresel imparatorluk', unlock: { type: 'totalEarned', value: 1e33 } },
];
