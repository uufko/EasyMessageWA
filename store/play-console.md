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

## Play Console durumu (1 Ocak 2027)

- Güncellemelerde Android 16 (API 36) hedefi zorunlu: 2.0.0 hedefi 36.
- 16 KB bellek sayfası desteği için son tarih 1 Şubat 2027: 2.0.0 destekliyor.
- Aynı hesaptaki `wa.me - Direct Message` ve `wa.me - Direkt Mesaj` uygulamaları askıya alınmış. Play Console, üçüncü taraf fikri mülkiyeti örneğini veriyor; asıl gerekçe hesap sahibine gelen e-postada. Göndermeden önce oku ve mağaza metninde, simgede WhatsApp markasını çağrıştıran bir şey kalmadığını doğrula.
- Hesap genelinde: satıcı statüsü Şubat 2027'ye kadar beyan edilmeli, yoksa uygulamalar kaldırılır.
