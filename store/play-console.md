# Play Console beyanları: WAGo!

| Alan | Yanıt |
|---|---|
| Paket adı | com.wagoapp |
| Sürüm | 2.0.0 (4); en düşük Android 7.0 (24), hedef 36 |
| Reklam | Evet (AdMob banner) |
| Reklam kimliği | Evet, reklam amacıyla (AdMob `AD_ID` izni) |
| Uygulama erişimi | Giriş gerekmez |
| Hedef kitle | 18 yaş ve üstü önerilir; çocuklara yönelik değil |
| İçerik derecelendirmesi | Araç; şiddet, cinsellik, kumar yok; kullanıcılar uygulama içinde birbiriyle iletişim kurmaz |
| Gizlilik politikası | `docs/gizlilik.md` herkese açık bir adreste yayımlanmalı |

## Veri güvenliği

Uygulamanın kendisi veri toplamaz; numaralar ve mesajlar cihazda kalır. Kullanıcı gönderirken numara ve metin `wa.me` bağlantısıyla WhatsApp'a aktarılır (kullanıcının başlattığı işlem).

Google Mobile Ads SDK nedeniyle beyan edilmesi gerekenler: yaklaşık konum (IP adresinden), uygulama etkileşimleri, kilitlenme ve teşhis bilgileri, cihaz ya da diğer kimlikler. Hepsi toplanıyor ve paylaşılıyor; amaç reklam, analiz ve sahtekârlığı önleme; aktarımda şifreli. Göndermeden önce Google'ın güncel AdMob veri beyanıyla karşılaştır.

## AdMob

AdMob > Gizlilik ve mesajlaşma bölümünde Avrupa onay mesajı yayımlanmalı. Mesaj yoksa uygulama yalnızca kişiselleştirilmemiş reklam ister.
