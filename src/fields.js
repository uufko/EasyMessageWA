import {t} from './i18n';

// Mesajdaki {isim}, {tarih}, {tutar} gibi alanlar.
const FIELD = /\{\s*([^{}\n]{1,24}?)\s*\}/g;
const keyOf = name => name.toLocaleLowerCase('tr');

export const fieldNames = text => [
  ...new Set([...text.matchAll(FIELD)].map(match => keyOf(match[1]))),
];

const NAMES = ['isim', 'ad', 'name'];
const DATES = ['tarih', 'bugün', 'date', 'today'];

export const autoValues = (names, personName, now = new Date()) => {
  const date = `${now.getDate()} ${
    t.months[now.getMonth()]
  } ${now.getFullYear()}`;
  return Object.fromEntries(
    names.map(name => [
      name,
      NAMES.includes(name) ? personName : DATES.includes(name) ? date : '',
    ]),
  );
};

// Balonda gösterilecek parçalar: düz metin ya da {field, value}.
export const splitFields = (text, values) => {
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(FIELD)) {
    parts.push({text: text.slice(end, match.index)});
    const field = keyOf(match[1]);
    parts.push({field, value: values[field]?.trim() ?? ''});
    end = match.index + match[0].length;
  }
  return [...parts, {text: text.slice(end)}].filter(x => x.field || x.text);
};

export const fillFields = (text, values) =>
  text.replace(FIELD, (all, name) => values[keyOf(name)]?.trim() || all);
