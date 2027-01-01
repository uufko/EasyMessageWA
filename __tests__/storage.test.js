import AsyncStorage from '@react-native-async-storage/async-storage';
import {connectStorage, createStore} from '../src/redux/store';
import {
  activeMessage,
  addToHistory,
  editMessage,
  selectMessage,
  setLocalNumber,
  toggleTheme,
} from '../src/redux/numberSlice';
import {t} from '../src/strings';

const flush = () => new Promise(resolve => setImmediate(resolve));
const open = async () => {
  const store = createStore();
  await connectStorage(store);
  return store;
};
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

test('1.1 sürümünün kayıtları korunur', async () => {
  const message = ['', 'Adres & kat?', 'iki', 'üç', 'dört'].map((text, id) => ({
    id: String(id),
    text,
  }));
  await AsyncStorage.multiSet([
    ['list', JSON.stringify([old, {bozuk: 1}])],
    ['localCode', '+44'],
    ['theme', 'false'],
    ['message', JSON.stringify(message)],
    ['messageId', '1'],
  ]);
  const state = (await open()).getState().number;
  expect(state.phoneList).toEqual([{...old, _imageState: true}]);
  expect(state.localNumber).toBe('+44');
  expect(state.darkTheme).toBe(true);
  expect(state.messages).toEqual(['Adres & kat?', 'iki', 'üç', 'dört']);
  expect(activeMessage(state)).toBe('Adres & kat?');
});

test('ilk açılışta varsayılanlar gelir, mesaj seçili değildir', async () => {
  const state = (await open()).getState().number;
  expect(state).toMatchObject({
    localNumber: '+90',
    phoneList: [],
    darkTheme: false,
    messages: t.messages,
    selectedMessage: null,
  });
});

test('değişiklikler yeniden açılışta geri gelir', async () => {
  const store = await open();
  for (let i = 0; i < 12; i++) {
    store.dispatch(addToHistory(`+9053212345${i + 10}`));
  }
  store.dispatch(toggleTheme());
  store.dispatch(setLocalNumber('1'));
  store.dispatch(selectMessage(2));
  store.dispatch(editMessage('Yoldayım'));
  await flush();
  await flush();

  const state = (await open()).getState().number;
  expect(state.phoneList).toHaveLength(10);
  expect(state.phoneList[0]._phone).toBe('+905321234521');
  expect(state.darkTheme).toBe(true);
  expect(state.localNumber).toBe('+1');
  expect(activeMessage(state)).toBe('Yoldayım');
});

test('dolu geçmişte aynı numara başa taşınır, başka kayıt silinmez', () => {
  const store = createStore();
  for (let i = 0; i < 10; i++) {
    store.dispatch(addToHistory(`+9053212345${i + 10}`));
  }
  store.dispatch(addToHistory('+905321234515'));
  const phones = store.getState().number.phoneList.map(i => i._phone);
  expect(phones).toHaveLength(10);
  expect(phones[0]).toBe('+905321234515');
  expect(phones).toContain('+905321234510');
});

test('okuma hatasında kayıtların üzerine yazılmaz', async () => {
  await AsyncStorage.setItem('list', JSON.stringify([old]));
  AsyncStorage.multiGet.mockRejectedValueOnce(new Error('okunamadı'));
  const store = createStore();
  await expect(connectStorage(store)).rejects.toThrow('okunamadı');
  store.dispatch(toggleTheme());
  await flush();
  expect(await AsyncStorage.getItem('list')).toBe(JSON.stringify([old]));
});
