# WAGo! tasarım tarifi
Referans: `yaz.dc.html`, `kisiler.dc.html`. Yazı tipi: Onest (400, 500, 600, 700).

| Ad | Açık | Koyu |
|---|---|---|
| zemin | #FFFFFF | #0D1513 |
| yazı | #10201D | #EAF2EF |
| ikincil yazı | #5A6B67 | #93A5A0 |
| vurgu | #0E6257 | #7FD0BE |
| düğme / üstündeki yazı | #0E6257 / #FFFFFF | #7FD0BE / #06251F |
| balon | #DDF1EA | #17362F |
| kişi dairesi / yazısı | #EEF2F1 / #3D4F4B | #1C2725 / #C3D0CC |
| hata | #B3261E | #FF9A92 |

## Yaz ekranı
- Öne çıkan öge mesaj balonu: köşeler 26, 26, 6 (sağ alt), 26. Yazı 23/35. Ayrı bir mesaj kutusu yok.
- Değişken alanlar balonun içinde, vurgu renginde ve altı çizgili durur. Boş alan adıyla görünür, göndermeyi deneyince eksikse hata rengine döner.
- Alana dokununca yalnızca o alanın girişi klavyenin üstünde açılır. Sürekli görünen isim/tutar satırları yok. Balonun kalanına dokununca metin düzenlenir.
- Numara 40, yarı kalın, -1.4 harf aralığı. Uzun uluslararası numarada 29'a iner.
- Son kişiler 56'lık daireler, altında ad. Seçili olan vurgu renginde. Görev kısayolları aynı şeritte simgeyle durur.
- Balonun altında sağda "Başka şablon seç", Şablonlar sekmesini açar.
- En altta tam genişlikte "WhatsApp'ta aç", sonra üç yazılı sekme: Yaz, Kişiler, Şablonlar. Sekmelerde simge yok.

## Kişiler
- En üstteki favori balon renginde kartta, "Yaz" düğmesiyle. Diğer favoriler ve son yazılanlar 76 yüksekliğinde çizgisiz satır.
- Satırdaki mevcut menü işlemleri korunur, uzun basmayla ve erişilebilirlik eylemiyle de açılır.

## Simge
- Kullanıcı seçti ve dosyaları yerinde: uyarlanabilir simge, tek renkli sürüm, eski Android PNG'leri, arka plan rengi ve `store/gorseller/simge-512.png`. Kaynak `simge.svg`. Yeniden çizme ya da eski betikle üzerine yazma.
- Mağaza tanıtım görseli eski simgeyi gösteriyorsa bununla yenilenir.

## Ortak kurallar
- Bu, kullanıcının onayladığı tasarımdır. Daha önce denenen renk, yazı tipi ve düzenlerin yerine geçer.
- Yalnızca görünüm değişir. Store, mantık, reklam, erişilebilirlik etiketleri, geri alma ve hata davranışları aynen kalır. Reklam davranışı ve boşlukları korunur.
- Yanındaki `.dc.html` dosyaları 390x844 referans ekranlardır. Ölçü, renk ve metinler satır içi stillerde yazılıdır; px değerlerini dp olarak al. Örnek kişi ve ürünler yalnızca temsilidir.
- Ayırıcı çizgi, gölge, gradyan, gri kutu içinde kutu yok. Ayrım boşlukla ve yazı boyuyla yapılır. Her ekranda tek bir renkli alan öne çıkar.
- Kenar boşluğu 24. Dokunma alanı en az 44 (ekran klavyesi hariç). Yazı tipi büyütüldüğünde ve dar ekranda metin kesilmez, ekran kayar.
- Simgeler 24x24 çizgi simge, kalınlık 1.8-2. Mevcut Lucide simgeleri kullanılabilir.
- Yazı tipi statik TTF olarak eklenir, lisansı `docs/lisanslar` altına konur. Kullanılmayan eski yazı tipleri silinir.
- Burada çizilmeyen ekranlar ve alt sayfalar aynı renk, yazı ve köşe değerleriyle güncellenir: 36'lık başlık, 60 yüksekliğinde hap düğme, üst köşesi 28 alt sayfa.
- Bitince: testler, lint, açık ve koyu görünümde emülatör ekran görüntüsü. Görüntüyü referansla yan yana karşılaştır.
