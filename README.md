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
  data/config.js        merkezi ekonomi ve oyun ayarları (denge değerleri yalnızca burada)
  core/                 arayüzden bağımsız mantık: state, game (tıklama/gelir), gameLoop, navigation
  economy/              saf formüller: income.js (gelir/tıklama), numbers.js (Türkçe sayı biçimi)
  ui/                   app.js, dom.js, components/ (hud, bottomNav, produceButton, emptyState), screens/
  assets/icons/         SVG ikonlar — gerçek illüstrasyonlar buradan değiştirilir
  i18n/tr.js            arayüzdeki bütün Türkçe metinler
  styles/               tokens.css (tasarım değişkenleri), base, layout, components/
tests/                  Vitest testleri
```

## Geliştirme durumu

| Adım | İçerik | Durum |
|---|---|---|
| 1 | İskelet: telefon çerçevesi, tasarım değişkenleri, HUD, alt menü, boş sekmeler | ✅ |
| 2 | Çekirdek: oyun durumu, oyun döngüsü, Üretim Yap, sayı biçimlendirme | ✅ |
| 3 | Ekonomi: 6 Köy birimi, toplu satın alma, formüller | ⏳ |
| 4 | Kayıt ve çevrimdışı kazanç | ⏳ |
| 5 | Görevler, yükseltmeler, test amaçlı 2x reklam düğmesi | ⏳ |
| 6 | Köy sahnesi, animasyonlar, aşama geçişi | ⏳ |
| 7 | Test ve cilalama | ⏳ |
