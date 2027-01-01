import React, {useMemo, useState} from 'react';
import {Pressable, SectionList, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {displayPhone} from '../phone';
import {actions, groupPeople} from '../store/slice';
import {
  ActionRow,
  Button,
  Empty,
  Field,
  Header,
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
        icon={person.favorite ? 'star' : 'starOutline'}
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

const People = ({onPick, onPickMessage, notify, action}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const people = useSelector(state => state.wago.people);
  const [history, setHistory] = useState(false);
  const [editingPhone, setEditing] = useState(null);
  const editing = people.find(x => x.phone === editingPhone);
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
      <Header title={t.people}>
        <IconButton
          name="history"
          label={t.history}
          color={theme.muted}
          onPress={() => setHistory(true)}
        />
        {action}
      </Header>
      <SectionList
        sections={sections}
        keyExtractor={person => person.phone}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={page.content}
        ListEmptyComponent={
          <Empty
            icon="peopleOutline"
            title={t.noPeople}
            text={t.noPeopleText}
            action={t.writeFirst}
            onAction={() => onPick('')}
          />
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
            <View style={[page.row, {borderColor: theme.line}]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name || number}, ${detail}`}
                android_ripple={{color: theme.line}}
                onPress={() => onPick(item.phone)}
                style={styles.person}>
                <Txt kind="strong" numberOfLines={1}>
                  {item.name || number}
                </Txt>
                {detail !== '' && (
                  <Txt kind="small" numberOfLines={1}>
                    {detail}
                  </Txt>
                )}
              </Pressable>
              <IconButton
                name="more"
                style={page.end}
                label={`${item.name || number}: ${t.editPerson}`}
                color={theme.muted}
                onPress={() => setEditing(item.phone)}
              />
            </View>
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
  sectionTitle: {paddingTop: 20, paddingBottom: 4},
  person: {
    flex: 1,
    minHeight: 64,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  ad: {paddingTop: 32},
});

export default People;
