import React, {useMemo, useState} from 'react';
import {FlatList, Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {actions, CATEGORIES, newTemplate} from '../store/slice';
import {Button, Chip, Empty, Field, IconButton, Sheet, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {t} from '../i18n';
import {fold} from './CountrySheet';
import {page} from './page';

const TemplateSheet = ({template, isNew, onClose, onDelete}) => {
  const dispatch = useDispatch();
  const [text, setText] = useState(template.text);
  const [category, setCategory] = useState(template.category);
  const save = () => {
    dispatch(actions.saveTemplate({...template, text: text.trim(), category}));
    onClose();
  };
  return (
    <Sheet
      title={isNew ? t.newTemplate : t.editTemplate}
      onClose={onClose}
      footer={
        <>
          {!isNew && (
            <Button quiet icon="trash" label={t.delete} onPress={onDelete} />
          )}
          <Button
            label={t.save}
            dimmed={!text.trim()}
            onPress={() => text.trim() && save()}
            style={page.fill}
          />
        </>
      }>
      <Field
        autoFocus
        multiline
        value={text}
        onChangeText={setText}
        placeholder={t.templateText}
        accessibilityLabel={t.templateText}
        maxLength={2000}
        textAlignVertical="top"
        style={styles.input}
      />
      <Txt kind="label">{t.category}</Txt>
      <View style={styles.wrap}>
        {CATEGORIES.map(key => (
          <Chip
            key={key}
            label={t.categories[key]}
            selected={key === category}
            onPress={() => setCategory(key)}
          />
        ))}
      </View>
    </Sheet>
  );
};

const Templates = ({onUse, notify}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const templates = useSelector(state => state.wago.templates);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);
  const [editing, setEditing] = useState(null);
  const isNew = editing && !templates.some(x => x.id === editing.id);

  const used = CATEGORIES.filter(key => templates.some(x => x.category === key));
  const filter = used.includes(category) ? category : null;
  const shown = useMemo(() => {
    const text = fold(query.trim());
    return templates.filter(
      x => (!filter || x.category === filter) && fold(x.text).includes(text),
    );
  }, [templates, query, filter]);

  const remove = template => {
    const index = templates.findIndex(x => x.id === template.id);
    setEditing(null);
    dispatch(actions.removeTemplate(template.id));
    notify(t.deletedTemplate, t.undo, () =>
      dispatch(actions.restoreTemplate({template, index})),
    );
  };

  return (
    <View style={page.fill}>
      <FlatList
        data={shown}
        keyExtractor={template => template.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[page.content, styles.list]}
        ListHeaderComponent={
          <View style={styles.header}>
            {templates.length > 5 && (
              <Field
                value={query}
                onChangeText={setQuery}
                placeholder={t.searchTemplate}
                accessibilityLabel={t.searchTemplate}
              />
            )}
            {used.length > 1 && (
              <ScrollView
                horizontal
                keyboardShouldPersistTaps="handled"
                showsHorizontalScrollIndicator={false}
                style={styles.bleed}
                contentContainerStyle={styles.chips}>
                {[null, ...used].map(key => (
                  <Chip
                    key={key ?? 'all'}
                    label={key ? t.categories[key] : t.all}
                    selected={key === filter}
                    onPress={() => setCategory(key)}
                  />
                ))}
              </ScrollView>
            )}
          </View>
        }
        ListEmptyComponent={
          <Empty
            icon="templatesOutline"
            title={query ? t.noResult : t.noTemplate}
            text={query ? undefined : t.noTemplateText}
          />
        }
        renderItem={({item}) => (
          <View style={[styles.row, {backgroundColor: theme.card}]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.text}
              accessibilityHint={t.use}
              android_ripple={{color: theme.line}}
              onPress={() => onUse(item)}
              style={styles.text}>
              <Txt numberOfLines={4}>{item.text}</Txt>
              <Txt kind="small">{t.categories[item.category]}</Txt>
            </Pressable>
            <View>
              <IconButton
                name="edit"
                label={`${t.editTemplate}: ${item.text}`}
                color={theme.muted}
                onPress={() => setEditing(item)}
              />
              <IconButton
                name="copy"
                label={`${t.duplicate}: ${item.text}`}
                color={theme.muted}
                onPress={() => {
                  dispatch(actions.duplicateTemplate(item.id));
                  notify(t.duplicated);
                }}
              />
            </View>
          </View>
        )}
      />
      <View style={styles.bar}>
        <Button
          icon="plus"
          label={t.newTemplate}
          onPress={() => setEditing(newTemplate('', filter ?? 'general'))}
        />
      </View>
      {editing && (
        <TemplateSheet
          template={editing}
          isNew={isNew}
          onClose={() => setEditing(null)}
          onDelete={() => remove(editing)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  list: {gap: 8},
  header: {gap: 12, marginBottom: 6},
  bleed: {marginHorizontal: -16},
  chips: {gap: 8, paddingHorizontal: 16},
  wrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  input: {minHeight: 120, maxHeight: 220, lineHeight: 24},
  row: {
    borderRadius: 18,
    overflow: 'hidden',
    flexDirection: 'row',
    paddingRight: 4,
  },
  text: {
    flex: 1,
    minHeight: 96,
    padding: 16,
    gap: 6,
    justifyContent: 'center',
  },
  bar: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
});

export default Templates;
