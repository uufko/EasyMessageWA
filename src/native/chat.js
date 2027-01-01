import {NativeModules} from 'react-native';

const {DirectChat} = NativeModules;

export const installedApps = () => DirectChat.installedApps();
export const readClipboard = () => DirectChat.readClipboard();

// Seçilen uygulama yoksa kurulu olana, o da yoksa tarayıcıya düşer.
export const resolveApp = (preferred, installed) => {
  const other = preferred === 'business' ? 'whatsapp' : 'business';
  if (installed[preferred]) {
    return preferred;
  }
  return installed[other] ? other : '';
};

export const openChat = (url, app) => DirectChat.open(url, app);
