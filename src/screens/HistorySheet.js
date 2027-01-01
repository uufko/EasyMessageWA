import React from 'react';
import {FlatList, Pressable, StyleSheet, Switch, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {displayPhone} from '../phone';
import {actions} from '../store/slice';
import {Button, Sheet, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {formatWhen, t} from '../i18n';
import {page} from './page';

// Mesaj metinleri ancak kullanıcı açarsa saklanır.
const HistorySheet = ({onPick, onClose, notify}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {history, keepHistory, people} = useSelector(state => state.wago);
  const nameOf = phone =>
    people.find(p => p.phone === phone)?.name || displayPhone(phone);

  const keep = value => dispatch(actions.setKeepHistory(value));
  const clear = () => {
    dispatch(actions.setHistory([]));
    onClose();
    notify(t.historyCleared, t.undo, () =>
      dispatch(actions.setHistory(history)),
    );
  };

  return (
    <Sheet
      title={t.history}
      onClose={onClose}
      scroll={false}
      footer={
        history.length > 0 && (
          <Button
            quiet
            label={t.clearHistory}
            onPress={clear}
            style={page.fill}
          />
        )
      }>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{checked: keepHistory}}
        accessibilityLabel={t.keepHistory}
        onPress={() => keep(!keepHistory)}
        style={styles.keep}>
        <View style={page.fill}>
          <Txt>{t.keepHistory}</Txt>
          <Txt kind="small">{t.keepHistoryText}</Txt>
        </View>
        <Switch
          importantForAccessibility="no-hide-descendants"
          value={keepHistory}
          onValueChange={keep}
          thumbColor={keepHistory ? theme.onAccent : theme.raised}
          trackColor={{true: theme.accent, false: theme.muted}}
        />
      </Pressable>
      <FlatList
        data={history}
        style={page.fill}
        keyExtractor={entry => entry.id}
        contentContainerStyle={page.content}
        renderItem={({item}) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${nameOf(item.phone)}, ${item.text}`}
            accessibilityHint={t.use}
            android_ripple={{color: theme.line}}
            onPress={() => onPick(item)}
            style={[styles.entry, {borderColor: theme.line}]}>
            <View style={styles.head}>
              <Txt kind="strong" numberOfLines={1} style={page.fill}>
                {nameOf(item.phone)}
              </Txt>
              <Txt kind="small">{formatWhen(item.at)}</Txt>
            </View>
            {item.text !== '' && (
              <Txt kind="small" numberOfLines={2}>
                {item.text}
              </Txt>
            )}
          </Pressable>
        )}
      />
    </Sheet>
  );
};

const styles = StyleSheet.create({
  keep: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  entry: {
    minHeight: 64,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  head: {flexDirection: 'row', alignItems: 'center', gap: 12},
});

export default HistorySheet;
