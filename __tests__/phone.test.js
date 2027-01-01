import {
  analyzeNumber,
  chatUrl,
  countryFromCode,
  extractNumber,
  flag,
  formatTyping,
  fieldNumber,
} from '../src/phone';
import {resolveApp} from '../src/native/chat';

test.each([
  ['5321234567', 'TR', 'ok', '+905321234567'],
  ['0532 123 45 67', 'TR', 'ok', '+905321234567'],
  ['905321234567', 'TR', 'ok', '+905321234567'],
  ['+49 1512 3456789', 'TR', 'ok', '+4915123456789'],
  ['0049 1512 3456789', 'TR', 'ok', '+4915123456789'],
  ['06 1234 5678', 'IT', 'ok', '+390612345678'],
  ['', 'TR', 'empty', undefined],
  ['+', 'TR', 'empty', undefined],
  ['12', 'TR', 'short', undefined],
  ['53212345678901', 'TR', 'long', undefined],
])('%s (%s): %s', (text, iso, status, phone) => {
  const result = analyzeNumber(text, iso);
  expect(result.status).toBe(status);
  expect(result.phone).toBe(phone);
});

test('metnin içindeki numarayı bulur', () => {
  expect(extractNumber('Ali: 0532 123 45 67, akşam ara')).toBe(
    '0532 123 45 67',
  );
  expect(extractNumber('tel +49 (151) 234-56789.')).toBe('+49 (151) 234-56789');
  expect(extractNumber('numara yok 123')).toBe('');
});

test('yazarken biçimlendirir, silerken dokunmaz', () => {
  expect(formatTyping('05321', '0532', 'TR')).toBe('0532 1');
  expect(formatTyping('0532 12', '0532 123', 'TR')).toBe('0532 12');
  expect(formatTyping('0532 123 45 67', '', 'TR')).toBe('0532 123 45 67');
  expect(formatTyping('53a2', '53', 'TR')).toBe('532');
});

test('bağlantı özel karakterleri kodlar', () => {
  expect(chatUrl('+905321234567', ' ')).toBe('https://wa.me/905321234567');
  const url = new URL(chatUrl('+905321234567', 'Ali & Veli #2\nışık?'));
  expect(url.searchParams.get('text')).toBe('Ali & Veli #2\nışık?');
});

test('ülke kodu ve bayrak', () => {
  expect(countryFromCode('90')).toBe('TR');
  expect(countryFromCode('44')).toBe('GB');
  expect(countryFromCode('1')).toBe('US');
  expect(countryFromCode('999')).toBe(null);
  expect(flag('TR')).toBe('🇹🇷');
});

test('kurulu uygulamaya göre hedef', () => {
  const both = {whatsapp: true, business: true};
  expect(resolveApp('business', both)).toBe('business');
  expect(resolveApp('business', {whatsapp: true})).toBe('whatsapp');
  expect(resolveApp('whatsapp', {business: true})).toBe('business');
  expect(resolveApp('whatsapp', {})).toBe('');
});

test('kayıtlı numara alana ülke kodu tekrarlanmadan yazılır', () => {
  expect(fieldNumber('+905321234567', 'TR')).toBe('532 123 45 67');
  expect(fieldNumber('+905321234567', 'DE')).toBe('+90 532 123 45 67');
  for (const [phone, iso] of [
    ['+390612345678', 'IT'],
    ['+12133734253', 'CA'],
    ['+78005553535', 'RU'],
    ['+4915123456789', 'DE'],
  ]) {
    expect(analyzeNumber(fieldNumber(phone, iso), iso).phone).toBe(phone);
  }
});
