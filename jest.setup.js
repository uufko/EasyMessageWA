/* eslint-env jest */
import {NativeModules} from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('react-native-google-mobile-ads', () => ({
  __esModule: true,
  default: () => ({initialize: async () => []}),
  AdsConsent: {
    gatherConsent: async () => ({canRequestAds: true}),
    getConsentInfo: async () => ({canRequestAds: true}),
    showPrivacyOptionsForm: async () => ({}),
  },
  BannerAd: () => null,
  BannerAdSize: {LARGE_BANNER: 'LARGE_BANNER'},
  TestIds: {BANNER: 'test'},
}));

NativeModules.DirectChat = {
  installedApps: jest.fn(async () => ({whatsapp: true, business: false})),
  open: jest.fn(async () => true),
  readClipboard: jest.fn(async () => ''),
};
