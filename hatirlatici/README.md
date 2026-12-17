# Hatırlatıcı Not Defteri

Windows'ta arka planda çalışan, önem dereceli ve tekrarlanabilir hatırlatıcılı not defteri.
**Kurulum gerektirmez.** Bilgisayarda Python olması yeterli; ek paket (`pip install`) yok.

Bu program Onur Gülçiçek tarafından geliştirilmiştir.

![Ana pencere](docs/ana_pencere.png)
![Hatırlatma pop-up'ları](docs/popuplar.png)
![Masaüstü yapışkan not](docs/yapiskan_not.png)
![Takvim görünümü](docs/takvim.png)

## Kurulum (önerilen): tek dosya

**`HatirlaticiNotDefteri_Kurulum.exe`** dosyasına çift tıklayın. Python'u olan da olmayan da aynı dosyayı
kullanır (Python içinde gelir), yönetici izni gerekmez.
- Kurulum yeri önerisi `C:\HatirlaticiNotDefteri` (Gözat ile değiştirilebilir; yazma izni yoksa kullanıcı klasörü).
- Seçenekler: masaüstü kısayolu, Başlat menüsü, Windows açılınca otomatik başlat.
- Aynı yere tekrar kurmak = güncelleme: açık program kendisi kapatılır, notlar korunur.
- Kaldırma: **Ayarlar > Uygulamalar > Hatırlatıcı Not Defteri** (notların silinip silinmeyeceği sorulur).
- Dosya dijital imzalı olmadığı için Windows "bilgisayarınızı korudu" diyebilir: **Ek bilgi → Yine de çalıştır**.
- Oluşturmak için: `python kurulum/exe_olustur.py` (NSIS / makensis gerekir; çıktı `dist/`).

## Kurulum: Python kurulu bilgisayarlar için .pyw sihirbazı

1. **`HatirlaticiNotDefteri_Kurulum.pyw`** dosyasına çift tıklayın (yönetici izni gerekmez).
2. Kurulum yeri önerisi `C:\HatirlaticiNotDefteri` (değiştirmek için **Değiştir…**; oraya yazma izni yoksa
   kendi kullanıcı klasörünüz önerilir). Seçenekleri işaretleyin:
   masaüstüne kısayol, Başlat menüsü, Windows açılınca otomatik başlat, kurulum bitince programı aç.
3. Daha önce kullandıysanız **Önceki kurulumdan notları aktar…** ile eski `veriler\notlar.json` dosyasını seçin.
4. **Kur**'a basın.

![Kurulum](docs/kurulum.png)

- **Güncelleme:** yeni kurulum dosyasını aynı yere kurun; program açıksa kendisi kapatılır, notlar korunur.
- **Kaldırma:** kurulan klasördeki **`Kaldir.pyw`**; notların silinip silinmeyeceğini sorar.
- Kurulum dosyası şununla oluşturulur: `python kurulum/olustur.py` (çıktı: `dist/`).

## Python'u olmayan bilgisayarlar: taşınabilir paket

**`HatirlaticiNotDefteri_Tasinabilir.zip`** içinde kurulumsuz çalışan Python 3.12 de gelir (yaklaşık 13 MB).
1. Zip'e sağ tıklayıp **Özellikler** → en altta **Engellemeyi kaldır** varsa işaretleyin (Windows internetten/e-postadan
   gelen dosyaları engeller). Sonra **Tümünü ayıkla** deyin (zip'in içinden doğrudan çalıştırmayın).
2. Açılan klasördeki **`Kurulum.bat`** dosyasına çift tıklayın; aynı kurulum sihirbazı açılır.
   Sorun olursa açılan siyah pencerede sebebi ve ne yapılacağı yazar.
3. Program, Python'u ile birlikte seçilen yere kurulur. Kaldırmak için kurulan klasördeki **`Kaldir.bat`**.

Not: bilgi işlem kullanıcı klasörlerinden program (.exe) çalıştırmayı engellediyse bu paket de çalışmaz;
o durumda bilgi işlemden Python kurulmasını isteyin.
Paket şununla oluşturulur: `python kurulum/tasinabilir_olustur.py` (Python, python-build-standalone
projesinin resmi sürümünden indirilir ve SHA-256 ile doğrulanır).

## Kurulum dosyası olmadan başlatma

Klasörü kopyalayıp **`NotDefteri.pyw`** dosyasına çift tıklamak da yeterlidir (açılmazsa **`Baslat.bat`**).
Program açılınca kendi klasörüne ve masaüstüne mavi simgeli kısayol koyar.

## Arka planda çalışma

- Pencerenin **X** düğmesine basınca program kapanmaz, arka plana geçer.
- Saatin yanındaki bildirim alanında programın simgesi durur:
  - **Çift tıklayın:** pencere açılır.
  - **Sağ tıklayın:** Aç, Yeni not, Yapışkan notu aç / kapat, Tamamen kapat.
  - Windows 11'de simge ilk başta **^** okunun altındaki gizli simgeler arasında olabilir;
    sürükleyip görev çubuğuna bırakabilirsiniz.
- Programı tamamen kapatmak için üstteki **Tamamen kapat** düğmesi veya simge menüsü kullanılır.
- Bilgisayar kapalıyken kaçırılan hatırlatmalar, program açılınca hemen gösterilir.

## Kullanım

- Ana ekranda sadece kayıtlı notlar listelenir. **+ Yeni not** (sağ üst) not yazma alanını altta açar;
  **Kaydet** ile not eklenir ve alan kapanır. **Vazgeç**, **✕** veya **Esc** kaydetmeden kapatır.
- Bir **nota tıklayınca** altta notun tamamı görünür (salt okunur; tekrar tıklayınca veya Esc ile kapanır).
- Listede her notun başlığının yanında içeriği görünür. Değiştirmek veya silmek için nota tıklayın; açılan
  alandaki **✎ Düzenle** ve **Sil** düğmelerini kullanın. Silerken **Silinenlere taşı** (🗑 Silinenler'de 72 saat
  durur, **↩ Geri al** ile geri gelir, sonra kendiliğinden silinir) ya da **Tamamen sil** (hemen, geri alınamaz) seçilir.
- Listedeki **yuvarlak tuş** notu tamamlamadan önce onay sorar.
- **Önem derecesi:** Düşük, Normal, Yüksek, Kritik. Kritik hatırlatmalar ekranın ortasında,
  diğerleri sağ altta açılır.
- **Hatırlatma:** gün veya saat yazınca **Hatırlat** anahtarı kendiliğinden açılır. Sadece saat yazarsanız
  gün bugün (geçtiyse yarın), sadece gün yazarsanız saat 09:00 alınır. Sadece rakam yazmanız yeterli,
  noktalar kendiliğinden gelir (`15112026` → `15.11.2026`, `930` → `09:30`).
  Hızlı düğmeler: +15 dk, +1 saat, +4 saat, Yarın 09:00.
- **Kalan süre:** hatırlatmanın yanında renkli olarak yazar ve dakikada bir güncellenir:
  yeşil (1 günden fazla), mavi (1 gün – 2 saat), turuncu (2 saat – 15 dk), kırmızı (son 15 dk ve gecikenler).
- **Tekrar:** Her gün, hafta içi her gün, haftanın seçili günleri, her ay veya belirli aralıkla.
- **Zamanından önce tamamlama:** listede notun başındaki yuvarlak işarete tıklayın.
  Tekrarlanan notlarda sadece o seferki tamamlanır.
- **Pop-up'tan erteleme:** 15 dk, 1 saat, 4 saat ya da istediğiniz gün ve saat.
  Pop-up'ı köşedeki X ile kapatırsanız 15 dakika sonra tekrar gelir.

## Takvim görünümü

Arama kutusunun yanındaki **▦ Takvim** ile Outlook takvimi gibi aylık görünüme geçilir (**☰ Liste** ile geri dönülür).
- Her günde o günün hatırlatmaları saatiyle görünür; tekrarlanan notlar her tekrar gününde çıkar.
- **‹ ›** ile aylar arasında gezin, **Bugün** ile bu aya dönün.
- Bir nota tıklayınca altta notun tamamı görünür; bir günün **⊕** işareti o güne yeni not açar.
- Bir notu basılı tutup başka bir güne sürükleyince tarihi değişir (saat aynı kalır). Tekrarlanan notlar
  sürüklenmez; onları **✎ Düzenle** ile değiştirin.
- Bir günde 3'ten fazla not varsa **+N daha**'ya tıklayınca hepsi listelenir.

## Mali takvim ve resmi tatiller

**Ayarlar → Mali takvim ve resmi tatiller…** (ya da takvimdeki **Mali takvim** düğmesi) ile Türkiye'deki düzenli
vergi / SGK son günleri kendiliğinden tekrarlanan hatırlatıcı olarak eklenir:
Muhtasar ve Prim Hizmet, Damga Vergisi (26'sı), KDV (28'i), SGK primi ve Ba-Bs (ay sonu), Geçici Vergi
(17 Şubat/Mayıs/Ağustos/Kasım), Yıllık Gelir Vergisi ve taksitleri, Kurumlar Vergisi, MTV ve Emlak Vergisi.
- Son gün hafta sonuna veya resmi tatile denk gelirse ilk iş gününe kayar (VUK). Hatırlatma, son günden
  seçilen gün kadar önce (o gün tatilse bir önceki iş günü) ve isterseniz son gün sabahı gelir.
- Takvimde her zaman **⚑** işaretiyle son günlerinde görünürler. Listede (ve yapışkan notta) görünmeleri
  isteğe bağlıdır: **Ayarlar → Mali takvim notlarını listede göster** (varsayılan kapalı). Pop-up
  hatırlatmaları ve günün özeti her durumda çalışır.
- Pencereyi tekrar açınca eklenenler işaretli gelir; işareti kaldırıp **Kaydet**'e basınca o hatırlatıcı silinir.
- **Resmi tatiller** takvimde renkli görünür; isterseniz tatilden önceki iş günü hatırlatılır.

Kaynaklar: GİB Vergi Takvimi ve Beyanname Verme ve Ödeme Süreleri, 5510 sayılı Kanun (SGK), 197 sayılı MTV ve
1319 sayılı Emlak Vergisi kanunları, 2429 sayılı Ulusal Bayram ve Genel Tatiller Hakkında Kanun, Diyanet İşleri
Başkanlığı dini günler listesi.

**Yıl değişince:** Vergi/SGK son günleri ve sabit tarihli tatiller kurala göre her yıl kendiliğinden hesaplanır.
Ramazan ve Kurban Bayramı tarihleri 2026–2035 için Diyanet'in resmi listesinden programa kayıtlıdır. Sonraki
yıllar son Diyanet tarihlerinden ortalama hicri yılla hesaplanır; takvimde **≈** işaretiyle ("tahmini")
görünür ve 1 gün sapabilir. Liste bitmeye yaklaşınca (2034'ten itibaren) program yılda bir kez haber verir.
Yasa değişiklikleri ve GİB süre uzatmaları kendiliğinden gelmez; pencere içindeki bağlantıdan kontrol edin.

## Günün özeti

Her gün programın ilk açılışında (bilgisayar açık kaldıysa sabah 07:00'den sonra) gecikmiş, bugünkü ve
yarınki hatırlatmaları gösteren kısa bir özet açılır. Bir nota tıklayınca o not açılır.
Kapatmak için özetteki **Her gün göster** işaretini kaldırın ya da **Ayarlar → Her gün günün özetini göster**.
İstediğiniz an: **Ayarlar → Günün özetini şimdi göster**.

## Excel'e aktarma

Üstteki **⇩ Excel'e aktar** düğmesi **aktif** notları `.xlsx` dosyasına kaydeder (başlık, not, önem, durum, sonraki
hatırlatma, tekrar, tarihler). Önce **Hatırlatmalı**, **Hatırlatmasız** ya da **İkisi de** seçilir; tamamlanan,
silinen ve listede gizli mali takvim notları aktarılmaz. Dosya adı `16.12.2026 Notlarım.xlsx` gibi o günün tarihiyle
gelir, kaydetme penceresinde değiştirilebilir. Başlık satırında filtre düğmeleri vardır; yazdırınca yatay sayfaya sığar.

## Masaüstü yapışkan not

**Ayarlar → Masaüstünde yapışkan not göster** ile açılır. Önce en yakın hatırlatmaları, sonra hatırlatması olmayan notları gösterir (kaç tane olacağını siz seçersiniz).
- Herhangi bir yerinden tutup istediğiniz yere sürükleyin (yeri hatırlanır, ekran dışına taşmaz).
- **⋯** menüsünden: gösterilecek not sayısı (1 – 50, varsayılan 3), saydamlık (%5 – %100 arası, kendiniz girersiniz), renk (Sarı, Mavi, Yeşil, Pembe, Beyaz, Koyu), her zaman üstte.
- Bilgisayar açılınca kendiliğinden açılsın: **Ayarlar → Açılışta yapışkan notu da aç**
  (veya notun **⋯** menüsünden **Bilgisayar açılınca otomatik aç**).
- Görünmüyorsa: **Ayarlar → Yapışkan notu sıfırla ve ekrana getir**.
- Nottaki yuvarlak işaretle hatırlatmayı erkenden tamamlayabilir, nota tıklayıp açabilirsiniz.

## Veriler

Notlar programın yanındaki `veriler\notlar.json` dosyasında durur (bir de `notlar.json.yedek`); nota eklenen ekran görüntüleri `veriler\resimler` klasöründedir.
Bilgisayardan dışarı hiçbir şey gönderilmez. Klasör yazılamazsa `%APPDATA%\HatirlaticiNotDefteri` kullanılır.

## Geliştirici

```bash
python -m unittest discover -s tests
```

Programı ekranda baştan sona deneyen kapsamlı kontrol (73 adım):

```bash
python tests/kapsamli_kontrol.py
```

## Sürüm 1.5 yenilikleri

- **Biçimli not:** Not alanının üstündeki araç çubuğuyla yazı tipi ve boyutu, kalın (Ctrl+B), italik (Ctrl+I),
  altı çizili (Ctrl+U), üstü çizili, yazı rengi, boya (vurgu), madde/numaralı liste ve girinti.
  **Biçimi temizle** seçili yazıyı düz hale getirir.
- **Tablo (Excel hücresi gibi):** **▦ Tablo ekle** ya da Excel'den kopyalanan hücreleri nota yapıştırın.
  Hücrelerde Tab / Enter / ok tuşlarıyla gezilir; son satırda Enter yeni satır açar. Sağ tık menüsü: satır/sütun
  ekle-sil, başlık satırı, **Toplam satırı (Σ)** (sağa yaslı tutar sütunlarını toplar), tabloyu Excel için kopyala.
- **Tarih ve saat:** Sadece rakam yazılır, noktalar sabittir; ortadan düzeltince rakamlar kaymaz. Kutuya tıklayınca
  Türkçe takvim (tatiller işaretli, Bugün/Yarın/Haftaya/Ay sonu) ve 15 dakikalık saat listesi açılır.
  Hatalı tarih (ör. 31.02) kırmızıyla gösterilir.
- **Tab sırası:** Başlık → Not → Gün → Saat → Kaydet (Shift+Tab geri). Not içinde sekme boşluğu için Ctrl+Tab.

Liste, arama, yapışkan not, pop-up ve Excel'e aktarma notun düz metnini kullanır; tablo hücreleri de aranır.

## Sürüm 1.6 yenilikleri

- **Türkçe harfler:** Windows İngilizce, klavye Türkçe olduğunda Ş, İ, Ğ, ş, ı, ğ harfleri
  Þ, Ý, Ð, þ, ý, ð olarak çıkıyordu. Artık yazıldıkları anda doğru harfe çevriliyor (tüm yazı alanlarında).
- **Ertelenmiş notu düzenleme:** Gün ve saat alanında ertelendiği zaman görünür ("Ertelendi · ilk hatırlatma …").
  Saate dokunmadan kaydedilirse ertelenen (tekrarlı notlarda sıradaki) hatırlatma korunur.
- **Yapışkan not:** Varsayılan olarak sadece hatırlatması bekleyen notları gösterir.
  "…" menüsündeki **Sadece hatırlatmalı notları göster** ile değiştirilebilir.
- Açılışta bir hata olursa program sessizce kapanmaz; uyarı gösterir ve `veriler\hata_kaydi.txt` dosyasına yazar.

## Sürüm 1.7 yenilikleri

- **Ayarlar sayfası:** Ayarlar artık açılır menü değil, program içinde bölümlü bir sayfa
  (Genel, Yapışkan not, Günün özeti, Mali takvim, Veriler, Hakkında). Değişiklikler hemen kaydedilir;
  **← Notlara dön**, **Ayarları kapat** veya **Esc** ile notlara dönülür.
- **Yapışkan not boyutu:** Sağ, sol, alt kenar ve alt köşelerden tutup boyutlandırılabilir; boyut hatırlanır.
  Kenara çift tıklama veya **Boyutu sıfırla** ile eski boyuta döner. Kısaltılınca sığmayan notlar "Tümünü aç (+n)" içinde sayılır.
- **Yapışkan nottan açma:** Bir nota tıklayınca not düzenleme açılmadan "Notu görüntüle" alanında gösterilir.

## Sürüm 1.8 yenilikleri

- **Yapışkan not yazı boyutu:** 7 - 14 arası (varsayılan 10). Ayarlar > Yapışkan not > Yazı boyutu (A− / A+)
  veya yapışkan notun "…" menüsü > Yazı boyutu.
- **Boyutlandırma düzeltmesi:** Kenar veya köşeden hızlı çekerken pencere fareyi geriden takip etmiyor,
  bırakılan yere oturuyor. Kenarda tutma alanı genişletildi.

## Sürüm 1.9 yenilikleri

- **Outlook iletisi ekleme (klasik Outlook):** Outlook'ta iletiyi Ctrl+C ile kopyalayıp notta Ctrl+V yapın
  ya da not alanındaki **✉ Outlook'tan ekle** düğmesine basın. Notta ✉ konu / gönderen / tarih etiketi görünür;
  çift tıklayınca posta kutusundaki **asıl ileti** açılır (kopya saklanmaz, sadece iletinin kimliği).
  İleti taşındıysa konu ve tarihle aranır ve yeni yeri kaydedilir. Sağ tık: Outlook'ta aç / nottan kaldır.
  Outlook'la bağlantı `notdefteri/outlook_koprusu.vbs` ile Windows'un cscript aracı üzerinden yapılır.

## Sürüm 1.9.1 yenilikleri

- **Gruplu liste:** Aktif listede notlar **⏰ Hatırlatmalı** (en yakın üstte) ve **✎ Hatırlatmasız** başlıkları
  altında; Tümü listesinde ayrıca **✓ Tamamlanan**. Başlığa tıklayınca grup kapanır/açılır (hatırlanır).
  Ayarlar > Genel'den kapatılabilir.
- **Hatırlatmasız süzgeci:** Sadece hatırlatması olmayan aktif notları gösterir.

## Sürüm 1.9.2 yenilikleri

- **Temalar:** Ayarlar > **Görünüm** bölümünden 8 tema seçilebilir: **Koyu**, Beyaz (eski görünüm),
  Metalik, Pastel mavi, Pastel nane, Pastel lavanta, Pastel şeftali, Pastel vanilya. Seçim hemen uygulanır,
  program yeniden başlatılmaz (açık notta kaydedilmemiş değişiklik varsa önce sorulur). Öncelik renkleri
  (Kritik / Normal / Düşük) her temada aynı kalır. Renkler `notdefteri/tema.py` içindedir.
- **Pencere çerçevesi:** Windows 11'de başlık çubuğu ve pencere kenar çizgisi temanın rengini alır, köşeler yuvarlak olur.
  Windows 10'da başlık çubuğu koyu ya da açık olur; kenar ve köşeler Windows'un kendi görünümünde kalır.
- Koyu temada notlardaki siyah yazı temanın yazı rengiyle, boyalı (vurgulu) yazı koyu renkle gösterilir; notların kendisi değişmez.

## Sürüm 1.9.4 yenilikleri

- **Hızlı not kısayolu (Win+Shift+N):** Program arka planda çalışırken, başka bir programdayken bile basınca
  pencere öne gelir ve yeni not açılır; tekrar basınca pencere arka plana döner. Yazılıp kaydedilmemiş not silinmez.
  Ayarlar > Genel'den **Değiştir** ile başka bir tuş birleşimi seçilebilir (en az bir Ctrl, Alt, Shift veya Win),
  **Varsayılan** ile Win+Shift+N'ye dönülür, **Kısayol açık** ile kapatılabilir. Birleşimi başka bir program
  kullanıyorsa Windows izin vermez; program bunu söyler ve eski kısayolu korur. Kod: `notdefteri/kisayol_tusu.py`.
- **Aç/kapa düğmeleri:** Açıkken her temada parlak yeşil ve tikli; kapalıyken temanın soluk renginde.

## Sürüm 1.9.5 yenilikleri

- **Hızlı not kısayolu:** Kısayola basınca artık yeni not alanı açılmaz, pencere doğrudan notlarınızla (liste) açılır.
  Yazılıp kaydedilmemiş bir not varsa o kapatılmaz.

## Sürüm 1.9.6 düzeltmeleri

- **Yapışkan not açılmıyordu:** Açılışta veya "Masaüstünde yapışkan not göster" açılınca not görünmüyor,
  sadece "Ekrana getir" ile geliyordu. Başlık çubuğu boyaması artık yapışkan nota ve henüz ekranda olmayan pencerelere
  dokunmuyor. Not görünmezse program önce bir kez daha öne getirmeyi dener; yine görünmezse diğer pencere tipiyle
  varsayılan konumda yeniden açar (en fazla iki deneme, `hata_kaydi.txt`'ye yazılır).

## Sürüm 2.1 düzeltmeleri

- **Hatırlatma kendiliğinden ertelenmiyor:** Uyarıdaki **Notu aç**, **Kapat** ve pencerenin **✕**'i artık notu
  15 dk ertelemiyor ya da hatırlatmayı bitirmiyor; yalnızca pencere kapanır. Erteleme ve tamamlama sadece o
  düğmelere basınca olur. Kapatılan uyarı program açık kaldıkça yeniden açılmaz; program yeniden açılınca bekleyen
  not yine hatırlatılır. Tekrarlanan notlarda uyarıda **✓ Bu seferki tamam** düğmesi var.
- **Süresi geçen not:** Listede "13 dk geçti" gibi geçen süre yazar (eskiden "gecikti") ve satırın zemini hafif
  kırmızımsı olur; zamanı liste açıkken geçerse zemin kendiliğinden değişir.
- **Yuvarlak tuş:** Notu tamamlamadan önce onay sorar (listede ve yapışkan notta).
- **🗑 Silinenler:** Silinen notlar 72 saat burada durur; **↩ Geri al** ya da **Tamamen sil**. Süre dolunca
  kendiliğinden kalıcı silinir. Silme penceresinde **Tamamen sil** seçeneği de var (ikinci onayla).
- **Excel'e aktar:** Yalnızca aktif notlar; Hatırlatmalı / Hatırlatmasız / İkisi de seçilir (eskiden listede gizli
  mali takvim notları da sayılıyordu: 7 not görünürken 12 yazıyordu). Dosya adı "GG.AA.YYYY Notlarım".

## Sürüm 2.2 yenilikleri

- **Varsayılan tema Pastel mavi:** Yeni kurulumda program Pastel mavi temayla açılır. Daha önce tema seçmiş
  olanların seçimi korunur; Ayarlar > **Görünüm**'den istenen tema seçilebilir.
- **⏰ Ertele kutucuğu:** Listede kalan / geçen süre kutucuğunun yanında **⏰ Ertele** var (süresi geçen notlarda da).
  Tıklayınca açılan pencerede **şu anki saat** ve notun hatırlatma zamanı (kaç dakika kaldığı ya da geçtiği) görünür.
  **15 dk / 1 saat / 4 saat / Yarın 09:00** düğmeleriyle ya da **Gün / Saat** yazıp (**Bugün / Yarın / Pazartesi**)
  **⏰ Ertele**'ye basarak ertelenir. **Vazgeç** ya da **Esc** hiçbir şeyi değiştirmez.
- **Nota ekran görüntüsü:** Win+Shift+S (ya da PrtSc / bir resmi kopyalama) sonrası not alanında **Ctrl+V** ile resim
  nota eklenir. Notta küçültülmüş olarak görünür; **çift tıklayınca** gerçek boyutunda açılır, **sağ tık** ile
  **Farklı kaydet…** ya da **Resmi nottan kaldır**. Resimler `veriler\resimler` klasöründe PNG olarak saklanır ve
  ayrıntı görünümünde de gösterilir. Liste, yapışkan not ve Excel'de "[Ekran görüntüsü]" yazar.

## Sürüm 2.3 yenilikleri

- **Not sağda açılsın:** Araç çubuğunda **Not: ⬓ Altta | ◨ Sağda** seçimi var. **Sağda** seçilince listede bir nota
  tıklayınca not, posta programlarındaki gibi sağ tarafta açılır; liste solda görünür kalır. **Düzenle** ve
  **+ Yeni not** de sağda açılır. Aradaki çizgi sürüklenerek genişlik ayarlanır ve hatırlanır. Seçim kaydedilir;
  program her açılışta aynı düzenle başlar. Dar pencerede Sağda seçilince pencere biraz genişler.
- **Ctrl+S ile kaydet:** Not alanı açıkken Ctrl+S'e basınca "Not kaydedilsin mi?" diye sorar. **Enter** kaydeder,
  **Esc** vazgeçer (not alanı açık kalır).
- **Esc ile vazgeç:** Not alanı açıkken Esc'e basınca "Yazdıklarınız kaydedilmeden silinsin mi?" diye sorar.
  **Enter** yazılanları siler ve not alanını kapatır, **Esc** vazgeçer. Kayıtlı bir not düzenleniyorsa yalnızca son
  değişiklikler atılır, notun kayıtlı hâli silinmez. Boş not alanında Esc sormadan kapatır; takvim / saat seçici
  açıksa Esc önce onu kapatır.

## Sürüm 2.4 düzeltmesi

- **İkinci monitörde bulanık görüntü:** Program Windows'a artık "her monitöre ayrı ölçek" (Per-Monitor v2) kipinde
  tanıtılıyor. Eskiden yalnızca ana ekranın ölçeğine göre çiziliyordu; ölçeği farklı ikinci monitörde (ör. dizüstü
  %150, monitör %100) Windows pencereyi resim gibi büyütüp küçülttüğü için bulanık görünüyordu. Pencere bir monitörden
  ötekine taşınınca yazı boyutları o monitörün ölçeğine göre kendiliğinden ayarlanır. Not alanında kaydedilmemiş
  yazı varsa ayar, not kaydedilince ya da kapatılınca yapılır (yazı kaybolmaz). Kod: `notdefteri/ekran_dpi.py`.

## Sürüm 2.5 düzeltmeleri

- **Açılışta alt kısım görev çubuğunun altına kaymıyor:** Pencere boyutu artık ekranın tamamına göre değil, Windows
  görev çubuğu hariç kullanılabilir alana göre (başlık çubuğu dahil) hesaplanır. Simgeden ya da kısayol tuşuyla öne
  getirildiğinde de pencere ekrana sığdırılır.
- **Monitörler arası geçişte aynı oran:** Pencere ölçeği farklı bir monitöre taşınınca artık ölçek oranında büyüyüp
  ekranı kaplamıyor; yeni monitörde de ekranın aynı oranını kaplar (2. ekranda yarısıysa 1. ekranda da yarısı),
  ekran dışına ve görev çubuğunun altına taşmaz. Yazılar o monitörün Windows ölçeğine göre net görünür.

## Sürüm 2.6 yenilikleri

- **Boyutlandırma tutamağı:** Pencerenin sağ alt köşesinde, sürüm yazısının sağında küçük noktalı tutamak var.
  Üzerine gelince çapraz ok çıkar; basılı tutup sürükleyince pencere hem genişliğine hem yüksekliğine boyutlanır.
  Tutma alanı Windows'un dar kenarından geniştir (yaklaşık 16 px), köşe kolay tutulur. Pencere ekranı kaplayınca
  gizlenir; görev çubuğunun altına ve ekran dışına taşacak kadar büyütülemez. Windows'un kendi kenarları da çalışır.

## Sürüm 2.7 düzeltmesi

- **Monitör geçişinde pencere ekranı doldurmuyor:** Çözünürlükleri aynı, ölçekleri farklı iki monitörde (ör. %100 ve
  %125) pencere öteki ekrana geçince ölçek farkı kadar büyüyüp neredeyse ekranı dolduruyordu. Artık her iki ekranda
  da ekranın aynı oranını kaplar (aynı çözünürlükte piksel olarak aynı boyut). Yazılar her ekranda o ekranın Windows
  ölçeğine göre gösterilir.

## Sürüm 2.8 değişiklikleri

- **Yazılar her ekranda aynı boyutta:** Laptop ekranı ile büyük ekran arasında geçince yazılar artık büyüyüp
  küçülmüyor; her iki ekranda da Windows'un ana ekran ölçeğindeki boyutta ve net (bulanık değil) görünür. Pencere
  içi yeniden kurulmadığı için yarım kalan not da etkilenmez.
- **Pencere ekran dışına taşmıyor:** Pencere sürüklenip bırakıldığında ekranın dışına ya da görev çubuğunun altına
  taşmışsa kendiliğinden içeri alınır (sürüklerken karışılmaz). Ekrandan büyükse küçültülür. Başka ekrana geçince o
  ekranın da aynı oranını kaplar.

## Sürüm 2.9 yenilikleri

- **İki ekranda gözle aynı yazı boyutu:** 2.8'de yazılar iki ekranda piksel olarak aynıydı; büyük ekranın pikselleri
  iri olduğu için orada gözle daha büyük görünüyordu. Artık Windows'un bildirdiği monitörün gerçek ölçüsüne göre
  ayarlanır: büyük ekranda piksel olarak küçülür, laptop ekranındakiyle gözle aynı boyutta görünür. Monitör ölçüsü
  bilinmiyorsa Windows'un o ekran için seçtiği ölçek kullanılır. Not alanında kaydedilmemiş yazı varsa ayar, not
  kaydedilince ya da kapatılınca yapılır.
- **Yazı ayarı (Ayarlar > Görünüm > Yazı):** Yazı tipi (Segoe UI varsayılan; Calibri, Arial, Tahoma, Verdana,
  Trebuchet MS — bilgisayarda yüklü olanlar) ve boyut (Küçük %90, Normal %100, Büyük %115, Çok büyük %130) seçilir,
  önizlemede görülür; hemen uygulanır. **Varsayılana dön** ile eski hâline gelir. Notların içindeki biçimli yazılar
  değişmez. Kod: `notdefteri/yazi.py`.

## Sürüm 3.0 yenilikleri

- **Yeni not tam ekran:** Üstteki **+ Yeni not** basınca liste gizlenir, not alanı bütün pencereyi kaplar (önem /
  hatırlatıcı / tekrar sağda, not yazısı solda geniş). Rozette "YENİ NOT · TAM EKRAN" yazar. Kaydet, Vazgeç, ✕,
  Ctrl+S ya da Esc ile kapanınca liste (ya da takvim) geri gelir; Ctrl+S / Esc onayları aynen sorulur. Altta ve
  Sağda düzenlerinin ikisinde de böyledir. Listedeki **✎ Düzenle** ve takvimdeki ⊕ eskisi gibi açılır.

## Sürüm 3.1 yenilikleri

- **Düzenle de tam ekran:** Listedeki **✎ Düzenle** ve not görünümündeki **Düzenle** basınca da not alanı bütün
  pencereyi kaplar (rozet: "DÜZENLENİYOR · TAM EKRAN"). Kapanınca liste geri gelir; Ctrl+S / Esc onayları aynıdır.

## Sürüm 3.2 yenilikleri

- **Ayarlar > Hakkında — Geliştirici ile iletişim:** Öneri, istek ya da sorunlar için geliştiricinin e-posta adresi
  görünür. **✉ E-posta yaz** varsayılan e-posta programında (Outlook) konu ve sürüm bilgisi hazır yeni ileti açar;
  **Kopyala** adresi panoya kopyalar.
- **Telif uyarısı:** "Copyright © 2026 Onur Gülçiçek — Tüm hakları saklıdır." ve 5846 sayılı Fikir ve Sanat Eserleri Kanunu
  kapsamındaki koruma bildirimi. Sistem tepsisindeki Hakkında penceresinde de iletişim adresi ve telif satırı var.

## Sürüm 3.3 yenilikleri

- **Telif kutusu yenilendi (Ayarlar > Hakkında):** Yeşil kısım: program ücretsizdir; kurulum dosyası değiştirilmeden
  kullanılabilir, paylaşılabilir ve dağıtılabilir. Kırmızı kısım: kodlarda, tasarımda, adında veya içeriğinde en ufak
  bir değişiklik, parçalarının başka programlarda kullanılması ve satılması yasaktır (5846 sayılı FSEK).

## Sürüm 3.4 yenilikleri

- **Yazı önizlemesi:** Ayarlar > Görünüm > Yazı önizlemesindeki örnek, tamamen genel bir metinle değiştirildi
  ("ÖRNEK NOT BAŞLIĞI"). Programda ve testlerde gerçek kişi, firma adı ya da tutar benzeri örnek kullanılmaz.

## Sürüm 3.5 yenilikleri

- **Yazı boyutu düzeltildi:** Yazılar artık Windows'un her ekran için seçtiği ölçeğe (Ayarlar > Ekran > Ölçek) göre
  ayarlanır; SAP gibi programlarla aynı. 2.9–3.4'te monitörün kendi bildirdiği fiziksel ölçü kullanılıyordu;
  yansıtılan büyük ekranlar bunu yanlış bildirdiği için yazılar çok küçülüyordu. Boyut düğmeleri (Küçük / Normal /
  Büyük / Çok büyük), açılış ve ekran değişimi artık tek bir hesap kullanır; seçilen boyut ekran kontrolüyle bozulmaz.
  Pencere tam ekrandayken başka ekrana geçince de yazı boyutu ayarlanır.
- **Kısayol tam ekranı korur:** Pencere tam ekrandayken kısayola basınca pencere moduna geçmeden doğrudan arka
  plana alınır; tekrar basınca nasıl alındıysa öyle (tam ekransa tam ekran, pencereyse pencere) açılır.
