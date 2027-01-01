# WAGo! - Direct Message

Numarayı rehbere kaydetmeden WhatsApp sohbeti açan Android uygulaması (React Native). Ülkeye göre numara doğrulama, favori ve sık kişiler, kategorili ve değişken alanlı mesaj şablonları, mesaj görevleri, WhatsApp Business seçimi.

![WAGo! - Direct Message ekranları](store/gorseller/ozet.png)

## Geliştirme

Node 22.11+, JDK 17 ve Android SDK 37 gerekir.

```sh
npm ci
npm start            # Metro
npm run android      # hata ayıklama sürümü
npm test && npm run lint
```

## Yapı

- `src/phone.js`: numara çözümleme ve `wa.me` bağlantısı
- `src/fields.js`: `{isim}`, `{tarih}`, `{tutar}` gibi alanlar
- `src/store/`: Redux durumu, kalıcı kayıt ve 1.x verisinin taşınması
- `src/screens/`, `src/ui/`: ekranlar ve ortak bileşenler
- `src/native/chat.js`, `DirectChatModule.kt`: uygulama seçimi ve pano
- `src/i18n.js`: Türkçe ve İngilizce metinler

## Yayın paketi

İmza bilgileri depoda tutulmaz. `%USERPROFILE%\.gradle\gradle.properties` içine yaz:

```properties
MYAPP_UPLOAD_STORE_FILE=C:/yol/upload.keystore
MYAPP_UPLOAD_STORE_PASSWORD=...
MYAPP_UPLOAD_KEY_ALIAS=...
MYAPP_UPLOAD_KEY_PASSWORD=...
```

```sh
cd android && ./gradlew bundleRelease
# android/app/build/outputs/bundle/release/app-release.aab
```

Bu bilgiler yoksa paket imzasız üretilir. Mağaza metinleri ve beyanlar `store/`, yapılacaklar `docs/BACKLOG.md`, gizlilik politikası `docs/gizlilik.md` içinde.

Simgeler: [Lucide](https://lucide.dev) (ISC) ve tasarımdaki çizimler. Yazı tipi: [Onest](https://fonts.google.com/specimen/Onest) (OFL). Lisanslar `docs/lisanslar` içinde, tasarım tarifi `docs/tasarim/TASARIM.md` dosyasında.
