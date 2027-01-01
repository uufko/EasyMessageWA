import React, {useMemo, useState} from 'react';
import {Pressable, SectionList, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {displayPhone, fieldNumber} from '../phone';
import {actions, groupPeople} from '../store/slice';
import {
  ActionRow,
  Button,
  Disc,
  Empty,
  Field,
  Header,
  Icon,
  IconButton,
  Sheet,
  Txt,
} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {Banner} from '../ads';
import {formatWhen, t} from '../i18n';
import HistorySheet from './HistorySheet';
import {page} from './page';

const PersonSheet = ({person, onClose, onDelete}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const [name, setName] = useState(person.name);
  const save = () => {
    dispatch(actions.updatePerson({phone: person.phone, name: name.trim()}));
    onClose();
  };
  return (
    <Sheet
      title={displayPhone(person.phone)}
      onClose={onClose}
      footer={
        <>
          <Button quiet label={t.delete} onPress={onDelete} />
          <Button label={t.save} onPress={save} style={page.fill} />
        </>
      }>
      <Field
        value={name}
        onChangeText={setName}
        placeholder={t.name}
        accessibilityLabel={t.name}
        maxLength={60}
        onSubmitEditing={save}
      />
      <ActionRow
        icon="star"
        filled={person.favorite}
        color={person.favorite ? theme.accent : undefined}
        label={person.favorite ? t.unfavorite : t.favorite}
        onPress={() =>
          dispatch(
            actions.updatePerson({
              phone: person.phone,
              favorite: !person.favorite,
            }),
          )
        }
      />
    </Sheet>
  );
};

const when = at => (at > 0 ? formatWhen(at).replace(`${t.today} `, '') : '');

// Menü üç yoldan açılır: daireye dokunma, uzun basma, erişilebilirlik eylemi.
const menuProps = (name, open) => ({
  onLongPress: open,
  accessibilityActions: [{name: 'edit', label: t.editPerson}],
  onAccessibilityAction: event =>
    event.nativeEvent.actionName === 'edit' && open(),
});

const Avatar = ({person, name, onMenu, ...props}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`${name}: ${t.editPerson}`}
    onPress={onMenu}>
    <Disc person={person} {...props} />
  </Pressable>
);

const TopPerson = ({person, country, onPick, onMenu}) => {
  const theme = useTheme();
  const number = fieldNumber(person.phone, country);
  const name = person.name || displayPhone(person.phone);
  const detail = [
    person.lastAt > 0 && formatWhen(person.lastAt),
    t.times(person.count),
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${displayPhone(person.phone)}, ${detail}`}
      onPress={() => onPick(person.phone)}
      {...menuProps(name, onMenu)}
      style={[styles.card, {backgroundColor: theme.bubble}]}>
      <View style={styles.cardRow}>
        <Avatar selected person={person} name={name} onMenu={onMenu} />
        <View style={page.fill}>
          <Txt kind="heading">{person.name || number}</Txt>
          {person.name !== '' && (
            <Txt kind="small" color={theme.onBubble}>
              {number}
            </Txt>
          )}
        </View>
        <Icon name="star" size={22} color={theme.accent} filled />
      </View>
      <View style={styles.cardRow}>
        <Txt kind="small" color={theme.onBubble} style={page.fill}>
          {detail}
        </Txt>
        <Button small label={t.compose} onPress={() => onPick(person.phone)} />
      </View>
    </Pressable>
  );
};

const People = ({onPick, onPickMessage, notify}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {people, country} = useSelector(state => state.wago);
  const [history, setHistory] = useState(false);
  const [editingPhone, setEditing] = useState(null);
  const editing = people.find(x => x.phone === editingPhone);
  const top = people.find(person => person.favorite);
  const sections = useMemo(() => {
    const groups = groupPeople(people);
    // En üstteki favori kartta durur.
    groups.favorites = groups.favorites.slice(1);
    return ['favorites', 'frequent', 'recent']
      .map(key => ({key, title: t[key], data: groups[key]}))
      .filter(section => section.data.length > 0);
  }, [people]);

  const remove = person => {
    setEditing(null);
    dispatch(actions.removePerson(person.phone));
    notify(t.deletedPerson, t.undo, () =>
      dispatch(actions.restorePerson(person)),
    );
  };

  return (
    <View style={page.fill}>
      <Header title={t.people}>
        <IconButton
          name="history"
          label={t.history}
          color={theme.muted}
          onPress={() => setHistory(true)}
        />
      </Header>
      <SectionList
        sections={sections}
        keyExtractor={person => person.phone}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          top ? (
            <TopPerson
              person={top}
              country={country}
              onPick={onPick}
              onMenu={() => setEditing(top.phone)}
            />
          ) : null
        }
        ListEmptyComponent={
          top ? null : (
            <Empty
              icon="people"
              title={t.noPeople}
              text={t.noPeopleText}
              action={t.writeFirst}
              onAction={() => onPick('')}
            />
          )
        }
        ListFooterComponent={
          people.length > 3 ? (
            <View style={styles.ad}>
              <Banner />
            </View>
          ) : null
        }
        renderSectionHeader={({section}) => (
          <Txt
            kind="label"
            color={theme.muted}
            accessibilityRole="header"
            style={styles.sectionTitle}>
            {section.title}
          </Txt>
        )}
        renderItem={({item}) => {
          const number = displayPhone(item.phone);
          const detail = [
            item.name && number,
            item.lastAt > 0 && formatWhen(item.lastAt),
            item.count > 1 && t.times(item.count),
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.name || number}, ${detail}`}
              android_ripple={{color: theme.disc}}
              onPress={() => onPick(item.phone)}
              {...menuProps(item.name || number, () => setEditing(item.phone))}
              style={styles.person}>
              <Avatar
                size={48}
                person={item}
                name={item.name || number}
                onMenu={() => setEditing(item.phone)}
              />
              <View style={page.fill}>
                <Txt kind="strong">
                  {item.name || fieldNumber(item.phone, country)}
                </Txt>
                {item.name !== '' && (
                  <Txt kind="small" color={theme.muted}>
                    {fieldNumber(item.phone, country)}
                  </Txt>
                )}
              </View>
              <Txt kind="small" color={theme.muted} style={styles.time}>
                {when(item.lastAt)}
              </Txt>
            </Pressable>
          );
        }}
      />
      {history && (
        <HistorySheet
          notify={notify}
          onClose={() => setHistory(false)}
          onPick={onPickMessage}
        />
      )}
      {editing && (
        <PersonSheet
          person={editing}
          onClose={() => setEditing(null)}
          onDelete={() => remove(editing)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  list: {...StyleSheet.flatten(page.content), paddingHorizontal: 0},
  card: {
    marginTop: 24,
    marginHorizontal: 16,
    borderRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
    gap: 18,
  },
  cardRow: {flexDirection: 'row', alignItems: 'center', gap: 14},
  sectionTitle: {paddingTop: 32, paddingBottom: 8, paddingHorizontal: 24},
  person: {
    minHeight: 76,
    paddingHorizontal: 24,
    paddingVertical: 8,
    gap: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  time: {fontSize: 14},
  ad: {paddingTop: 32},
});

export default People;
