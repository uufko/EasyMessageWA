import {I18nManager} from 'react-native';

const tr = {
  compose: 'Yaz',
  people: 'Kişiler',
  templates: 'Şablonlar',
  settings: 'Ayarlar',
  headline: 'Kaydetmeden yaz.',
  to: 'Kime?',
  country: 'Ülke seç',
  searchCountry: 'Ülke veya kod ara',
  noResult: 'Sonuç bulunamadı',
  phone: 'Telefon numarası',
  paste: 'Yapıştır',
  clear: 'Temizle',
  pasteEmpty: 'Panoda telefon numarası yok',
  message: 'Mesaj',
  messagePlaceholder: 'Mesajını yaz ya da aşağıdan bir şablon seç',
  saveAsTemplate: 'Şablon yap',
  savedTemplate: 'Şablonlara eklendi',
  replaced: 'Yazdığın mesajın yerine şablon geldi',
  send: 'WhatsApp’ta aç',
  sendBusiness: 'Business’ta aç',
  sendBrowser: 'Tarayıcıda aç',
  noWhatsApp:
    'WhatsApp bu telefonda bulunamadı. Sohbet bağlantısı tarayıcıda açılır.',
  cannotOpen: 'Sohbet açılamadı. WhatsApp kurulu mu, kontrol et.',
  status: {
    empty: 'Başında 0 olsa da olur, numarayı yaz ya da yapıştır.',
    short: 'Numara eksik görünüyor.',
    long: 'Numara fazla uzun, bir kontrol et.',
    invalid: 'Bu bir telefon numarasına benzemiyor.',
    unusual: 'Bu ülke için alışılmadık bir numara. Yine de deneyebilirsin.',
  },
  favorites: 'Favoriler',
  frequent: 'Sık yazılanlar',
  recent: 'Son yazılanlar',
  noPeople: 'Henüz kimseye yazmadın',
  noPeopleText:
    'Yazdığın numaralar burada birikir. Rehberine dokunmaz, telefonundan çıkmaz.',
  writeFirst: 'İlk mesajını yaz',
  favorite: 'Favorilere ekle',
  unfavorite: 'Favorilerden çıkar',
  editPerson: 'Kişiyi düzenle',
  name: 'İsim (isteğe bağlı)',
  delete: 'Sil',
  deletedPerson: 'Kişi silindi',
  deletedTemplate: 'Şablon silindi',
  undo: 'Geri al',
  save: 'Kaydet',
  cancel: 'Vazgeç',
  close: 'Kapat',
  newTemplate: 'Yeni şablon',
  editTemplate: 'Şablonu düzenle',
  templateText: 'Mesaj metni',
  category: 'Kategori',
  duplicate: 'Çoğalt',
  duplicated: 'Şablon çoğaltıldı',
  searchTemplate: 'Şablonlarda ara',
  all: 'Tümü',
  noTemplate: 'Burada şablon yok',
  noTemplateText: 'Sık yazdığın mesajı bir kez kaydet, sonra tek dokunuşla kullan.',
  use: 'Mesajda kullan',
  categories: {
    general: 'Genel',
    greeting: 'Selam',
    work: 'İş',
    delivery: 'Teslimat',
    meeting: 'Buluşma',
  },
  theme: 'Görünüm',
  themes: {system: 'Sistem', light: 'Açık', dark: 'Koyu'},
  app: 'Hangi uygulamayla açılsın?',
  privacyTitle: 'Gizlilik',
  privacy:
    'Numaralar ve şablonlar yalnızca bu telefonda saklanır. WaGo rehberine erişmez.',
  adChoices: 'Reklam gizlilik tercihleri',
  tip: 'İpucu: Başka bir uygulamada numarayı seçip menüden “WaGo ile yaz” diyebilirsin.',
  today: 'Bugün',
  yesterday: 'Dün',
  months: 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(
    ' ',
  ),
  times: n => `${n} mesaj`,
  saveFailed: 'Değişiklikler kaydedilemedi',
  loadFailed: 'Kayıtların okunamadı',
  loadFailedText: 'Kayıtlarına dokunulmadı.',
  retry: 'Yeniden dene',
  defaults: [
    ['greeting', 'Merhaba! Numaranı rehberime eklemeden yazıyorum, müsait misin?'],
    ['greeting', 'Merhaba, umarım günün güzel geçiyordur.'],
    ['work', 'Merhaba, ilanınız için yazıyorum. Hâlâ geçerli mi?'],
    ['work', 'Merhaba, fiyat bilgisi alabilir miyim?'],
    ['delivery', 'Merhaba, siparişim ne zaman teslim edilir?'],
    ['delivery', 'Kapıdayım, inebilir misiniz?'],
    ['meeting', 'Konum gönderebilir misin?'],
    ['meeting', 'Yoldayım, birazdan oradayım.'],
  ],
};

const en = {
  compose: 'Write',
  people: 'People',
  templates: 'Templates',
  settings: 'Settings',
  headline: 'Message, don’t save.',
  to: 'To whom?',
  country: 'Choose country',
  searchCountry: 'Search country or code',
  noResult: 'No results',
  phone: 'Phone number',
  paste: 'Paste',
  clear: 'Clear',
  pasteEmpty: 'No phone number on the clipboard',
  message: 'Message',
  messagePlaceholder: 'Write a message or pick a template below',
  saveAsTemplate: 'Make template',
  savedTemplate: 'Added to templates',
  replaced: 'Your message was replaced by the template',
  send: 'Open in WhatsApp',
  sendBusiness: 'Open in Business',
  sendBrowser: 'Open in browser',
  noWhatsApp:
    'WhatsApp was not found on this phone. The chat link opens in the browser.',
  cannotOpen: 'The chat could not be opened. Check that WhatsApp is installed.',
  status: {
    empty: 'Type or paste the number, a leading 0 is fine.',
    short: 'The number looks incomplete.',
    long: 'The number is too long, please check it.',
    invalid: 'This does not look like a phone number.',
    unusual: 'Unusual number for this country. You can still try it.',
  },
  favorites: 'Favorites',
  frequent: 'Most messaged',
  recent: 'Recent',
  noPeople: 'You have not messaged anyone yet',
  noPeopleText:
    'Numbers you message appear here. Your contacts are never touched and nothing leaves your phone.',
  writeFirst: 'Write your first message',
  favorite: 'Add to favorites',
  unfavorite: 'Remove from favorites',
  editPerson: 'Edit person',
  name: 'Name (optional)',
  delete: 'Delete',
  deletedPerson: 'Person deleted',
  deletedTemplate: 'Template deleted',
  undo: 'Undo',
  save: 'Save',
  cancel: 'Cancel',
  close: 'Close',
  newTemplate: 'New template',
  editTemplate: 'Edit template',
  templateText: 'Message text',
  category: 'Category',
  duplicate: 'Duplicate',
  duplicated: 'Template duplicated',
  searchTemplate: 'Search templates',
  all: 'All',
  noTemplate: 'No templates here',
  noTemplateText: 'Save a message you often write, then use it with one tap.',
  use: 'Use in message',
  categories: {
    general: 'General',
    greeting: 'Greeting',
    work: 'Work',
    delivery: 'Delivery',
    meeting: 'Meeting up',
  },
  theme: 'Appearance',
  themes: {system: 'System', light: 'Light', dark: 'Dark'},
  app: 'Which app should open?',
  privacyTitle: 'Privacy',
  privacy:
    'Numbers and templates are stored only on this phone. WaGo does not access your contacts.',
  adChoices: 'Ad privacy choices',
  tip: 'Tip: select a number in any app and choose “Message with WaGo” from the menu.',
  today: 'Today',
  yesterday: 'Yesterday',
  months: 'January February March April May June July August September October November December'.split(
    ' ',
  ),
  times: n => (n === 1 ? '1 message' : `${n} messages`),
  saveFailed: 'Changes could not be saved',
  loadFailed: 'Your data could not be read',
  loadFailedText: 'Nothing was changed.',
  retry: 'Try again',
  defaults: [
    ['greeting', 'Hi! I am writing without saving your number, is now a good time?'],
    ['greeting', 'Hi, I hope your day is going well.'],
    ['work', 'Hello, I am writing about your listing. Is it still available?'],
    ['work', 'Hello, could you share the price?'],
    ['delivery', 'Hello, when will my order be delivered?'],
    ['delivery', 'I am at the door, could you come down?'],
    ['meeting', 'Could you send me your location?'],
    ['meeting', 'On my way, I will be there soon.'],
  ],
};

export const pickLanguage = locale => (/^tr\b|^tr_/i.test(locale ?? '') ? 'tr' : 'en');
export const language = pickLanguage(I18nManager.getConstants().localeIdentifier);
export const strings = {tr, en};
export const t = strings[language];

const sameDay = (a, b) => a.toDateString() === b.toDateString();

export const formatWhen = (ms, now = new Date()) => {
  const date = new Date(ms);
  const time = [date.getHours(), date.getMinutes()]
    .map(n => String(n).padStart(2, '0'))
    .join(':');
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(date, now)) {
    return `${t.today} ${time}`;
  }
  return sameDay(date, yesterday)
    ? `${t.yesterday} ${time}`
    : `${date.getDate()} ${t.months[date.getMonth()]}`;
};
