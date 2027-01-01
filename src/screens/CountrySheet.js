import React, {useMemo, useState} from 'react';
import {FlatList, Pressable, StyleSheet, View} from 'react-native';
import {COUNTRIES} from '../data/countries';
import {callingCode, countryName, flag} from '../phone';
import {Field, Icon, Sheet, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {language, t} from '../i18n';

// "turkiye" yazan da "Türkiye"yi bulur.
export const fold = text =>
  text
    .replace(/[İIı]/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const searchCountries = (query, rows) => {
  const text = fold(query.trim());
  const digits = query.replace(/\D/g, '');
  if (!text) {
    return rows;
  }
  return rows.filter(
    row =>
      fold(row[2]).includes(text) ||
      fold(row[3]).includes(text) ||
      (digits && row[1].startsWith(digits)),
  );
};

const CountrySheet = ({selected, onSelect, onClose}) => {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const sorted = useMemo(() => {
    const index = language === 'tr' ? 2 : 3;
    const rows = [...COUNTRIES].sort((a, b) =>
      a[index].localeCompare(b[index], language),
    );
    // Seçili ülke aramadan önce en üstte durur.
    return [
      ...rows.filter(row => row[0] === selected),
      ...rows.filter(row => row[0] !== selected),
    ];
  }, [selected]);
  const rows = useMemo(() => searchCountries(query, sorted), [query, sorted]);

  return (
    <Sheet title={t.country} onClose={onClose} scroll={false}>
      <View style={styles.search}>
        <Field
          value={query}
          onChangeText={setQuery}
          placeholder={t.searchCountry}
          accessibilityLabel={t.searchCountry}
          autoCorrect={false}
        />
      </View>
      <FlatList
        data={rows}
        keyExtractor={row => row[0]}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={14}
        ListEmptyComponent={
          <Txt style={styles.none} color={theme.muted}>
            {t.noResult}
          </Txt>
        }
        renderItem={({item: [iso]}) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{selected: iso === selected}}
            android_ripple={{color: theme.line}}
            onPress={() => onSelect(iso)}
            style={styles.row}>
            <Txt style={styles.flag}>{flag(iso)}</Txt>
            <Txt style={styles.name}>{countryName(iso, language)}</Txt>
            <Txt color={theme.muted}>+{callingCode(iso)}</Txt>
            {iso === selected && (
              <Icon name="checkPlain" size={20} color={theme.accent} />
            )}
          </Pressable>
        )}
      />
    </Sheet>
  );
};

const styles = StyleSheet.create({
  search: {paddingHorizontal: 20, paddingVertical: 8},
  row: {
    minHeight: 54,
    paddingHorizontal: 20,
    gap: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  flag: {fontSize: 22, lineHeight: 30},
  name: {flex: 1},
  none: {textAlign: 'center', margin: 24},
});

export default CountrySheet;
