import {configureStore} from '@reduxjs/toolkit';
import numberSlice, {hydrate} from './numberSlice';
import {loadState, saveState} from './storage';

const SAVED = [
  'phoneList',
  'localNumber',
  'darkTheme',
  'messages',
  'selectedMessage',
];

export const createStore = () =>
  configureStore({reducer: {number: numberSlice.reducer}});

// Kayıtlar okunmadan hiçbir şey yazılmaz; okuma hatası geçmişi silemez.
export const connectStorage = async (store, onError) => {
  store.dispatch(hydrate(await loadState()));
  let last = store.getState().number;
  let queue = Promise.resolve();
  return store.subscribe(() => {
    const current = store.getState().number;
    const changed = SAVED.some(key => current[key] !== last[key]);
    last = current;
    if (changed) {
      queue = queue.then(() => saveState(current)).catch(onError);
    }
  });
};
