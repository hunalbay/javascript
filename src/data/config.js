// Merkezi ekonomi ve oyun ayarları. Denge değişiklikleri yalnızca burada yapılır;
// arayüz kodu bu değerleri doğrudan okumaz, ekonomi fonksiyonları üzerinden kullanır.
export const CONFIG = Object.freeze({
  click: Object.freeze({
    // Her "Üretim Yap" basışının taban kazancı
    base: 1,
    // Tıklama, saniyelik otomatik gelirin bu oranı kadar ek kazanç verir (0.05 = %5)
    incomeShare: 0.05,
    // Üst sınır: bir tıklama, taban kazanç × tıklama çarpanı + en fazla bu kadar saniyelik gelir kazandırır.
    // Tıklama bonusları aşamalar boyunca birikir; sınır olmasa hızlı tıklayan (veya otomatik tıklayan)
    // oyuncu ileri aşamalarda örnek oyuncudan günler önce biterdi.
    maxIncomeSeconds: 1,
  }),
  // Destek birimleri (doğrudan üretmeyen: Ağa, Kaymakam…): her `every` seviyede bonusları büyür.
  // Çarpan = 1 + step × taban(seviye / every) → 25'te ×2, 50'de ×3, 75'te ×4, 100'de ×5.
  support: Object.freeze({ every: 25, step: 1 }),
  // Dönüm noktaları: bir birim bu seviyelere ulaştığında geliri çarpanla katlanır.
  milestones: Object.freeze({
    levels: Object.freeze([25, 50, 100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000]),
    multiplier: 2,
  }),
  // Satın alma miktarı seçenekleri ('max' = paranın yettiği kadar)
  buyModes: Object.freeze([1, 10, 100, 'max']),
  // Çevrimdışı kazanç: sayfa kapalıyken geçen süre için.
  // Gelir ölçeği: bütün birim gelirleri × bu (bütün fiyatları aynı oranda büyütmekle eşdeğer).
  // Birim üretimleri ve seviye başına artış kullanıcı kararıyla iki katına çıkarıldı (1,3 → 2,6);
  // tempo bu yüzden kısalsa da yeniden dengelenmez (ölçüm README'de, bkz. tools/balance.js PROFILES).
  incomeScale: 2.6,
  // Çevrimdışı kazanç: üretim hiç durmaz ama patron yokken işler yavaşlar.
  //   0 – fullSeconds          : %100 (Uzun Mesai bu süreyi uzatır)
  //   sonrası                  : reducedEfficiency
  //   disorderStartSeconds'tan : iç karışıklık, saat başı disorderPerHour düşüş (Kâhya varken yok)
  //   her pestEverySeconds'ta  : bir haşere grubu birikir (pests.maxGroups'a kadar, grup başına pests.incomePenaltyPerGroup)
  //   verim hiçbir zaman floor'un altına inmez. Olayla duran birim de çevrimdışında floor oranında üretir.
  offline: Object.freeze({
    fullSeconds: 2 * 60 * 60,
    reducedEfficiency: 0.5,
    disorderStartSeconds: 6 * 60 * 60,
    disorderPerHour: 0.03,
    pestEverySeconds: 3 * 60 * 60,
    floor: 0.25,
    stepSeconds: 60, // hesap adımı (sayısal toplama)
    minNoticeSeconds: 60, // bundan kısa sürelerde kazanç sessizce eklenir, pencere açılmaz
    // Dönüşte reklamla katlama (TEST SİMÜLASYONU): 1. reklam ×3, ardından bir reklam daha ×7 (toplam).
    // Katlanan tutar en fazla adMaxSeconds'lık üretimdir (saniyelik gelir × süre); kısa aralarda kazancın tamamı katlanır.
    // Sınır olmadan ×7, reklam izleyenin temposunu ikiye katlıyordu (sade 36 / tam 12 gün aralığı tutmuyordu).
    adMultipliers: Object.freeze([3, 7]),
    adMaxSeconds: 10 * 60,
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
    multiplier: 4, // varsayılan çarpan (çark sonucu yoksa: eski kayıtlar)
    // Bereket Çarkı: süre bitmişken reklam izlenince çark döner, çıkan çarpan süre boyunca geçerlidir.
    // Dilimler eşit olasılıklı (×4, ×8, ×12); ortalama ×7,5: (4×3 + 8×3 + 12×2) / 8.
    // Kullanıcı kararı: tempo bu yüzden kısalsa da yeniden dengelenmez (ölçüm README'de).
    wheel: Object.freeze([8, 4, 12, 8, 4, 8, 12, 4]),
    respins: Infinity, // reklam izledikçe sınırsız yeniden çevirme
    durationSeconds: 60 * 60, // her izlemede eklenen süre (60 dk)
    maxSeconds: 4 * 60 * 60, // üst üste izlemede birikebilecek en fazla süre
  }),
  // Acil sipariş: sahneden arada bir bisikletli haberci geçer. Dokunup reklam izleyen,
  // birkaç dakikalık üretimini peşin alır (TEST SİMÜLASYONU). Yalnızca oyun açıkken çıkar, kaydedilmez.
  offer: Object.freeze({
    firstSeconds: 4 * 60, // oyuna girdikten sonra ilk haberciye kadar
    delaySeconds: Object.freeze([6 * 60, 10 * 60]), // sonraki haberciler arası (en az, en çok)
    visibleSeconds: 24, // haberci sahnede bu kadar kalır (başka aşamadaysa otherStageVisibleSeconds)
    otherStageChance: 0.4, // haberci bu olasılıkla bakılmayan başka bir açık aşamada çıkar
    otherStageVisibleSeconds: 40, // oraya gitmeye vakit olsun
    rewardSeconds: 3 * 60, // ödül: bu kadar saniyelik taban gelir
  }),
  // Haşereler: sahnede gezen, dokunarak temizlenen canlılar (tür verisi: data/pests).
  pests: Object.freeze({
    firstSpawnSeconds: 12, // oyuna girdikten sonra ilk haşereye kadar
    spawnDelaySeconds: Object.freeze([22, 55]), // sonraki haşereler arası rastgele bekleme (en az, en çok)
    maxGroups: 3, // bir aşamada aynı anda en fazla bu kadar haşere grubu (sürü = 1 grup)
    // Diğer açık aşamalar: bakılan aşamadan bağımsız ikinci bir sayaçla haşere çıkar
    // (aşama noktasında kırmızı işaret görünür). Bakılan aşamanın temposu değişmez.
    otherStagesDelaySeconds: Object.freeze([45, 100]),
    // Ayar düğmeleri (yönetici modunda oyun içinden de değiştirilebilir, bkz. state.admin.tuning):
    goldMultiplier: 0.45, // her haşerenin altın (para) ödülü × bu
    gemChanceScale: 1, // her türün elmas olasılığı × bu (olasılık en fazla %100)
    frequency: 1, // haşere çıkma sıklığı × bu (2 = iki kat sık)
    minGold: 5, // gelir yokken bile her haşere en az bu kadar altın verir
    incomePenaltyPerGroup: 0.04, // sahnedeki her grup otomatik geliri %4 düşürür
    maxIncomePenalty: 0.2, // toplam düşüş en fazla %20
    escapeSeconds: 1.2, // ömrünün son bu kadar saniyesinde haşere kaçmaya başlar (görsel)
    maxStepSeconds: 0.5, // sekme uzun süre arka planda kalınca haşereler bir anda yaşlanmasın
  }),
  // Olaylar: rastgele bir birimde sorun çıkar (kavga, yem bitmesi...). Çözülene kadar o birim üretmez.
  // Olay yalnızca oyun açıkken başlar; çözülmeden çıkılırsa birim çevrimdışında da üretmez.
  incidents: Object.freeze({
    firstDelayMinutes: 20, // yeni oyunda ilk olaya kadar (oyun süresi değil duvar saati)
    intervalHours: Object.freeze([3, 5]), // bir olay çözüldükten sonra sıradakine kadar (en az, en çok)
    taps: Object.freeze([10, 15]), // çözmek için gereken dokunuş (en az, en çok)
    retrySeconds: 60, // uygun birim yoksa tekrar deneme aralığı
  }),
  // Günlük giriş ödülü: her takvim gününde bir kez alınır. Art arda günlerde sıradaki ödül gelir;
  // bir gün atlanırsa seri baştan başlar (resetOnMiss). incomeSeconds: o kadar saniyelik taban gelir.
  daily: Object.freeze({
    rewards: Object.freeze([
      Object.freeze({ gems: 1 }),
      Object.freeze({ incomeSeconds: 5 * 60 }),
      Object.freeze({ gems: 2 }),
      Object.freeze({ incomeSeconds: 10 * 60 }),
      Object.freeze({ gems: 2 }),
      Object.freeze({ incomeSeconds: 15 * 60 }),
      Object.freeze({ gems: 4, incomeSeconds: 30 * 60 }),
    ]),
    resetOnMiss: true,
    minMoney: 100, // gelir henüz yokken para ödülünün alt sınırı
  }),
  // Prestij (Yeni Ülkede Başla): ilk usta adayı çıkınca açılır, oyuncu istediği an sıfırlar.
  // Ustalar kalıcı gelir bonusu verir (bkz. economy/prestige.js).
  prestige: Object.freeze({
    // Usta adayı = taban((bu turdaki toplam kazanç / divisor) ^ exponent); ilk usta ~1. gün.
    // Ölçüm (örnek oyuncu): hiç sıfırlamayan ~15,5 gün; ustaları 2 katına çıkınca sıfırlayan ~15,3, 4 katında ~11,5 gün
    // (tam oyuncu, hedef ≥12 gün civarı); %25'te hemen sıfırlayan ~26 gün (erken sıfırlamak kârlı değil).
    divisor: 3e12,
    exponent: 0.17,
    perShare: 0.05, // her usta bütün otomatik geliri %5 artırır (toplanır)
    profitableRatio: 0.25, // yeni ustalar mevcutların bu oranından azsa "pek kârlı değil" uyarısı
  }),
  // Üretim döngüsü: gelirli birimler parayı her döngü sonunda topluca öder (alttaki sarı çubuk).
  // Ödeme = saniyelik gelir × döngü süresi, yani ortalama gelir ve denge değişmez.
  // Süre: aşamadaki sırasına göre taban süre (birimde `cycleSeconds` varsa o)
  //       × levelFactor ^ (seviye − 1)  → her seviye süreyi biraz kısaltır
  //       × starFactor ^ yıldız          → her dönüm noktası (25, 50, 100…) ayrıca çok kısaltır.
  // minSeconds'a inince döngü "tam hız"a geçer: para sürekli akar, çubuk dolu ve çizgili akar.
  cycle: Object.freeze({
    baseSeconds: Object.freeze([1.5, 3, 6, 10, 16]),
    levelFactor: 0.985,
    starFactor: 0.75,
    minSeconds: 0.5,
    // Kısalan süre geliri de artırır (taban süre / şu anki süre): tur başına ödeme her seviyede büyür.
    // Kullanıcı kararı; tempo bu yüzden kısalsa da yeniden dengelenmez.
    speedBoostsIncome: true,
  }),
  loop: Object.freeze({
    // Arayüz en fazla bu aralıkla yenilenir (ms). Hesaplama her karede yapılır.
    renderIntervalMs: 100,
  }),
});
