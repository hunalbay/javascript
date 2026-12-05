// Henüz içeriği (birimleri) eklenmemiş aşamalar. Geçişte görünürler; açılma koşulu ekranda yazar.
// İçerik eklenince ilgili aşama kendi veri dosyasına (örn. ilce.js) taşınır ve `units` kazanır.
// İl ve sonrasının eşikleri TASLAKTIR; o aşamalar geliştirilirken dengelenecek.
export const ROADMAP = [
  {
    id: 'ilce',
    name: 'İlçe',
    subtitle: 'Esnaflık ve atölyeler',
    unlock: {
      type: 'all',
      of: [
        { type: 'totalEarned', value: 50_000_000_000 },
        { type: 'unitLevel', unit: 'aga', value: 1 },
      ],
    },
  },
  { id: 'il', name: 'İl', subtitle: 'Sanayileşme', unlock: { type: 'totalEarned', value: 1e15 } },
  { id: 'bolge', name: 'Bölge', subtitle: 'Büyük sanayi', unlock: { type: 'totalEarned', value: 1e20 } },
  { id: 'ulke', name: 'Ülke', subtitle: 'Holding ve mega tesisler', unlock: { type: 'totalEarned', value: 1e26 } },
  { id: 'dunya', name: 'Dünya', subtitle: 'Küresel imparatorluk', unlock: { type: 'totalEarned', value: 1e33 } },
];
