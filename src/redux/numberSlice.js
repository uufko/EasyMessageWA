import {createSlice} from '@reduxjs/toolkit';
import {cleanCode, cleanPhone} from '../phone';
import {t} from '../strings';

const HISTORY_LIMIT = 10;

const numberSlice = createSlice({
  name: 'number',
  initialState: {
    hydrated: false,
    localNumber: '+90',
    phoneNumber: '',
    phoneList: [],
    darkTheme: false,
    messages: t.messages,
    // null: hazır mesaj seçili değil, aksi halde messages dizinindeki yeri.
    selectedMessage: null,
  },
  reducers: {
    hydrate: (state, {payload}) => ({...state, ...payload, hydrated: true}),
    setLocalNumber(state, {payload}) {
      state.localNumber = cleanCode(payload);
    },
    setPhoneNumber(state, {payload}) {
      state.phoneNumber = cleanPhone(payload);
    },
    addToHistory: {
      prepare: (phone, date = new Date()) => ({
        payload: {
          _imageState: true,
          _phone: phone,
          _day: date.getDate(),
          _month: date.getMonth(),
          _dayName: date.getDay(),
          _hour: String(date.getHours()).padStart(2, '0'),
          _minute: String(date.getMinutes()).padStart(2, '0'),
        },
      }),
      reducer(state, {payload}) {
        const others = state.phoneList.filter(i => i._phone !== payload._phone);
        state.phoneList = [payload, ...others].slice(0, HISTORY_LIMIT);
        state.phoneNumber = '';
      },
    },
    removeFromHistory(state, {payload}) {
      state.phoneList = state.phoneList.filter(i => i._phone !== payload);
    },
    toggleRemove(state, {payload}) {
      const item = state.phoneList.find(i => i._phone === payload);
      if (item) {
        item._imageState = !item._imageState;
      }
    },
    toggleTheme(state) {
      state.darkTheme = !state.darkTheme;
    },
    selectMessage(state, {payload}) {
      state.selectedMessage = payload;
    },
    editMessage(state, {payload}) {
      if (state.selectedMessage !== null) {
        state.messages[state.selectedMessage] = payload;
      }
    },
  },
});

export const {
  hydrate,
  setLocalNumber,
  setPhoneNumber,
  addToHistory,
  removeFromHistory,
  toggleRemove,
  toggleTheme,
  selectMessage,
  editMessage,
} = numberSlice.actions;

export const activeMessage = ({messages, selectedMessage}) =>
  selectedMessage === null ? '' : messages[selectedMessage];

export default numberSlice;
