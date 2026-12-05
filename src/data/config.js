// Merkezi ekonomi ve oyun ayarları. Denge değişiklikleri yalnızca burada yapılır;
// arayüz kodu bu değerleri doğrudan okumaz, ekonomi fonksiyonları üzerinden kullanır.
export const CONFIG = Object.freeze({
  click: Object.freeze({
    // Her "Üretim Yap" basışının taban kazancı
    base: 1,
    // Tıklama, saniyelik otomatik gelirin bu oranı kadar ek kazanç verir (0.05 = %5)
    incomeShare: 0.05,
  }),
  // Dönüm noktaları: bir birim bu seviyelere ulaştığında geliri çarpanla katlanır.
  milestones: Object.freeze({
    levels: Object.freeze([25, 50, 100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000]),
    multiplier: 2,
  }),
  // Satın alma miktarı seçenekleri ('max' = paranın yettiği kadar)
  buyModes: Object.freeze([1, 10, 100, 'max']),
  // Çevrimdışı kazanç: sayfa kapalıyken geçen süre için.
  offline: Object.freeze({
    maxSeconds: 2 * 60 * 60, // en fazla 2 saat sayılır
    efficiency: 0.5, // normal gelirin %50'si
    minNoticeSeconds: 60, // bundan kısa sürelerde kazanç sessizce eklenir, pencere açılmaz
  }),
  save: Object.freeze({
    key: 'fabrika-tycoon:save',
    backupKey: 'fabrika-tycoon:save:backup',
    // Okunamayan kayıt silinmez, kurtarma için buraya taşınır
    recoveryKey: 'fabrika-tycoon:save:recovery',
    autosaveMs: 10_000,
    exportPrefix: 'FT1:',
  }),
  quests: Object.freeze({
    activeCount: 3, // aynı anda gösterilen aktif görev sayısı
  }),
  // TEST SİMÜLASYONU: gerçek reklam yok. Düğme yalnızca ödül akışını denemek içindir.
  adBoost: Object.freeze({
    multiplier: 2, // kazanç çarpanı
    durationSeconds: 60 * 60, // her izlemede eklenen süre (60 dk)
    maxSeconds: 4 * 60 * 60, // üst üste izlemede birikebilecek en fazla süre
  }),
  loop: Object.freeze({
    // Arayüz en fazla bu aralıkla yenilenir (ms). Hesaplama her karede yapılır.
    renderIntervalMs: 100,
  }),
});
