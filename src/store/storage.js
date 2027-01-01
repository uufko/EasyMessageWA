import AsyncStorage from '@react-native-async-storage/async-storage';
import {countryFromCode, isCountry} from '../phone';
import {CATEGORIES, defaultTemplates, initialState} from './slice';

const KEY = 'wago.v2';
// 1.x anahtarları okunur ama silinmez; taşıma yarıda kalırsa veri yerindedir.
const OLD = ['list', 'localCode', 'theme', 'message', 'messageId'];
const THEMES = ['system', 'light', 'dark'];

const parse = text => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
const list = value => (Array.isArray(value) ? value : []);
const text = value => (typeof value === 'string' ? value : '');
const time = value => (Number.isFinite(value) && value > 0 ? value : 0);

const uniqueBy = (items, key) => {
  const seen = new Set();
  return items.filter(item => !seen.has(item[key]) && seen.add(item[key]));
};

const readV2 = data => ({
  country: isCountry(data.country) ? data.country : initialState.country,
  people: uniqueBy(
    list(data.people)
      .filter(p => /^\+\d{5,15}$/.test(p?.phone))
      .map(p => ({
        phone: p.phone,
        name: text(p.name),
        favorite: p.favorite === true,
        count: Math.max(1, time(p.count)),
        lastAt: time(p.lastAt),
      })),
    'phone',
  ),
  templates: uniqueBy(
    list(data.templates)
      .filter(x => text(x?.id) && text(x?.text).trim())
      .map(x => ({
        id: x.id,
        text: x.text,
        category: CATEGORIES.includes(x.category) ? x.category : 'general',
        usedAt: time(x.usedAt),
      })),
    'id',
  ),
  tasks: uniqueBy(
    list(data.tasks)
      .filter(x => text(x?.id) && /^\+\d{5,15}$/.test(x.phone))
      .map(x => ({
        id: x.id,
        name: text(x.name),
        phone: x.phone,
        templateId: text(x.templateId) || null,
        text: text(x.text),
      })),
    'id',
  ),
  history: uniqueBy(
    list(data.history)
      .filter(x => text(x?.id) && /^\+\d{5,15}$/.test(x.phone))
      .map(x => ({
        id: x.id,
        phone: x.phone,
        text: text(x.text),
        at: time(x.at),
      })),
    'id',
  ),
  keepHistory: data.keepHistory === true,
  themeMode: THEMES.includes(data.themeMode) ? data.themeMode : 'system',
  app: data.app === 'business' ? 'business' : 'whatsapp',
  templateId: text(data.templateId) || null,
});

// 1.x yılı saklamıyordu: bugünden önceki en yakın aynı gün kullanılır.
export const oldDate = (item, now = new Date()) => {
  const date = new Date(
    now.getFullYear(),
    Number(item._month),
    Number(item._day),
    Number(item._hour),
    Number(item._minute),
  );
  if (date > now) {
    date.setFullYear(date.getFullYear() - 1);
  }
  return time(date.getTime());
};

export const migrateV1 = (stored, now = new Date()) => {
  const people = uniqueBy(
    list(parse(stored.list))
      .map(item => ({
        phone: `+${text(item?._phone).replace(/\D/g, '')}`,
        name: '',
        favorite: false,
        count: 1,
        lastAt: item ? oldDate(item, now) : 0,
      }))
      .filter(p => /^\+\d{5,15}$/.test(p.phone)),
    'phone',
  );
  const messages = list(parse(stored.message))
    .slice(1)
    .map((m, index) => ({
      id: `old-${index + 1}`,
      text: text(m?.text),
      category: 'general',
      usedAt: 0,
    }))
    .filter(m => m.text.trim());
  const selected = `old-${stored.messageId}`;
  return {
    country:
      countryFromCode(text(stored.localCode).replace(/\D/g, '')) ??
      initialState.country,
    people,
    // Kullanıcının düzenlediği mesajlar başta, yeni hazır şablonlar arkada.
    templates: [...messages, ...defaultTemplates()],
    // 1.x temanın tersini yazıyordu: "false" koyu demektir.
    themeMode: {false: 'dark', true: 'light'}[stored.theme] ?? 'system',
    app: initialState.app,
    templateId: messages.some(m => m.id === selected) ? selected : null,
  };
};

export const loadState = async () => {
  const stored = Object.fromEntries(await AsyncStorage.multiGet([KEY, ...OLD]));
  const data = parse(stored[KEY]);
  return data ? readV2(data) : migrateV1(stored);
};

export const saveState = ({hydrated, ...state}) =>
  AsyncStorage.setItem(KEY, JSON.stringify(state));
