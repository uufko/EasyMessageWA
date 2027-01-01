import React, {useMemo, useState} from 'react';
import {Pressable, SectionList, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {displayPhone, flag, phoneCountry} from '../phone';
import {actions, groupPeople} from '../store/slice';
import {Button, Empty, Field, IconButton, Sheet, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {Banner} from '../ads';
import {formatWhen, t} from '../i18n';
import {page} from './page';

const PersonSheet = ({person, onClose, onDelete}) => {
  const dispatch = useDispatch();
  const [name, setName] = useState(person.name);
  const save = () => {
    dispatch(actions.updatePerson({phone: person.phone, name: name.trim()}));
    onClose();
  };
  return (
    <Sheet
      title={t.editPerson}
      onClose={onClose}
      footer={
        <>
          <Button quiet icon="trash" label={t.delete} onPress={onDelete} />
          <Button label={t.save} onPress={save} style={page.fill} />
        </>
      }>
      <Txt kind="label">{displayPhone(person.phone)}</Txt>
      <Field
        autoFocus
        value={name}
        onChangeText={setName}
        placeholder={t.name}
        accessibilityLabel={t.name}
        maxLength={60}
        onSubmitEditing={save}
      />
    </Sheet>
  );
};

const People = ({onPick, notify}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const people = useSelector(state => state.wago.people);
  const [editing, setEditing] = useState(null);
  const sections = useMemo(() => {
    const groups = groupPeople(people);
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
      <SectionList
        sections={sections}
        keyExtractor={person => person.phone}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={[page.content, styles.list]}
        ListEmptyComponent={
          <Empty
            icon="peopleOutline"
            title={t.noPeople}
            text={t.noPeopleText}
            action={t.writeFirst}
            onAction={() => onPick('')}
          />
        }
        ListFooterComponent={people.length > 3 ? <Banner /> : null}
        renderSectionHeader={({section}) => (
          <Txt
            kind="label"
            accessibilityRole="header"
            style={styles.sectionTitle}>
            {section.title}
          </Txt>
        )}
        renderItem={({item}) => {
          const number = displayPhone(item.phone);
          const iso = phoneCountry(item.phone);
          const detail = [
            item.name && number,
            item.lastAt > 0 && formatWhen(item.lastAt),
            item.count > 1 && t.times(item.count),
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <View style={[styles.row, {backgroundColor: theme.card}]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name || number}, ${detail}`}
                android_ripple={{color: theme.line}}
                onPress={() => onPick(item.phone)}
                style={styles.person}>
                <View style={[styles.avatar, {backgroundColor: theme.tint}]}>
                  <Txt kind="heading" color={theme.onTint}>
                    {item.name
                      ? [...item.name][0].toLocaleUpperCase('tr')
                      : iso
                      ? flag(iso)
                      : '#'}
                  </Txt>
                </View>
                <View style={page.fill}>
                  <Txt kind="strong" numberOfLines={1}>
                    {item.name || number}
                  </Txt>
                  {detail !== '' && (
                    <Txt kind="small" numberOfLines={2}>
                      {detail}
                    </Txt>
                  )}
                </View>
              </Pressable>
              <IconButton
                name={item.favorite ? 'star' : 'starOutline'}
                label={`${item.name || number}: ${
                  item.favorite ? t.unfavorite : t.favorite
                }`}
                selected={item.favorite}
                color={item.favorite ? theme.accent : theme.muted}
                onPress={() =>
                  dispatch(
                    actions.updatePerson({
                      phone: item.phone,
                      favorite: !item.favorite,
                    }),
                  )
                }
              />
              <IconButton
                name="edit"
                label={`${item.name || number}: ${t.editPerson}`}
                color={theme.muted}
                onPress={() => setEditing(item)}
              />
            </View>
          );
        }}
      />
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
  list: {gap: 8},
  sectionTitle: {marginTop: 12},
  row: {
    borderRadius: 18,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 4,
  },
  person: {
    flex: 1,
    minHeight: 72,
    padding: 12,
    gap: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default People;
