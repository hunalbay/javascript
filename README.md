# Fabrika Tycoon

Fabrika temalı bir idle/clicker oyunu. Tarayıcıda çalışır, arayüzü dikey telefon ekranı için tasarlanmıştır.
PC'de telefon oranlı oyun alanı ekranın ortasında gösterilir.

> Oyun adı geçicidir. Değiştirmek için `src/i18n/tr.js` → `game.name` ve `index.html` → `<title>` güncellenir.

## Komutlar

```bash
npm install       # bağımlılıkları kur
npm run dev       # geliştirme sunucusu (http://localhost:5173)
npm test          # Vitest testleri
npm run build     # dist/ klasörüne derle
npm run oyun      # tek dosyalık oyun: oyun/FabrikaTycoon.html (çift tıklayınca açılır)
npm run preview   # derlenmiş sürümü önizle
```

## Klasör yapısı

```
index.html              giriş sayfası
src/
  main.js               açılış: stilleri yükler, uygulamayı başlatır
  data/config.js        merkezi ekonomi ayarları (tıklama, dönüm noktaları, satın alma modları)
  data/stages/          aşama verileri: koy.js (6 birim, fiyat/gelir/etki/kilit), index.js (aşama sırası)
  data/upgrades/        tek seferlik yükseltmeler (aşama başına dosya)
  data/quests/          görev zinciri (aşama başına dosya)
  core/                 arayüzden bağımsız mantık: state, game (tıklama/gelir), gameLoop, navigation
  economy/              saf formüller: formulas (fiyat, toplu alım, dönüm noktası), income (gelir, bonuslar),
                        purchase (satın alma teklifi), unlocks (kilit koşulları), numbers (Türkçe sayı biçimi)
  core/selectors.js     arayüz için hazır görünüm verisi (birim satırları)
  core/boot.js          açılış: kaydı yükle, çevrimdışı kazancı ekle
  economy/offline.js    çevrimdışı kazanç hesabı
  economy/unlocks.js    ortak koşul sistemi (birim/yükseltme kilitleri ve görev hedefleri)
  economy/boosts.js     Bereket Çarkı: reklam ödülü çarpanı ve süresi (TEST SİMÜLASYONU)
  assets/rooms/         atölye panelleri (birim satırlarındaki hareketli sahneler)
  economy/upgrades.js, quests.js   yükseltme durumu, aktif görevler
  systems/              save (kayıt, doğrulama, yedek, dışa/içe aktarma), migrations (sürüm dönüştürme), autosave
  ui/                   app.js, dom.js, components/ (hud, bottomNav, produceButton, buyModeToggle, unitRow…), screens/
  assets/icons/         SVG ikonlar; units/koy.js birim portreleri — gerçek illüstrasyonlar buradan değiştirilir
  i18n/tr.js            arayüzdeki bütün Türkçe metinler
  styles/               tokens.css (tasarım değişkenleri), base, layout, components/
tests/                  Vitest testleri
```

## Geliştirme durumu

| Adım | İçerik | Durum |
|---|---|---|
| 1 | İskelet: telefon çerçevesi, tasarım değişkenleri, HUD, alt menü, boş sekmeler | ✅ |
| 2 | Çekirdek: oyun durumu, oyun döngüsü, Üretim Yap, sayı biçimlendirme | ✅ |
| 3 | Ekonomi: 6 Köy birimi, toplu satın alma, formüller | ✅ |
| 4 | Kayıt ve çevrimdışı kazanç | ✅ |
| 5 | Görevler, yükseltmeler, test amaçlı reklam düğmesi | ✅ |
| 6 | Köy sahnesi, animasyonlar, aşama geçişi | ✅ |
| 7 | Haşereler ve olaylar | ✅ |
| 8 | Elmas marketi (Kâhya dahil) | ✅ |
| 9 | Hediye ve yönetici kodları | ✅ |
| 10 | Köy dengesi: örnek oyuncuya göre 1 gün | ✅ |
| 11 | Test ve cilalama | ✅ |
| 12 | İlçe aşaması: 6 birim, sahne, 15 yükseltme, 14 görev, haşereler, olaylar; denge 3 gün | ✅ |
| 13 | İl aşaması: 6 birim, sahne, 15 yükseltme, 14 görev, haşereler, olaylar; denge 5 gün | ✅ |
| 14 | Bölge aşaması: 6 birim, sahne, 15 yükseltme, 14 görev, haşereler, olaylar; denge 7 gün | ✅ |
| 15 | Ülke aşaması: 6 birim, sahne, 15 yükseltme, 14 görev, haşereler, olaylar; denge 9 gün | ✅ |
| 16 | Üst barda satın alma miktarı düğmesi; dönüm noktası yıldızları | ✅ |
| 17 | Köy atölye panelleri (hareketli birim sahneleri) | ✅ |
| 18 | Bereket Çarkı, acil sipariş (haberci), Çark Ustası (sonradan kaldırıldı) | ✅ |
| 19 | Dünya aşaması (son): 6 birim, sahne, 15 yükseltme, 14 görev, haşereler, olaylar, final penceresi; denge 11 gün | ✅ |
| 20 | Prestij (Yeniden Kuruluş): miras hisseleri, kalıcı gelir çarpanı | ✅ |
| 21 | Bütün aşamalar için atölye panelleri (30 yeni panel) | ✅ |
| 22 | Prestij sonrası tekrar görevleri; prestij dengesi market taşınarak yeniden ölçüldü | ✅ |
| 23 | Günlük giriş ödülü (7 günlük seri) ve 32 başarım; denge yeniden ölçüldü (36 gün korunur) | ✅ |
| 24 | Üretim döngüleri: birimler parayı döngü sonunda öder, sarı döngü çubuğu, tam hızda çizgili çubuk | ✅ |
| 25 | Haşereler daha sık; elmas olasılıklı ve daha nadir; her haşere altın verir; yönetici ayarları (altın, elmas şansı, sıklık) | ✅ |
| 26 | Destek birimleri (doğrudan üretmeyen) her 25 seviyede büyür: ×2, ×3, ×4… | ✅ |
| 27 | Yönetici: postacı ödülü süresi (5 dk–2 saat, elle dakika, şimdi çağır); tıklama görevleri kısaltıldı | ✅ |
| 28 | Çevrimdışı üretim hiç durmaz (2 sa tam, sonra %50, haşere/karışıklık, alt sınır %25), esprili karşılama; tek dosyalık yönetici sayfası; açık anahtar eklendi | ✅ |
| 29 | Herkese açık hediye kodları: kod adı, geçerlilik süresi; her kayıtta bir kez | ✅ |
| 30 | Döngü süresi her seviyede kısalır; tam hıza 50–200. seviyede ulaşılır | ✅ |
| 31 | Destek birimleri açılınca +%100, her seviyede +%25 (aşama çarpanlarıyla denge korundu) | ✅ |
| 32 | Prestij "Yeni Ülkede Başla": tecrübe puanları katlanır, her ülke öncekinden hızlı (36→28→22→19→16 gün…); böcek ödülü büyük ve altın simgeli yazıyla | ✅ |
| 33 | Haşereler ve postacı diğer açık aşamalarda da çıkar; aşama noktası ve okta uyarı | ✅ |
| 34 | Çark etkisi görünür: gelir yazısının yanında ×çarpan rozeti, çark penceresinde "+çarksız → +çarkla" gelir | ✅ |
| 35 | Prestij yeniden: **Ustalar** (usta başına +%5, toplanır), ~1. gün açılır, %25 altı uyarı ve kârlılık çubuğu | ✅ |
| 36 | Dönüşte reklamla ×3, ardından "bir reklam daha" ile ×7 (en fazla 10 dk'lık üretim katlanır) | ✅ |
| 37 | Tempo üç oyuncu tipine göre: sade 36 gün, her şeyi kullanan (reklam, böcek, elmas, usta) ~12 gün | ✅ |
| 38 | Bulut kaydı: claude.ai bağlantısında ilerleme hesaba bağlı saklanır (telefonda sıfırlanma sorunu) | ✅ |
| 39 | GitHub Pages yayını (`npm run pages` → `docs/`), ana ekrana eklenebilir uygulama simgesi | ✅ |
| 40 | Çark ×4/×8/×12, reklamla sınırsız yeniden çevirme (Çark Ustası kaldırıldı, elmas iade); birim üretimleri ×2 — tempo bilerek dengelenmedi | ✅ |
| 41 | Döngü hız bonusu: süre kısaldıkça saniyelik gelir aynı oranda artar, tur başına ödeme her seviyede büyür | ✅ |

## Yeni aşama eklemek

1. `src/data/stages/` altına aşama dosyası ekle (örnek: `koy.js`). Birim kimlikleri bütün aşamalarda benzersiz olmalı.
   Açılma koşulunu (`unlock`) `src/data/stages/roadmap.js` içindeki taslaktan al. Aşamanın birimleri,
   kendi koşulları sağlansa bile aşama açılmadan satın alınamaz (`economy/unlocks.js` → `isUnlocked`).
2. `src/data/stages/index.js` içindeki `STAGES` listesine ekle ve `ROADMAP` listesinden çıkar.
3. Birim portrelerini `src/assets/icons/units/` altına ekleyip `src/assets/icons/index.js` içinde bağla.
   Sahne çizimini `src/assets/scenes/` altına ekleyip `scenes/index.js` içinde bağla. Birim satın alınınca
   görünmesi gereken katmanlara `data-requires="birimId"` ver. Sahne yoksa kilitli siluet gösterilir.

4. Yükseltmeleri `src/data/upgrades/`, görevleri `src/data/quests/`, haşereleri `src/data/pests/` altına ekleyip
   ilgili `index.js` listelerine bağla. Yeni olay efektlerinin çizimi `src/assets/incidents/`, haşere çizimleri
   `src/assets/pests/` içindedir.
5. Tempoyu `npm run balance -- ref <sonraki aşama>` ile ölç ve `tests/` altına bir tempo testi ekle.

Motor kodunda (economy/, core/) değişiklik gerekmez.
- Birim etkileri: `clickBoost`, `groupBoost`, `stageBoost`
- Yükseltme etkileri: `unitMultiplier`, `clickMultiplier`, `stageMultiplier`
- Koşullar (kilit ve görev hedefi): `always`, `totalEarned`, `unitLevel`, `clicks`, `upgradesBought`, `incomePerSecond`,
  ve birden fazla koşulu birleştiren `all` (ilerleme en geride kalan koşula göre hesaplanır)

## Aşama yol haritası

Aşamalar sırayla açılır. Oyuncu açık aşamaları ve sıradaki kilitli aşamayı görebilir (sahnede oklar veya
kaydırma ile). Kilitli aşamada açılma koşulları ilerleme çubuklarıyla gösterilir. Altı aşamanın hepsi
oynanabilir; `roadmap.js` şu an boştur (yeni bir aşama eklenirse taslağı önce oraya yazılabilir, koşulu
sağlanınca "yakında" olarak görünür).

| Aşama | Açılma koşulu |
|---|---|
| İlçe | Toplam 50 Mr kazanç + Köy Ağası 1. seviye |
| İl | Toplam 10 Kt kazanç + Kaymakam 1. seviye |
| Bölge | Toplam 1,2 Sk kazanç + Vali 1. seviye |
| Ülke | Toplam 650 Sp kazanç + Kalkınma Ajansı 1. seviye |
| Dünya | Toplam 450 Nn kazanç + Holding Başkanı 1. seviye |

## Denge ve tempo

Tempo, özellikleri ne kadar kullandığına göre üç oyuncu tipiyle ölçülür (`tools/balance.js` → `PROFILES`):

| Oyuncu | Nasıl oynar | Oyun sonu |
|---|---|---|
| **Sade** (`sade`) | günde 20 dk (2 × 10 dk), reklam izlemez, böceklere dokunmaz, elmas harcamaz, sıfırlamaz | ~16. gün |
| **Örnek** (`ref`) | günde 30 dk (3 × 10 dk), reklam izler (dönüşte ×3 → ×7 dahil), böcek, elmas, market | ~4,5. gün |
| **Tam** (`tam`) | örnek oyuncu + ustaları ~4 katına çıkınca yeni ülkede başlar | ~3. gün |

**Güncel karar:** çark ×4/×8/×12, birim üretimleri ×2 (`incomeScale` 1,3 → 2,6) ve döngü hız bonusu yapıldı; tempo
bilerek yeniden dengelenmedi. Öncesinde sade 36, örnek 16, tam 12 gündü (yalnızca çark ve ×2 ile 23 / 6 / 4,5). Simülasyon yeniden çevirmeyi kullanmaz; ×12 gelene kadar
çeviren oyuncu daha da hızlı biter.
Sade oyuncunun aşama zamanları: İlçe 1. gün (ilk oturum), İl 2. akşam, Bölge 5., Ülke 8. (sabah), Dünya 12. (akşam), son 16. gün akşamı.
Aşağıdaki ayrıntılı aşama tabloları eski ölçümdür; aşama testleri (`tests/ilce.test.js` …) güncel sade ölçümüyle çalışır.

Köy için ölçülen (simülasyon, `npm run balance`):

| Oyuncu | İlçe açılışı | Aktif oyun |
|---|---|---|
| Örnek oyuncu (3 tık/sn) | 1. gün 20:08 (akşam oturumu) | 28 dk |
| Örnek oyuncu, hızlı (5 tık/sn) | 1. gün 20:05 | 25 dk |
| Örnek oyuncu, yavaş (2 tık/sn) | 2. gün 08:00 | 30 dk |
| Günde 10 dk, reklamsız | 5. gün | 44 dk |

İlk oturumda Ağa dışındaki bütün birimler açılır (hızlı başlangıç), ikinci oturumda Ağa ve yükseltmelerin
çoğu gelir, üçüncü oturumda son yükseltmeler alınır ve İlçe açılır. Çevrimdışı kazanç ilerlemenin büyük
kısmını oluşturur; bu yüzden oyuncu gün içinde birkaç kez geri döner.

İlçe için ölçülen (`npm run balance`, İl açılana kadar):

| Oyuncu | İl açılışı | İlçe süresi | Toplam aktif oyun |
|---|---|---|---|
| Örnek oyuncu (3 tık/sn) | 4. gün 20:00 | 3 gün | 110 dk |
| Örnek oyuncu, hızlı (5 tık/sn) | 4. gün 13:00 | ~2,7 gün | 100 dk |
| Örnek oyuncu, yavaş (2 tık/sn) | 5. gün 08:00 | ~3 gün | 120 dk |
| Günde 10 dk, reklamsız | 17. gün | ~12 gün | 160 dk |

İlçe'de her oturumda yeni bir birim ya da yükseltme gelir: 2. gün Demirci ve Marangozhane, 3. gün
Değirmen ve Traktörler, 4. gün akşam Kaymakam alınır ve İl açılır. Kaymakam'ın fiyatı (`ilce.js`)
İl'in ne zaman açılacağını belirleyen ana ayardır. Köy birimleri İlçe'de de üretmeye devam eder;
Traktörler Köy'deki Çiftçileri, "Köy Yolu" yükseltmesi bütün Köy'ü güçlendirir.

İl için ölçülen (`npm run balance -- ref bolge`):

| Oyuncu | Bölge açılışı | İl süresi | Toplam aktif oyun |
|---|---|---|---|
| Örnek oyuncu (3 tık/sn) | 9. gün 20:00 | 5 gün | 260 dk |
| Örnek oyuncu, hızlı (5 tık/sn) | 8. gün 20:00 | ~4,3 gün | 230 dk |
| Örnek oyuncu, yavaş (2 tık/sn) | 10. gün 08:00 | ~5 gün | 270 dk |

İl'de her gün yeni bir birim gelir: 5. gün Tekstil, 6. gün Konserve, 7. gün Kamyonlar, 8. gün Santral,
9. gün akşam Vali ve Bölge. Ana ayarlar: birimlerin açılma eşikleri ve Vali'nin fiyatı (`il.js`),
Bölge eşiği (`roadmap.js`). Santral İlçe'deki Un Değirmenini, "Çevre Yolu" yükseltmesi bütün İlçe'yi
güçlendirir. Günde 10 dk oynayan, reklam izlemeyen oyuncu için İl 30 günde bitmez; hedefler örnek
oyuncuya göredir.

Bölge için ölçülen (`npm run balance -- ref ulke`):

| Oyuncu | Ülke açılışı | Bölge süresi | Toplam aktif oyun |
|---|---|---|---|
| Örnek oyuncu (3 tık/sn) | 16. gün 20:06 | 7 gün | 476 dk |
| Örnek oyuncu, hızlı (5 tık/sn) | 14. gün 20:00 | 6 gün | 410 dk |
| Örnek oyuncu, yavaş (2 tık/sn) | 17. gün 20:00 | ~7,5 gün | 500 dk |

Bölge'de birimler: 10. gün Çelik, 11. gün Otomobil, 12. gün Trenler, 14. gün Liman, 15. gün akşam
Kalkınma Ajansı, 16. gün akşam Ülke. Konteyner Limanı İl'deki Kamyonları, "Sanayi Sitesi" yükseltmesi bütün İl'i
güçlendirir.

Ülke için ölçülen (`npm run balance -- ref dunya`):

| Oyuncu | Dünya açılışı | Ülke süresi | Toplam aktif oyun |
|---|---|---|---|
| Örnek oyuncu (3 tık/sn) | 25. gün 13:00 | 9 gün | 730 dk |
| Örnek oyuncu, hızlı (5 tık/sn) | 22. gün 08:00 | ~8 gün | 640 dk |
| Örnek oyuncu, yavaş (2 tık/sn) | 26. gün 08:00 | ~9 gün | 760 dk |

Bu ölçüm Bereket Çarkı (dilimleri sırayla dolaşan adil dizi) ve acil siparişlerle yapılır; hızlı oyuncunun
bitiş günü haşere/haberci zamanlamasına göre (tohum) 21,3–22,3 gün arasında oynar.

Ülke'de birimler: 17. gün Hava Limanı, 19. gün Barajlar, 20. gün Tersane, 22. gün Teknopark, 24. gün akşam
Holding Başkanı, 25. gün akşam Dünya. Barajlar İl'deki Santralleri güçlendirir. Plaza Çalışanları tıklamayı
artırmaz (tıklama zaten sınırda).

Dünya için ölçülen (`npm run balance -- ref son`; "son" hedefi Küresel Patron'un ilk alındığı andır):

| Oyuncu | Oyunun bitişi | Dünya süresi | Toplam aktif oyun |
|---|---|---|---|
| Örnek oyuncu (3 tık/sn) | 36. gün 20:00 | ~11,3 gün | 1070 dk |
| Örnek oyuncu, hızlı (5 tık/sn) | 32. gün 20:00 | ~10 gün | 950 dk |
| Örnek oyuncu, yavaş (2 tık/sn) | 38. gün 13:00 | ~11,7 gün | 1120 dk |

Dünya'da birimler: 26. gün Uydu Ağı, 27. gün akşam Kargo Uçakları, 29. gün Uzay Üssü, 31. gün akşam
Yapay Zekâ Merkezi, 36. gün akşam Küresel Patron. Kargo Uçakları Ülke'deki Hava Limanını güçlendirir.
Küresel Patron alınınca oyun tamamlanır: bir kez "Dünyanın patronu oldun!" penceresi açılır (süre, toplam
kazanç, alınan birim), tamamlanma anı kayda yazılır (`stats.completedAt`). Oyun bundan sonra da sürer;
"Dünya Merkezi", "Ay Madeni", "Genel Zekâ" ve "Gezegen Şirketi" yükseltmeleri bitiş sonrası hedeflerdir.
Son aşamada sıradaki aşama olmadığından Dünya görev ödülleri, Küresel Patron eşiğinin %5'ini geçmez.
Sayılar 1e36'dan sonra Ud, Dd, Td, Kd, Knd, Sxd, Spd, Od, Nd, Vg ile kısalır; 1e66'dan sonra bilimsel gösterim.

**Tıklama üst sınırı:** Her aşamanın ilk birimi (Irgat, Çırak, İşçi, Mühendis) tıklama gelirini artırır ve
bu bonuslar birikir. Sınır olmasa Bölge'de bir tıklama ~4, Ülke'de ~12 saniyelik gelire eşit olurdu ve hızlı
(veya otomatik) tıklayan oyuncu günler önce biterdi. Bu yüzden bir tıklama en fazla
`taban × tıklama çarpanı + 1 saniyelik gelir` kazandırır (`config.js` → `click.maxIncomeSeconds`).
Köy ve İlçe sınırın altında kalır; İl'den itibaren tıklama sınırdadır ve birim satırında "sınırda" yazar.
Bu nedenle İl ve Bölge'deki tıklama yükseltmeleri (Sendika, Ar-Ge) aşama çarpanı verir.
Ölçülen kazanç dağılımı (Ülke açılırken): çevrimdışı %62, tıklama %21, otomatik %7, görev %8, haşere %2.
Görev ödülleri, sıradaki aşamanın eşiğinin %5'ini geçemez (`tests/stages.test.js`): büyük bir ödül aşamayı
tek başına açmasın.

Ana ayarlar: Köy fiyat artışı %20 (`koy.js` → `economy.costGrowth`), İlçe eşiği 50 Mr + Köy Ağası
(`roadmap.js`). `tests/balance.test.js` (Köy), `tests/ilce.test.js` (İlçe) ve `tests/il.test.js` (İl) `tests/bolge.test.js` (Bölge), `tests/ulke.test.js` (Ülke) ve `tests/dunya.test.js` (Dünya) bu tempoyu korur: değerler değişip tempo bozulursa test kırılır.

## Prestij (Yeni Ülkede Başla) — Ustalar

İlk usta adayı çıkınca (örnek oyuncuda ~1. gün) Prestij sekmesi açılır; oyunu bitirmek gerekmez. Oyuncu istediği an
tecrübesini yanına alıp **başka bir ülkede sıfırdan başlar**: para, birimler, yükseltmeler ve aşamalar geride kalır.
Karşılığında bu turdaki toplam kazanca göre **usta** kazanılır: `usta = taban((toplam kazanç / 3e12) ^ 0,17)`.
Her usta bütün otomatik geliri **%5** artırır ve ustalar **toplanır** (`çarpan = 1 + 0,05 × usta`). Ustalar her
sıfırlamada birikir; istenildiği kadar tekrar edilebilir.

- **%25 kuralı (zorunlu değil):** yeni ustalar mevcut ustaların %25'inden azsa ekran "pek kârlı değil" uyarısı verir,
  düğme soluklaşır ve onay penceresinde uyarı çıkar. Kârlılık çubuğu %25 işaretini gösterir. Alt menüdeki "!" rozeti
  yalnızca kârlı sıfırlamada yanar.
- Ölçüm (örnek oyuncu): hiç sıfırlamayan ~15,5 gün; ustaları ikiye katlayınca sıfırlayan ~15,3; ~4 katında sıfırlayan
  ~11,5 gün; her %25'te aceleci sıfırlayan ~26 gün (erken sıfırlamak kârlı değil).
- Eski kayıtlardaki tecrübe puanları aynı gelir çarpanını veren usta sayısına çevrilir (`prestige.v = 2`).

Ülkeler sırayla gelir: Türkiye → Almanya → Japonya → Brezilya → Kanada → Hindistan → Mısır → Avustralya → Meksika →
Güney Kore → İtalya → Nijerya, sonra "Almanya · 2. kez" gibi devam eder (`src/data/countries.js`).
Prestij ekranında iki büyük kart (mevcut ustalar, kazanılacak ustalar), sonraki usta eşiği, şu anki ülke ve düğmede
sıradaki ülke görünür; geçişte "Hoş geldin, Almanya!" bildirimi çıkar.
Yanında götürülenler: elmas, market ürünleri, reklam çarpanı, istatistikler, günlük ödül serisi, başarımlar ve
ustalar. Onay penceresi yanlışlıkla sıfırlamayı önler. (Kayıtta alanın adı uyumluluk için `prestige.shares`.)

**Tekrar görevleri:** Yeniden kuruluştan sonra ana ödülü alınmış her görev, o turda bir kez daha gelir
(listede mor "Tekrar" etiketiyle). Tekrar görevleri yalnızca para ödülü verir; elmas ödülü oyun boyunca bir kez
alınır. Ana ödülü hiç alınmamış görev elmaslı ana hâliyle gelir. Kayıtta `quests.claimed` (kalıcı) ve
`quests.run` (bu tur) tutulur.

Ölçüm: `simulate({ resetRatio })` — oyuncu, yeni ustalar mevcutların `resetRatio` katına ulaşınca sıfırlar.
Ayarlar: `src/data/config.js` → `prestige`;
formüller `src/economy/prestige.js`; testler `tests/prestige.test.js`.

## Haşereler

Sahnede rastgele aralıklarla (22–55 sn, aynı anda en fazla 3 grup) haşereler çıkar ve gezinir. Dokunarak temizlenir.
Temizlenmeyen haşere bir süre sonra kaçar. Sahnedeki her haşere grubu otomatik geliri %4 düşürür (en fazla %20).
**Her haşere altın (para) verir:** aşağıdaki ödül × altın çarpanı (varsayılan 0,45), gelir yokken bile en az 5 altın.
Elmaslar olasılıklıdır.

| Haşere | Dokunuş | Ödül |
|---|---|---|
| Böcek | 1 | 8 sn gelir + 4 tıklama |
| Fare | 3 | 45 sn gelir + 20 tıklama |
| Çekirge sürüsü (4 tane) | 1'er | her biri 5 sn gelir + 2 tıklama; sürünün tamamı %15 olasılıkla 1 elmas |
| Altın böcek (nadir) | 1 | 10 sn gelir + 5 tıklama + %50 olasılıkla 1 elmas |

İlçe'de kendi haşereleri çıkar: hamam böceği (1 dokunuş), lağım faresi (4 dokunuş, 60 sn gelir),
güve sürüsü (Köy'deki çekirge gibi) ve altın böcek. İl'de karasinek sürüsü (5 tane), yarasa (2 dokunuş, hızlı),
iri fare (5 dokunuş, 75 sn gelir) ve altın böcek çıkar. Bölge'de sivrisinek sürüsü, martı ve pas böceği
(6 dokunuş, 90 sn gelir) çıkar. Ülke'de güvercin sürüsü (5 tane), robot böcek (3 dokunuş) ve köstebek
(7 dokunuş, 100 sn gelir) çıkar. Dünya'da başıboş dron sürüsü (5 tane), meteor (4 dokunuş) ve bilgisayar
virüsü (8 dokunuş, 120 sn gelir) çıkar.

Haşereler yalnızca Fabrika sekmesinde, oynanabilir bir aşama görüntülenirken çıkar ve kaydedilmez.
Ayarlar: `src/data/config.js` → `pests` (`goldMultiplier`, `gemChanceScale`, `frequency`, `minGold`); türler: `src/data/pests/`.

**Yönetici ayarları:** Yönetici kodu kullanılmış oyunda Daha Fazla sekmesinde "Yönetici ayarları: haşereler"
kartı çıkar: altın ödülü (×0–20), elmas şansı (×0–5, olasılık en fazla %100) ve çıkma sıklığı (×0,25–4)
kaydırıcıları; o aşamadaki gerçek olasılıklar altta yazar. Değerler varsayılanların çarpanıdır, yalnızca o oyuncunun
kaydına yazılır (`admin.tuning`). Sunucu olmadığı için bütün oyuncuların varsayılanı `config.js`'ten değişir.

Denge: daha sık haşere toplam altını artırdığı için altın çarpanı 0,45 seçildi (başka aşamalardaki haşereler dahil); örnek oyuncu yine 36. gün.

**Başka aşamalarda:** Haşereler yalnızca bakılan aşamada değil, açık diğer aşamalarda da aynı anda çıkar
(ayrı bir sayaçla, `pests.otherStagesDelaySeconds` 45–100 sn; grup sınırı aşama başına 3). Postacı da %40 olasılıkla
bakılmayan bir aşamada çıkar ve oraya gitmek için 40 sn bekler (`offer.otherStageChance`, `otherStageVisibleSeconds`).
Her aşamanın haşeresi ve postacısı yalnızca kendi sahnesinde görünür; başka aşamada varsa aşama noktası yanıp söner
(kırmızı: haşere, sarı: postacı) ve o yöndeki okun köşesinde "!" çıkar. Gelir düşüşü bütün haşerelerden hesaplanır
(en fazla %20). Çevrimdışı dönüşte biriken haşereler açık aşamalara dağılır. Ek altın temposu bozmasın diye
`goldMultiplier` 0,45'e indi.

**Postacı ödülü (yönetici):** Aynı yerde "Yönetici ayarları: postacı" kartı: acil sipariş reklamının kaç dakikalık
üretim vereceği (varsayılan 3 dk; hazır 5 dk / 15 dk / 30 dk / 1 saat / 2 saat; elle 1–240 dakika) ve deneme için
"Postacıyı şimdi çağır". Kayıtta `admin.tuning.offerSeconds`; haşere ayarlarını sıfırlamak bunu silmez.

**Tıklama görevleri:** Toplam tıklama hedefleri kısaltıldı (İlçe 10.000 → 1.000, İl 30.000 → 2.500,
Bölge 60.000 → 4.000, Ülke 100.000 → 6.000, Dünya 150.000 → 8.000). Erken gelen ödüller tempoyu bozmasın diye bu
görevlerin para ödülü 1/10'a indi, elmas ödülleri aynı. Tıklama başarımları 100 / 1.000 / 5.000 / 20.000.

## Olaylar

Ortalama 4 saatte bir (3–5 saat) sahip olunan bir birimde sorun çıkar: Irgatlar kavga eder, sulama arkı
tıkanır, eşekler inat eder, atların yemi biter, araba tekerleği kırılır; İlçe'de çıraklar işi bırakır,
demirci ocağı söner, testere körelir, değirmen taşı sıkışır, traktörün yakıtı biter; İl'de vardiya karışır,
iplik kopar, konserve bandı sıkışır, kamyonun lastiği patlar, elektrik kesilir; Bölge'de proje gecikir,
fırın aşırı ısınır, robot kol arızalanır, raylar kayar, vinç sıkışır; Ülke'de toplantı uzar, uçuşlar ertelenir,
baraj kapağı tıkanır, tersanede kızak sıkışır, sunucular çöker; Dünya'da vize krizi çıkar, uydu sinyali kesilir,
kargo uçaklarını fırtına yakalar, roket fırlatması ertelenir, yapay zekânın algoritması şaşar. Sorun çözülene kadar o birim
üretmez (çevrimdışında da). Çözmek için satıra 10–15 kez dokunulur. Olay yalnızca oyun açıkken başlar
ve kayda yazılır; sayfayı yenilemek olayı silmez.
Ayarlar: `src/data/config.js` → `incidents`; olay metinleri birim verisinde (`incident` alanı).

## Günlük ödül ve başarımlar

**Günlük ödül:** Her takvim gününde (cihazın yerel saati, gece yarısı yenilenir) bir kez alınır. Oyun açılınca
(kayıt ve çevrimdışı pencerelerinden sonra) pencere kendiliğinden gelir; Daha Fazla sekmesindeki kartla da açılır,
ödül hazırken alt menüde "!" rozeti görünür. 7 günlük seri: elmas ve "N dakikalık taban gelir" sırayla verilir,
7. gün ikisi birden. Bir gün atlanırsa seri 1. günden başlar (`resetOnMiss`). Ayarlar: `src/data/config.js` → `daily`;
kurallar `src/economy/daily.js`; kayıtta `daily: { lastDay, streak, claims }`. İleri tarihli kayıt günü dün sayılır.

| Gün | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Ödül | 1 elmas | 5 dk gelir | 2 elmas | 10 dk gelir | 2 elmas | 15 dk gelir | 4 elmas + 30 dk gelir |

**Başarımlar:** 32 başarım, 7 grup (Üretim, Kazanç, Birimler ve yükseltmeler, Yıldızlar, Haşere ve sorunlar,
Sadakat, Miras). Koşul sağlanınca kendiliğinden kazanılır, bir kez elmas verir (toplam 52 elmas) ve prestijde silinmez.
Liste Görevler sekmesinin altındadır (açılır gruplar, ilerleme çubuğu). Açılışta birden fazla başarım birikmişse
tek özet bildirimi gösterilir. Veriler `src/data/achievements.js`; koşullar ortak koşul sistemindedir
(`stat`, `stars`, `prestiges`, `dailyClaims` türleri eklendi).

**Denge:** Simülasyon her günün ilk oturumunda günlük ödülü alır ve başarımları denetler. Ek elmaslar Bereket'i
erkene çektiği için Bereket fiyatları 30/50/80/130/200 → 30/70/120/190/300 yapıldı; örnek oyuncu yine 36. günde bitirir
(hızlı 32,5, yavaş 38. gün).

## Destek birimleri

Doğrudan üretmeyen birimler (Köy Ağası, Kaymakam, Vali, Ajans, Holding, Küresel Patron) aşamadaki bütün
birimleri **açıldığı anda %100**, sonraki **her seviyede %25 daha** güçlendirir (1. sv. +%100, 2. sv. +%125,
5. sv. +%200, 10. sv. +%325; birim verisinde `effects: [{ type: 'stageBoost', base: 1, perLevel: 0.25 }]`).
Bu bonus ayrıca her 25 seviyede büyür: 25. seviyede ×2, 50'de ×3, 75'te ×4,
100'de ×5… (çarpan = 1 + taban(seviye / 25)). Yıldız rozeti ulaşılan adım sayısıdır; panel etiketi sıradaki adımı
gösterir (ör. `50. sv. ×3`), adıma ulaşınca bildirim çıkar. Gelirli birimlerin dönüm noktaları (25, 50, 100, 150…
geliri ×2) aynen sürer. Ayar: `src/data/config.js` → `support` (`every`, `step`).
Denge: güçlü destek bonusu aşama çarpanlarıyla dengelendi; örnek oyuncu 36. gün akşamı, hızlı ~35, yavaş ~37,5. gün.

## Üretim döngüleri

Gelirli her birim parasını sürekli değil, **döngü dolunca topluca** öder. Panelin alt kenarındaki sarı çubuk
döngünün ilerlemesidir; dolunca para düşer, çubuk kısaca parlar ve başa döner. Birimin yazısı
"+ödeme / süre" biçimindedir (ör. `+9 / 1,5 sn`).

- **Taban süre:** aşamadaki gelirli birim sırasına göre 1,5 / 3 / 6 / 10 / 16 sn (birim verisinde `cycleSeconds` ile değiştirilebilir).
- **Kısalma:** her seviye süreyi %1,5 kısaltır (`levelFactor` 0,985); her yıldızda (dönüm noktası) ayrıca ×0,75.
  Geliştirdikçe hem süre kısalır hem gelir artar.
- **Tam hız:** süre 0,5 sn'ye inince para sürekli akar, çubuk dolu kalır ve üstünde çapraz sarı çizgiler akar
  (ilk birim ~50., ikinci ~100., beşinci birim ~200. seviyede).
- **Hız bonusu:** süre kısaldıkça saniyelik gelir de aynı oranda artar (`taban süre / şu anki süre`,
  `cycle.speedBoostsIncome`). Böylece **tur başına ödeme her seviyede büyür**; önceden 70–100. seviyelerde süre
  gelirden hızlı kısaldığı için ödeme küçülüyordu. Tam hızda bonus sabitlenir (ör. 6 sn'lik birimde ×12),
  sonrasında artış seviye ve yıldızlardan gelir. Kapatılırsa eski davranışa (ödeme = gelir × süre) döner.
- Reklam/iksir ve haşere çarpanları parayı etkiler, hızı değil. Olayla duran birimin döngüsü bekler, çubuğu soluklaşır.
- Döngü ilerlemesi kaydedilmez (yeniden açılışta çubuk baştan başlar; aradaki süre çevrimdışı kazançtır).
- Gelirsiz birimlerde (Ağa, Kaymakam…) alt çubuk eskisi gibi sonraki yıldıza ilerlemeyi gösterir.

Ayarlar: `src/data/config.js` → `cycle`; kurallar `src/economy/cycles.js`; testler `tests/cycles.test.js`.

## Elmas ve market

Elmas yalnızca oyun içinde kazanılır: haşereler (altın böcek, çekirge sürüsü), bazı görevler, günlük ödül ve başarımlar.
Gerçek parayla satın alma yoktur; markette "Elmas paketleri — yakında" olarak durur.
Market, Daha Fazla sekmesinin en üstündedir; üstteki elmas göstergesine dokunmak da marketi açar.

| Ürün | Fiyat | Etki |
|---|---|---|
| Zaman Atlama | 5 | 1 saatlik taban gelir hemen |
| Büyük Zaman Atlama | 15 | 4 saatlik taban gelir hemen |
| Hız İksiri | 8 | 15 dk bütün kazanç ×3 (reklamla çarpılır; en fazla 60 dk birikir) |
| Haşere Yemi | 4 | 10 dk haşereler ~3 kat sık çıkar |
| Kâhya | 10 | 8 saat olaylar kendiliğinden çözülür (aktif olay hemen çözülür) |
| Uzun Mesai | 40 | Çevrimdışı süre +2 saat (kalıcı) |
| Bereket | 30 / 70 / 120 / 190 / 300 | Bütün gelir +%10 her seviye (kalıcı, 5 seviye) |

"7 gün atla" gibi uzun zaman atlamaları bilerek yoktur: en büyüğü 4 saattir, 36 günlük tempo korunur.

Fiyatlar ve etkiler `src/data/shop/index.js` içindedir. Süreli etkilerin kalan süresi sahnenin sağ üstünde görünür.

## Hediye ve yönetici kodları

Sunucu olmadığı için elmas uzaktan gönderilemez; bunun yerine **imzalı kodlar** kullanılır.

- Her oyuncunun bir **oyuncu kodu** vardır (ör. `K7Q2-9XMP`), Daha Fazla → Hediye kodu kartında görünür.
- Yönetici, `admin.html` (tek dosya: `oyun/Yonetici.html`) sayfasında **hediye kodu** üretir (`FTH1.` ile başlar):
  - **Herkes kullanabilir** (varsayılan): kod duyurulur, kodu giren her oyuncu bir kez elmas alır.
    İsteğe bağlı **kod adı** (ör. `YILBAŞI`, oyuncuya "YILBAŞI: 1000 elmas eklendi!" diye görünür) ve
    **geçerlilik süresi** (süresiz, 24 saat, 3/7/30 gün) seçilebilir.
  - **Tek oyuncuya özel**: oyuncunun kendi kodu girilir, yalnızca o oyuncuda çalışır.
  Oyuncu kodu Daha Fazla → Hediye kodu alanına yapıştırır.
- **Yönetici kodu** kullanılan cihazda elmas sınırsız olur (∞ görünür, harcama azaltmaz).
- Kodlar ECDSA P-256 ile imzalanır. Oyun yalnızca **açık** anahtarı bilir (`src/data/giftKey.js`);
  **gizli** anahtar yalnızca yöneticinin tarayıcısında durur ve depoya asla konmaz.
- Her kod bir oyun kaydında bir kez çalışır; miktarı, adı veya süresi değiştirilmiş kod reddedilir.
- Yönetici kodu her zaman tek oyuncuya özeldir; herkese açık üretilemez.

### Kurulum (bir kez)
1. `admin.html` sayfasını aç → **Yeni anahtar oluştur**.
2. **Gizli anahtarı yedekle** ile dosyayı indir ve güvenli bir yerde sakla.
3. Görünen **açık anahtarı** `src/data/giftKey.js` içindeki `GIFT_PUBLIC_KEY` değerine yapıştır ve oyunu yeniden yayınla.

### Sınırlar
- Gizli anahtar kaybolursa yeni anahtar gerekir (oyun güncellenir, eski kodlar geçersiz olur).
- Gizli anahtar başkasının eline geçerse o kişi de kod üretebilir.
- Oyuncu kaydını sıfırlarsa oyuncu kodu değişir.
- **"İlk X kişi" sınırı konamaz**: kaç kişinin kullandığını sayacak bir sunucu yok. Kampanyayı sınırlamak için
  geçerlilik süresi kullanılır. Kaydını silip yeniden başlayan biri herkese açık kodu tekrar kullanabilir.
- Süre kontrolü cihaz saatine göredir.
- Kayıt tarayıcıda olduğu için teknik bilgisi olan biri kendi kaydını yine elle değiştirebilir. Kesin çözüm sunucudur.

## Reklam düğmesi ve Bereket Çarkı (TEST SİMÜLASYONU)

Gerçek reklam entegrasyonu yoktur. "Reklam İzle" düğmesi üzerinde **TEST** etiketi taşır ve basınca bunun bir
simülasyon olduğunu açıkça söyleyen bir onay penceresi açılır.

- **Çark:** Süre bitmişken reklam izlenince Bereket Çarkı döner: ×4, ×8 veya ×12 (8 eşit dilim, ortalama ×7,5).
  Çıkan çarpan 60 dakika boyunca bütün kazanca (otomatik gelir ve tıklama) uygulanır.
- **Aktifken** düğme çarpanı ve kalan süreyi gösterir; basınca çark penceresi açılır:
  - **Süreyi uzat** (reklam): +60 dk, çarpan korunur; toplam en fazla 4 saat.
  - **Yeniden çevir** (reklam): sınırsız: her reklamla yeniden çevrilir; yeni sonuç eskisinin yerine geçer (düşük de çıkabilir).
    Eskiden marketteki Çark Ustası (60 elmas) bunu artırıyordu; ürün kaldırıldı, alanlara 60 elmas bir kez iade edilir.
- **Acil sipariş:** Fabrika ekranındayken 6–10 dakikada bir sahneden bisikletli haberci geçer (24 sn kalır).
  Dokunup reklam izleyen 3 dakikalık taban üretimini peşin alır.

Ayarlar: `src/data/config.js` → `adBoost` (çark dilimleri `wheel`) ve `offer`. Süre bir karenin ya da çevrimdışı
aranın ortasında biterse yalnızca kalan kısım çarpılır. Gerçek reklam SDK'sı eklenecekse yalnızca
`src/ui/components/adDialog.js` değişir; ödül mantığı (`game.watchAd()`, `respinAd()`, `claimOffer()`) aynı kalır.

## Atölye panelleri ve yıldızlar

- Altı aşamanın 36 biriminin hepsi büyük **atölye panelleriyle** görünür (özgün SVG, hareketli): Köy'de ırgatlar
  çapa sallar ve kağnı yürür; İlçe'de demirci örs döver, su çarkı döner; İl'de bantta kutular ve kumaş ilerler,
  kamyon yola çıkar; Bölge'de robot kollar kaynak yapar, tren geçer, vinç konteyner indirir; Ülke'de uçak kalkar,
  baraj türbini döner; Dünya'da uydular yörüngede süzülür, roket rampada titrer, yapay zekâ hologramı parlar.
  Panelin sol üstünde ad etiketi (yıldız, ad, seviye), sağ altında satın al düğmesi durur.
- Panel dosyaları `src/assets/rooms/<aşama>.js`; ortak çizimler (kişi, iç mekân, duman, dişli, tekerlek, bayrak)
  `rooms/common.js` içindedir. Kişi çizimi baret, kep, şapka, kravat, önlük ve alet (çekiç, testere, tablet,
  dosya…) seçenekleri alır. Animasyonlar `rooms.css`: room-swing, room-walk, room-sway, room-trot, room-graze,
  room-glint, room-flicker (ateş), room-slide (bant/araç), room-blink (ışık). Paneli olmayan yeni bir birim
  otomatik olarak portreli satır düzenine düşer.
- **Yıldızlar:** Birim 25, 50, 100, 150, 200… seviyeye ulaştıkça geliri ×2 olur (`config.milestones`) ve bir yıldız
  kazanır. Yıldız sayısı panelde, sıradaki eşik sağ üstte görünür; eşik geçilince bildirim çıkar.
- **Satın alma miktarı** üst barda tek düğmedir: dokundukça x1 → x10 → x100 → Maks. Ayarlar Daha Fazla sekmesindedir.

## Kayıt ve çevrimdışı kazanç

- Kayıt tarayıcının `localStorage` alanında tutulur: her 10 saniyede, sekme gizlenince ve sayfa kapanırken.
- Her kayıtta bir önceki geçerli kayıt yedeğe alınır. Ana kayıt bozulursa yedekten devam edilir;
  okunamayan kayıt silinmez, `fabrika-tycoon:save:recovery` anahtarında saklanır.
- Kayıtta sürüm numarası vardır. Durum yapısı değişirse `STATE_VERSION` artırılır ve
  `src/systems/migrations.js` içine dönüştürücü eklenir. Daha yeni bir sürümden gelen kayıt reddedilir.
- Çevrimdışı kazanç: üretim hiç durmaz (`src/data/config.js` → `offline`, hesap `src/economy/offline.js`):
  - ilk 2 saat %100 (Uzun Mesai bunu 4 saate çıkarır), sonrası %50;
  - her 3 saatte bir haşere grubu birikir (en fazla 3, grup başına −%4); oyuncu dönünce sahnede olurlar;
  - 6 saatten sonra iç karışıklık: saat başı −3 puan (Kâhya süresince başlamaz);
  - verim hiçbir zaman %25'in altına inmez; olayla duran birim de çevrimdışında %25 üretir;
  - reklam/iksir yalnızca sürdükleri kadar sayılır.
  Dönüşte "Tekrar hoş geldin" penceresi süreye göre esprili bir cümle, kazanç, ortalama verim ve nedenleri gösterir.
  Saat geri alınmışsa kazanç verilmez. 60 saniyeden kısa aralarda kazanç sessizce eklenir.
  - **Reklamla katlama (TEST SİMÜLASYONU):** pencerede "Reklam izle: ×3"; reklam bitince "×3 kazandın!" penceresi
    "Bir reklam daha: ×7" önerir (toplam ×7) ya da "Yeter, topla". Katlanan kısım en fazla 10 dk'lık üretimdir
    (`offline.adMultipliers`, `offline.adMaxSeconds`); pencerede bu sınır yazılıdır.
- Gelir ölçeği: bütün birim gelirleri `incomeScale` (2,6) ile çarpılır; sade oyuncu ~23. gün bitirir (tempo bilerek dengelenmedi).
  Aşama çarpanları (Köy 1,5 · İlçe 0,6 · İl 0,855 · Bölge 0,9 · Ülke 0,9 · Dünya 0,97) temponun aşama aşama tutması içindir.
- Sekme açık ama arka plandayken geçen süre normal gelirle (%100) eklenir.

- **Bulut kaydı (yalnızca claude.ai bağlantısında):** telefon uygulamaları ve dosya görüntüleyiciler tarayıcı
  depolamasını silebildiği için kayıt, Claude'a giriş yapmış oyuncunun hesabına bağlı özel bir belgede de tutulur
  (`src/systems/cloudSave.js`, belge `data/users/<oyuncu>/save`). Açılışta yerel ve bulut kaydından yeni olan yüklenir;
  kayıtlar en fazla 8 sn'de bir, sekme gizlenince hemen buluta yazılır. Başka her yerde (`window.claude` yok) etkisizdir.
  Claude hesabı olmayan ya da düzenleme izni olmayan ziyaretçiler yalnızca yerel kayıt kullanır; onlar için
  Daha Fazla → Kayıt kodu (dışa/içe aktar) yedektir. Kalıcı çözüm oyunu kendi alan adında yayınlamaktır.
- Açılışta tarayıcıdan kalıcı depolama istenir (`navigator.storage.persist`).

### GitHub Pages yayını

Oyun herkese açık bir adreste yayınlanır: **https://hunalbay.github.io/javascript/**
Kayıt, oyuncunun kendi tarayıcısında kalıcı olarak tutulur (normal bir site gibi); Claude hesabı gerekmez.

- Güncellemek: `npm run pages` → `docs/` klasörünü commit edip dala gönder. Pages birkaç dakikada yenilenir.
- `docs/`: tek dosyalık oyun (`index.html`), uygulama bilgisi (`manifest.webmanifest`) ve simgeler (kaynakları `pages/`).
  Telefonda "Ana ekrana ekle" ile uygulama gibi tam ekran açılır. Yönetici sayfası yayınlanmaz.
- İlk kurulum (bir kez): GitHub → repo → Settings → Pages → Build and deployment → Source: "Deploy from a branch",
  Branch: `claude/eager-mendel-mx1kdr`, klasör `/docs` → Save.
- Kayıt yine de tarayıcıya bağlıdır: tarayıcı verisi silinirse, gizli sekmede ya da başka cihazda ilerleme görünmez.
  Cihaz değiştirmek için Daha Fazla → Kayıt kodu kullanılır.

### Güvenlik sınırları (bilinçli olarak kabul edilenler)

Sunucu olmadığı için kayıt oyuncunun kendi tarayıcısındadır ve **hileye karşı korunamaz**:
- Doğrulama özeti (checksum) yalnızca bozulmayı yakalar; kodu bilen biri kaydı düzenleyebilir.
- Bilgisayarın saati ileri alınarak çevrimdışı kazanç alınabilir; bu kazanç 2 saat ve %50 ile sınırlıdır.
- Gerçek koruma (ör. liderlik tablosu, satın alma) gerekirse sunucu tarafı doğrulama gerekir.
