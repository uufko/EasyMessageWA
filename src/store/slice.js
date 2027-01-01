import {createSlice, nanoid} from '@reduxjs/toolkit';
import {t} from '../i18n';

export const CATEGORIES = [
  'general',
  'greeting',
  'work',
  'delivery',
  'meeting',
];
// Favoriler sınıra dahil değildir ve hiçbir zaman kendiliğinden silinmez.
export const RECENT_LIMIT = 50;

export const newTemplate = (text, category = 'general') => ({
  id: nanoid(8),
  text,
  category,
  usedAt: 0,
});

export const newTask = (phone = '', templateId = null) => ({
  id: nanoid(8),
  name: '',
  phone,
  templateId,
  text: '',
});

// Şablon silinmişse görevdeki son metin kullanılır.
export const taskText = (task, templates) =>
  templates.find(x => x.id === task.templateId)?.text ?? task.text;

export const HISTORY_LIMIT = 100;

export const initialState = {
  hydrated: false,
  country: 'TR',
  people: [], // {phone, name, favorite, count, lastAt}
  templates: [],
  tasks: [], // {id, name, phone, templateId, text}
  history: [], // {id, phone, text, at}
  keepHistory: false,
  themeMode: 'system',
  app: 'whatsapp',
  // Son seçilen şablonun metni yeniden açılışta mesaj alanına gelir.
  templateId: null,
};

const byRecent = (a, b) => b.lastAt - a.lastAt;

const slice = createSlice({
  name: 'wago',
  initialState,
  reducers: {
    hydrate: (state, {payload}) => ({...state, ...payload, hydrated: true}),
    setCountry(state, {payload}) {
      state.country = payload;
    },
    setThemeMode(state, {payload}) {
      state.themeMode = payload;
    },
    setApp(state, {payload}) {
      state.app = payload;
    },
    messageSent: {
      prepare: (phone, templateId = null, now = Date.now(), text = '') => ({
        payload: {phone, templateId, now, text, id: nanoid(8)},
      }),
      reducer(state, {payload: {phone, templateId, now, text, id}}) {
        if (state.keepHistory) {
          state.history.unshift({id, phone, text, at: now});
          state.history.splice(HISTORY_LIMIT);
        }
        const person = state.people.find(p => p.phone === phone);
        if (person) {
          person.count += 1;
          person.lastAt = now;
        } else {
          state.people.push({
            phone,
            name: '',
            favorite: false,
            count: 1,
            lastAt: now,
          });
        }
        state.people.sort(byRecent);
        let others = 0;
        state.people = state.people.filter(
          p => p.favorite || ++others <= RECENT_LIMIT,
        );
        const template = state.templates.find(x => x.id === templateId);
        if (template) {
          template.usedAt = now;
        }
      },
    },
    updatePerson(state, {payload: {phone, ...changes}}) {
      const person = state.people.find(p => p.phone === phone);
      if (person) {
        Object.assign(person, changes);
      }
    },
    removePerson(state, {payload}) {
      state.people = state.people.filter(p => p.phone !== payload);
    },
    restorePerson(state, {payload}) {
      if (!state.people.some(p => p.phone === payload.phone)) {
        state.people.push(payload);
        state.people.sort(byRecent);
      }
    },
    saveTemplate(state, {payload}) {
      const index = state.templates.findIndex(x => x.id === payload.id);
      if (index >= 0) {
        state.templates[index] = payload;
      } else {
        state.templates.unshift(payload);
      }
    },
    duplicateTemplate: {
      prepare: id => ({payload: {id, copyId: nanoid(8)}}),
      reducer(state, {payload: {id, copyId}}) {
        const index = state.templates.findIndex(x => x.id === id);
        if (index >= 0) {
          state.templates.splice(index + 1, 0, {
            ...state.templates[index],
            id: copyId,
            usedAt: 0,
          });
        }
      },
    },
    removeTemplate(state, {payload}) {
      for (const task of state.tasks) {
        if (task.templateId === payload) {
          task.text = taskText(task, state.templates);
        }
      }
      state.templates = state.templates.filter(x => x.id !== payload);
      if (state.templateId === payload) {
        state.templateId = null;
      }
    },
    restoreTemplate(state, {payload: {template, index}}) {
      if (!state.templates.some(x => x.id === template.id)) {
        state.templates.splice(index, 0, template);
      }
    },
    saveTask(state, {payload}) {
      const index = state.tasks.findIndex(x => x.id === payload.id);
      if (index >= 0) {
        state.tasks[index] = payload;
      } else {
        state.tasks.unshift(payload);
      }
    },
    removeTask(state, {payload}) {
      state.tasks = state.tasks.filter(x => x.id !== payload);
    },
    restoreTask(state, {payload: {task, index}}) {
      if (!state.tasks.some(x => x.id === task.id)) {
        state.tasks.splice(index, 0, task);
      }
    },
    setKeepHistory(state, {payload}) {
      state.keepHistory = payload;
    },
    setHistory(state, {payload}) {
      state.history = payload;
    },
    selectTemplate(state, {payload}) {
      state.templateId = payload;
    },
  },
});

export const actions = slice.actions;
export default slice;

export const defaultTemplates = () =>
  t.defaults.map(([category, text], index) => ({
    id: `default-${index}`,
    text,
    category,
    usedAt: 0,
  }));

// Kişiler bölümleri: favori, en az 3 kez yazılan ilk 5 ve kalanlar.
export const groupPeople = people => {
  const favorites = people.filter(p => p.favorite);
  const rest = people.filter(p => !p.favorite);
  const frequent = rest
    .filter(p => p.count >= 3)
    .sort((a, b) => b.count - a.count || b.lastAt - a.lastAt)
    .slice(0, 5);
  const recent = rest.filter(p => !frequent.includes(p));
  return {favorites, frequent, recent};
};

export const quickPeople = people => {
  const {favorites, frequent, recent} = groupPeople(people);
  return [...favorites, ...frequent, ...recent].slice(0, 10);
};

// Son kullanılan şablonlar önde, kalanlar kullanıcının sırasıyla.
export const quickTemplates = templates => [
  ...templates.filter(x => x.usedAt).sort((a, b) => b.usedAt - a.usedAt),
  ...templates.filter(x => !x.usedAt),
];
