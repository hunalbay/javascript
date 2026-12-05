// Merkezi ekonomi ve oyun ayarları. Denge değişiklikleri yalnızca burada yapılır;
// arayüz kodu bu değerleri doğrudan okumaz, ekonomi fonksiyonları üzerinden kullanır.
export const CONFIG = Object.freeze({
  click: Object.freeze({
    // Her "Üretim Yap" basışının taban kazancı
    base: 1,
    // Tıklama, saniyelik otomatik gelirin bu oranı kadar ek kazanç verir (0.05 = %5)
    incomeShare: 0.05,
  }),
  loop: Object.freeze({
    // Arayüz en fazla bu aralıkla yenilenir (ms). Hesaplama her karede yapılır.
    renderIntervalMs: 100,
  }),
});
