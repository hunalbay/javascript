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
npm run preview   # derlenmiş sürümü önizle
```

## Klasör yapısı

```
index.html              giriş sayfası
src/
  main.js               açılış: stilleri yükler, uygulamayı başlatır
  data/config.js        merkezi ekonomi ayarları (tıklama, dönüm noktaları, satın alma modları)
  data/stages/          aşama verileri: koy.js (6 birim, fiyat/gelir/etki/kilit), index.js (aşama sırası)
  core/                 arayüzden bağımsız mantık: state, game (tıklama/gelir), gameLoop, navigation
  economy/              saf formüller: formulas (fiyat, toplu alım, dönüm noktası), income (gelir, bonuslar),
                        purchase (satın alma teklifi), unlocks (kilit koşulları), numbers (Türkçe sayı biçimi)
  core/selectors.js     arayüz için hazır görünüm verisi (birim satırları)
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
| 4 | Kayıt ve çevrimdışı kazanç | ⏳ |
| 5 | Görevler, yükseltmeler, test amaçlı 2x reklam düğmesi | ⏳ |
| 6 | Köy sahnesi, animasyonlar, aşama geçişi | ⏳ |
| 7 | Test ve cilalama | ⏳ |

## Yeni aşama eklemek

1. `src/data/stages/` altına aşama dosyası ekle (örnek: `koy.js`). Birim kimlikleri bütün aşamalarda benzersiz olmalı.
2. `src/data/stages/index.js` içindeki `STAGES` listesine ekle.
3. Birim portrelerini `src/assets/icons/units/` altına ekleyip `src/assets/icons/index.js` içinde bağla.

Motor kodunda (economy/, core/) değişiklik gerekmez. Etki türleri: `clickBoost`, `groupBoost`, `stageBoost`;
kilit türleri: `always`, `totalEarned`, `unitLevel`.
