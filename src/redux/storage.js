import AsyncStorage from '@react-native-async-storage/async-storage';
import {cleanCode} from '../phone';
import {t} from '../strings';

// Anahtarlar ve biçimleri yayındaki 1.1 ile aynıdır: güncelleyen kullanıcının
// geçmişi, hazır mesajları ve ayarları korunur.
const KEYS = {
  history: 'list',
  code: 'localCode',
  theme: 'theme',
  messages: 'message', // [{id: '0', text: ''}, {id: '1', text: '...'}, ...]
  selected: 'messageId', // '0': seçili mesaj yok
};

const parse = text => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const readHistory = value => {
  const seen = new Set();
  return (Array.isArray(value) ? value : [])
    .filter(
      item =>
        typeof item?._phone === 'string' &&
        t.months[item._month] !== undefined &&
        t.days[item._dayName] !== undefined &&
        !seen.has(item._phone) &&
        seen.add(item._phone),
    )
    .map(item => ({...item, _imageState: true}));
};

export const loadState = async () => {
  const stored = Object.fromEntries(
    await AsyncStorage.multiGet(Object.values(KEYS)),
  );
  const messages = parse(stored[KEYS.messages]);
  const selected = Number(stored[KEYS.selected]);
  const code = cleanCode(stored[KEYS.code] ?? '');

  return {
    phoneList: readHistory(parse(stored[KEYS.history])),
    localNumber: code === '+' ? '+90' : code,
    // 1.1 temanın tersini yazıyordu: "false" koyu tema demektir.
    darkTheme: stored[KEYS.theme] === 'false',
    messages: t.messages.map((text, index) => {
      const saved = messages?.[index + 1]?.text;
      return typeof saved === 'string' ? saved : text;
    }),
    selectedMessage: t.messages[selected - 1] ? selected - 1 : null,
  };
};

export const saveState = state =>
  AsyncStorage.multiSet([
    [KEYS.history, JSON.stringify(state.phoneList)],
    [KEYS.code, state.localNumber],
    [KEYS.theme, String(!state.darkTheme)],
    [
      KEYS.messages,
      JSON.stringify(
        ['', ...state.messages].map((text, id) => ({id: String(id), text})),
      ),
    ],
    [
      KEYS.selected,
      String(state.selectedMessage === null ? 0 : state.selectedMessage + 1),
    ],
  ]);
