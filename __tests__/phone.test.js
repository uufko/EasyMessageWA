import {chatUrl, cleanCode, cleanPhone, fullNumber} from '../src/phone';

test.each([
  ['+90', '5321234567', '+905321234567'],
  ['+90', '0532 123 45 67', '+905321234567'],
  ['+90', '+49 1512 3456789', '+4915123456789'],
  ['+90', '0049 1512 3456789', '+4915123456789'],
  ['+49', '15123456789', '+4915123456789'],
  ['+39', '0612345678', '+390612345678'],
  ['+90', '', null],
  ['+90', '12', null],
  ['+', '5321234567', null],
  ['+90', '+90', null],
  ['+90', '53212345678901', null],
])('%s ve %s için sonuç %s', (code, phone, expected) => {
  expect(fullNumber(code, cleanPhone(phone))).toBe(expected);
});

test('ülke kodu', () => {
  expect(cleanCode('90')).toBe('+90');
  expect(cleanCode('+4a4')).toBe('+44');
  expect(cleanCode('')).toBe('+');
});

test('bağlantı özel karakterleri kodlar', () => {
  expect(chatUrl('+905321234567', ' ')).toBe('https://wa.me/905321234567');
  expect(chatUrl('+905321234567', 'Selam & ışık?\n2')).toBe(
    'https://wa.me/905321234567?text=Selam%20%26%20%C4%B1%C5%9F%C4%B1k%3F%0A2',
  );
});
