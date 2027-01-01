import AsyncStorage from '@react-native-async-storage/async-storage';
import {connectStorage, createStore} from '../src/store';
import {
  actions,
  groupPeople,
  newTask,
  quickTemplates,
  RECENT_LIMIT,
  taskText,
} from '../src/store/slice';
import {migrateV1, oldDate} from '../src/store/storage';
import {autoValues, fieldNames, fillFields} from '../src/fields';
import {strings} from '../src/i18n';

const flush = () => new Promise(resolve => setImmediate(resolve));
const open = async () => {
  const store = createStore();
  await connectStorage(store);
  return store;
};
const wago = store => store.getState().wago;
const old = {
  _imageState: false,
  _phone: '+905321234567',
  _day: 6,
  _month: 8,
  _dayName: 6,
  _hour: 11,
  _minute: '05',
};

beforeEach(() => AsyncStorage.clear());

describe('1.x verisinin taşınması', () => {
  test('geçmiş, mesajlar, seçim, tema ve ülke korunur', async () => {
    const texts = ['', 'Adres & kat?', 'iki', '', 'dört'];
    await AsyncStorage.multiSet([
      ['list', JSON.stringify([old, null, {bozuk: 1}, old])],
      ['localCode', '+44'],
      ['theme', 'false'],
      ['message', JSON.stringify(texts.map((text, id) => ({id, text})))],
      ['messageId', '1'],
    ]);
    const state = wago(await open());
    expect(state.people).toHaveLength(1);
    expect(state.people[0].phone).toBe('+905321234567');
    expect(new Date(state.people[0].lastAt).getMonth()).toBe(8);
    expect(state.country).toBe('GB');
    expect(state.themeMode).toBe('dark');
    expect(state.templates.slice(0, 3).map(x => x.text)).toEqual([
      'Adres & kat?',
      'iki',
      'dört',
    ]);
    expect(state.templateId).toBe('old-1');
  });
  test('eski kayıtlar silinmez, ikinci açılış yeni kaydı okur', async () => {
    await AsyncStorage.setItem('list', JSON.stringify([old]));
    const store = await open();
    store.dispatch(
      actions.updatePerson({phone: old._phone, name: 'Ali', favorite: true}),
    );
    await flush();
    expect(await AsyncStorage.getItem('list')).toBe(JSON.stringify([old]));
    expect(wago(await open()).people[0]).toMatchObject({
      name: 'Ali',
      favorite: true,
    });
  });
  test('yıl bilgisi geleceğe düşmez', () => {
    const now = new Date(2027, 0, 1, 12);
    expect(new Date(oldDate(old, now)).getFullYear()).toBe(2026);
    expect(oldDate({}, now)).toBe(0);
  });
  test('ilk kurulumda hazır şablonlar gelir', () => {
    const state = migrateV1({});
    expect(state.templates).toHaveLength(8);
    expect(state).toMatchObject({people: [], country: 'TR', templateId: null});
  });
});

test('bozuk 2.0 kaydı çökertmez', async () => {
  await AsyncStorage.setItem(
    'wago.v2',
    JSON.stringify({
      people: [{phone: 'x'}, {phone: '+905321234567', count: 'a'}],
      templates: [{id: 'a', text: 'Selam', category: 'yok'}, {}],
      country: 'XX',
      themeMode: 3,
    }),
  );
  const state = wago(await open());
  expect(state.people).toHaveLength(1);
  expect(state.templates).toEqual([
    {id: 'a', text: 'Selam', category: 'general', usedAt: 0},
  ]);
  expect(state).toMatchObject({country: 'TR', themeMode: 'system'});
});

test('okuma hatasında üzerine yazılmaz', async () => {
  await AsyncStorage.setItem('list', JSON.stringify([old]));
  AsyncStorage.multiGet.mockRejectedValueOnce(new Error('okunamadı'));
  const store = createStore();
  await expect(connectStorage(store)).rejects.toThrow('okunamadı');
  store.dispatch(actions.setThemeMode('dark'));
  await flush();
  expect(await AsyncStorage.getItem('wago.v2')).toBe(null);
});

test('geçmiş sınırı favorileri silmez', () => {
  const store = createStore();
  store.dispatch(actions.messageSent('+900000000', null, 1));
  store.dispatch(actions.updatePerson({phone: '+900000000', favorite: true}));
  for (let i = 1; i <= RECENT_LIMIT + 5; i++) {
    store.dispatch(actions.messageSent(`+90000${1000 + i}`, null, i + 1));
  }
  const {people} = wago(store);
  expect(people).toHaveLength(RECENT_LIMIT + 1);
  expect(people.some(p => p.favorite)).toBe(true);
});

test('kişiler bölümlere bir kez girer', () => {
  const person = (phone, count, favorite = false) => ({
    phone,
    count,
    favorite,
    lastAt: 1,
  });
  const groups = groupPeople([
    person('a', 9, true),
    person('b', 4),
    person('c', 1),
  ]);
  expect(groups.favorites.map(p => p.phone)).toEqual(['a']);
  expect(groups.frequent.map(p => p.phone)).toEqual(['b']);
  expect(groups.recent.map(p => p.phone)).toEqual(['c']);
});

test('şablon çoğaltma, silme, geri alma ve son kullanılan sırası', async () => {
  const store = await open();
  const ids = () => wago(store).templates.map(x => x.id);
  const before = ids();
  store.dispatch(actions.duplicateTemplate(before[1]));
  expect(ids()).toHaveLength(9);
  expect(wago(store).templates[2].text).toBe(wago(store).templates[1].text);

  const template = wago(store).templates[0];
  store.dispatch(actions.selectTemplate(template.id));
  store.dispatch(actions.removeTemplate(template.id));
  expect(wago(store).templateId).toBe(null);
  store.dispatch(actions.restoreTemplate({template, index: 0}));
  expect(ids()[0]).toBe(template.id);

  store.dispatch(actions.messageSent('+905321234567', before[3], 50));
  expect(quickTemplates(wago(store).templates)[0].id).toBe(before[3]);
});

test('iki dilde aynı metinler var', () => {
  const keys = o =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === 'object' ? keys(v).map(x => `${k}.${x}`) : [k],
    );
  expect(keys(strings.tr)).toEqual(keys(strings.en));
});

test('alanlar büyük/küçük harfe bakmaz, boş kalan alan metinde durur', () => {
  const text = 'Sayın {İsim}, { Tutar } ve {isim} {} {tarih}';
  const names = fieldNames(text);
  expect(names).toEqual(['isim', 'tutar', 'tarih']);
  const values = autoValues(names, 'Ali $& Can', new Date(2027, 0, 5));
  expect(values.tarih).toMatch(/^5 .+ 2027$/);
  expect(fillFields(text, {...values, tarih: ''})).toBe(
    'Sayın Ali $& Can, { Tutar } ve Ali $& Can {} {tarih}',
  );
});

test('görevler ve geçmiş kaydolur, şablon silinince görev metni kalır', async () => {
  const store = await open();
  const template = wago(store).templates[2];
  store.dispatch(actions.saveTask(newTask('+905321234567', template.id)));
  store.dispatch(actions.removeTemplate(template.id));
  store.dispatch(actions.setKeepHistory(true));
  store.dispatch(actions.messageSent('+905321234567', null, 7, 'Selam'));
  await flush();
  const state = wago(await open());
  expect(taskText(state.tasks[0], state.templates)).toBe(template.text);
  expect(state.history[0]).toMatchObject({text: 'Selam', at: 7});
  expect(state.keepHistory).toBe(true);
});
