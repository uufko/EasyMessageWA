import React from 'react';
import {BackHandler, NativeModules, TextInput} from 'react-native';
import renderer, {act} from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';
import {numberFromLink} from '../src/screens/Main';
import {searchCountries} from '../src/screens/CountrySheet';
import {COUNTRIES} from '../src/data/countries';
import {t} from '../src/i18n';

const {DirectChat} = NativeModules;
const wait = () => act(() => new Promise(r => setTimeout(r, 30)));
let app;
const open = async () => {
  await act(async () => {
    app = renderer.create(<App />);
  });
  await wait();
};
const press = async label => {
  const nodes = app.root.findAll(
    n => n.props.accessibilityLabel === label && n.props.onPress,
  );
  if (!nodes.length) {
    throw new Error(`Düğme yok: ${label}`);
  }
  await act(async () => nodes[0].props.onPress());
  await wait();
};
const field = label =>
  app.root
    .findAllByType(TextInput)
    .find(n => n.props.accessibilityLabel === label);
const type = (label, text) =>
  act(async () => field(label).props.onChangeText(text));
const texts = node =>
  typeof node === 'string'
    ? [node]
    : (Array.isArray(node) ? node : node?.children ?? []).flatMap(texts);
const has = text => texts(app.toJSON()).some(x => x.includes(text));

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});
afterEach(() => act(async () => app?.unmount()));

test('numara yazılır, şablon seçilir, WhatsApp açılır ve kişi kaydolur', async () => {
  await open();
  await type(t.phone, '05321234567');
  const template = t.defaults[2][1];
  await press(t.otherTemplate);
  await press(template);
  await press(t.send);
  expect(DirectChat.open).toHaveBeenCalledWith(
    `https://wa.me/905321234567?text=${encodeURIComponent(template)}`,
    'whatsapp',
  );
  expect(field(t.phone).props.value).toBe('');
  await press(t.people);
  expect(has('532 123 45 67')).toBe(true);
});

test('eksik numarada açmaz, nedenini söyler', async () => {
  await open();
  await type(t.phone, '0532');
  await press(t.send);
  expect(DirectChat.open).not.toHaveBeenCalled();
  expect(has(t.status.short)).toBe(true);
});

test('açılamazsa numara yerinde kalır ve kişi kaydedilmez', async () => {
  DirectChat.open.mockRejectedValueOnce(new Error('yok'));
  await open();
  await type(t.phone, '5321234567');
  await press(t.send);
  expect(has(t.cannotOpen)).toBe(true);
  expect(field(t.phone).props.value).toBe('532 123 45 67');
  await press(t.people);
  expect(has(t.noPeople)).toBe(true);
});

test('panodaki metinden numarayı alır', async () => {
  DirectChat.readClipboard.mockResolvedValueOnce('Ayşe +49 1512 3456789');
  await open();
  await press(t.paste);
  expect(field(t.phone).props.value).toBe('+49 1512 3456789');
});

test('WhatsApp yoksa tarayıcıda açılacağını söyler', async () => {
  DirectChat.installedApps.mockResolvedValue({
    whatsapp: false,
    business: false,
  });
  await open();
  expect(has(t.noWhatsApp)).toBe(true);
  await type(t.phone, '5321234567');
  await press(t.sendBrowser);
  expect(DirectChat.open).toHaveBeenCalledWith(
    'https://wa.me/905321234567',
    '',
  );
  DirectChat.installedApps.mockResolvedValue({whatsapp: true, business: false});
});

test('yeni şablon eklenir, silinir ve geri alınır', async () => {
  await open();
  await press(t.templates);
  await press(t.newTemplate);
  await type(t.templateText, 'Özel mesaj & çay');
  await press(t.save);
  expect(has('Özel mesaj & çay')).toBe(true);
  await press(`${t.editTemplate}: Özel mesaj & çay`);
  await press(t.delete);
  expect(has('Özel mesaj & çay')).toBe(false);
  const undo = app.root.findAll(
    n =>
      n.props.onPress &&
      n.props.style?.minHeight === 48 &&
      !n.props.accessibilityLabel,
  );
  await act(async () => undo[0].props.onPress());
  expect(has('Özel mesaj & çay')).toBe(true);
});

test('kişiye isim verilir ve favori yapılır', async () => {
  await open();
  await type(t.phone, '5321234567');
  await press(t.send);
  await press(t.people);
  await press(`+90 532 123 45 67: ${t.editPerson}`);
  await type(t.name, 'Işıl');
  await press(t.save);
  await press(`Işıl: ${t.editPerson}`);
  await press(t.favorite);
  await press(t.close);
  // Tek favori bölüm başlığı yerine en üstteki kartta durur.
  expect(
    app.root.findAll(n =>
      n.props.accessibilityLabel?.startsWith('Işıl, +90 532 123 45 67'),
    ),
  ).not.toHaveLength(0);
  expect(has(t.recent)).toBe(false);
});

test('okuma hatasında yeniden denenebilir', async () => {
  AsyncStorage.multiGet.mockRejectedValueOnce(new Error('disk'));
  await open();
  expect(has(t.loadFailed)).toBe(true);
  await press(t.retry);
  expect(field(t.phone)).toBeTruthy();
});

test('geri tuşu sekmelerden yazma ekranına döner', async () => {
  const add = jest.spyOn(BackHandler, 'addEventListener');
  await open();
  await press(t.people);
  const handler = add.mock.calls.at(-1)[1];
  await act(async () => expect(handler()).toBe(true));
  await wait();
  expect(field(t.phone)).toBeTruthy();
});

test('başka uygulamadan gelen bağlantı', () => {
  expect(
    numberFromLink('wago://number?text=Tel%3A%200532%20123%2045%2067'),
  ).toBe('0532 123 45 67');
  expect(numberFromLink('wago://number?text=%')).toBe('');
  expect(numberFromLink(null)).toBe('');
});

test('ülke araması aksansız, kodla ve iki dilde çalışır', () => {
  const find = q => searchCountries(q, COUNTRIES).map(row => row[0]);
  expect(find('turkiye')).toContain('TR');
  expect(find('+49')).toEqual(['DE']);
  expect(find('almanya')).toEqual(['DE']);
  expect(find('Germany')).toEqual(['DE']);
  expect(find('İspanya')).toEqual(['ES']);
});

test('değişken alanlar dolmadan göndermez, dolunca metne yerleşir', async () => {
  await open();
  await type(t.phone, '5321234567');
  await type(t.message, 'Merhaba {isim}, {tutar} için teşekkürler');
  await press(t.send);
  expect(DirectChat.open).not.toHaveBeenCalled();
  expect(has(t.fillFields)).toBe(true);
  // Eksik ilk alanın girişi kendiliğinden açılır, biri bitince sıradaki gelir.
  await type('isim', 'Işıl');
  expect(field('tutar')).toBeUndefined();
  await press(t.next);
  await type('tutar', '500 ₺');
  await press(t.done);
  expect(field('tutar')).toBeUndefined();
  await press(t.send);
  expect(DirectChat.open).toHaveBeenCalledWith(
    `https://wa.me/905321234567?text=${encodeURIComponent(
      'Merhaba Işıl, 500 ₺ için teşekkürler',
    )}`,
    'whatsapp',
  );
});

test('görev kurulur, ana ekranda tek dokunuşla numarayı ve mesajı getirir', async () => {
  await open();
  await press(t.templates);
  await press(t.tasks);
  await press(t.newTask);
  await press(t.save);
  expect(has(t.status.empty)).toBe(true);
  await type(t.taskName, 'Kargo sor');
  await type(t.taskPhone, '05321234567');
  const text = t.defaults[4][1];
  await press(text);
  await press(t.save);
  expect(has('Kargo sor')).toBe(true);
  await press(t.compose);
  await press('Kargo sor');
  expect(field(t.phone).props.value).toBe('532 123 45 67');
  expect(field(t.message).props.value).toBe(text);
});

test('geçmiş kapalıyken mesaj saklanmaz, açılınca saklanır ve yeniden kullanılır', async () => {
  const send = async () => {
    await type(t.phone, '5321234567');
    await type(t.message, 'Selam');
    await press(t.send);
    await press(t.people);
    await press(t.history);
  };
  await open();
  await send();
  const entry = () =>
    app.root.findAll(
      n => n.props.accessibilityLabel === '+90 532 123 45 67, Selam',
    ).length;
  expect(entry()).toBe(0);
  await press(t.keepHistory);
  await press(t.close);
  await press(t.compose);
  await send();
  expect(entry()).toBeGreaterThan(0);
  await press('+90 532 123 45 67, Selam');
  expect(field(t.message).props.value).toBe('Selam');
});

test('şablon, kullanıcının yazdığı metnin yerine geçerse geri alınır', async () => {
  await open();
  await type(t.message, 'Kendi metnim');
  await press(t.otherTemplate);
  await press(t.defaults[2][1]);
  expect(field(t.message).props.value).toBe(t.defaults[2][1]);
  expect(has(t.replaced)).toBe(true);
  const undo = app.root.findAll(
    n =>
      n.props.onPress &&
      n.props.style?.minHeight === 48 &&
      !n.props.accessibilityLabel,
  );
  await act(async () => undo[0].props.onPress());
  expect(field(t.message).props.value).toBe('Kendi metnim');
});

test('en üstteki favori kartta durur ve düğmesiyle yazmaya geçer', async () => {
  await open();
  await type(t.phone, '5321234567');
  await press(t.send);
  await press(t.people);
  await press(`+90 532 123 45 67: ${t.editPerson}`);
  await type(t.name, 'Usta Kemal');
  await press(t.favorite);
  await press(t.save);
  expect(has(t.times(1))).toBe(true);
  const card = app.root.findAll(
    n =>
      n.props.onPress &&
      n.props.accessibilityLabel?.startsWith('Usta Kemal, +90 532 123 45 67'),
  );
  await act(async () => card[0].props.onPress());
  await wait();
  expect(field(t.phone).props.value).toBe('532 123 45 67');
});
