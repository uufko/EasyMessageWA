import {
  AsYouType,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
} from 'libphonenumber-js/min';
import {COUNTRIES} from './data/countries';

// Aynı kodu paylaşan ülkelerde (ör. +1, +44) kodun ana ülkesi seçilir.
const MAIN = {1: 'US', 7: 'RU', 39: 'IT', 44: 'GB', 47: 'NO', 61: 'AU'};
Object.assign(MAIN, {212: 'MA', 262: 'RE', 358: 'FI', 590: 'GP', 599: 'CW'});

const byIso = new Map(COUNTRIES.map(row => [row[0], row]));

export const isCountry = iso => byIso.has(iso);
export const callingCode = iso => byIso.get(iso)?.[1] ?? '';
export const countryName = (iso, language) =>
  byIso.get(iso)?.[language === 'tr' ? 2 : 3] ?? iso;
export const countryFromCode = code =>
  MAIN[code] ?? COUNTRIES.find(row => row[1] === code)?.[0] ?? null;

export const flag = iso =>
  iso.replace(/./g, letter =>
    String.fromCodePoint(127397 + letter.charCodeAt(0)),
  );

const clean = text => text.trim().replace(/^00(?=[1-9])/, '+');

// Panodan ya da başka uygulamadan gelen metnin içindeki ilk numarayı bulur.
export const extractNumber = text =>
  text.match(/(?:\+|00)?\(?\d[\d\s().\-/]{5,}\d/)?.[0].trim() ?? '';

// Kullanıcı sona rakam eklerken biçimlendirir; ortadan düzeltirken imleci bozmaz.
export const formatTyping = (text, previous, iso) => {
  const next = text.replace(/[^\d+\s()-]/g, '').slice(0, 24);
  const appended = next.length > previous.length && next.startsWith(previous);
  return appended || !previous ? new AsYouType(iso).input(clean(next)) : next;
};

// status: empty | short | long | invalid | unusual | ok
export const analyzeNumber = (text, iso) => {
  const value = clean(text);
  if (!/\d/.test(value)) {
    return {status: 'empty'};
  }
  const parsed = parsePhoneNumberFromString(value, iso);
  if (!parsed?.isPossible()) {
    const length = validatePhoneNumberLength(value, iso);
    if (length === 'TOO_SHORT' || length === 'INVALID_LENGTH') {
      return {status: 'short'};
    }
    return {status: length === 'TOO_LONG' ? 'long' : 'invalid'};
  }
  return {
    status: parsed.isValid() ? 'ok' : 'unusual',
    phone: parsed.number,
    country: parsed.country ?? null,
    display: parsed.formatInternational(),
  };
};

export const displayPhone = phone =>
  parsePhoneNumberFromString(phone)?.formatInternational() ?? phone;

// Kayıtlı numarayı alana yazar. Seçili ülkenin kodu yanda zaten göründüğü için
// tekrarlanmaz; kısaltınca aynı numara çıkmıyorsa tam biçim kalır.
export const fieldNumber = (phone, iso) => {
  const full = displayPhone(phone);
  const prefix = `+${callingCode(iso)} `;
  const local = full.startsWith(prefix) ? full.slice(prefix.length) : full;
  return analyzeNumber(local, iso).phone === phone ? local : full;
};

export const phoneCountry = phone =>
  parsePhoneNumberFromString(phone)?.country ?? null;

export const chatUrl = (phone, message = '') => {
  const url = `https://wa.me/${phone.replace(/\D/g, '')}`;
  const text = message.trim();
  return text ? `${url}?text=${encodeURIComponent(text)}` : url;
};
