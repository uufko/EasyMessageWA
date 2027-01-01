import React, {useMemo, useRef, useState} from 'react';
import {FlatList, Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {analyzeNumber} from '../phone';
import {actions, CATEGORIES, newTask, newTemplate} from '../store/slice';
import {
  ActionRow,
  Button,
  Chip,
  Empty,
  Field,
  Header,
  IconButton,
  Segmented,
  Sheet,
  Txt,
} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {t} from '../i18n';
import {fold} from './CountrySheet';
import Tasks from './Tasks';
import {page} from './page';

const TemplateSheet = ({template, isNew, onClose, onDelete, onDuplicate}) => {
  const dispatch = useDispatch();
  const [text, setText] = useState(template.text);
  const [category, setCategory] = useState(template.category);
  const cursor = useRef(template.text.length);
  const insert = name => {
    const at = Math.min(cursor.current, text.length);
    const field = `{${name}}`;
    setText(text.slice(0, at) + field + text.slice(at));
    cursor.current = at + field.length;
  };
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
          {!isNew && <Button quiet label={t.delete} onPress={onDelete} />}
          <Button
            label={t.save}
            dimmed={!text.trim()}
            onPress={() => text.trim() && save()}
            style={page.fill}
          />
        </>
      }>
      <Field
        autoFocus={isNew}
        multiline
        value={text}
        onChangeText={setText}
        onSelectionChange={event => {
          cursor.current = event.nativeEvent.selection.end;
        }}
        placeholder={t.templateText}
        accessibilityLabel={t.templateText}
        maxLength={2000}
        textAlignVertical="top"
        style={styles.input}
      />
      <Txt kind="label">{t.addField}</Txt>
      <View style={page.wrap}>
        {t.fields.map(name => (
          <Chip key={name} label={`{${name}}`} onPress={() => insert(name)} />
        ))}
      </View>
      <Txt kind="label">{t.category}</Txt>
      <View style={page.wrap}>
        {CATEGORIES.map(key => (
          <Chip
            key={key}
            label={t.categories[key]}
            selected={key === category}
            onPress={() => setCategory(key)}
          />
        ))}
      </View>
      {!isNew && (
        <ActionRow icon="copy" label={t.duplicate} onPress={onDuplicate} />
      )}
    </Sheet>
  );
};

const Templates = ({number, onUse, onUseTask, notify}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const templates = useSelector(state => state.wago.templates);
  const [view, setView] = useState('texts');
  const [task, setTask] = useState(null);
  const {country, templateId} = useSelector(state => state.wago);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);
  const [editing, setEditing] = useState(null);
  const isNew = editing && !templates.some(x => x.id === editing.id);

  const used = CATEGORIES.filter(key =>
    templates.some(x => x.category === key),
  );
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
      <Header title={t.templates}>
        <IconButton
          name="plus"
          label={view === 'tasks' ? t.newTask : t.newTemplate}
          color={theme.muted}
          onPress={() =>
            view === 'tasks'
              ? // Ana ekranda yazılan numara ve seçili mesaj hazır gelir.
                setTask(
                  newTask(analyzeNumber(number, country).phone, templateId),
                )
              : setEditing(newTemplate('', filter ?? 'general'))
          }
        />
      </Header>
      <View style={styles.view}>
        <Segmented
          value={view}
          onChange={setView}
          options={[
            ['texts', t.texts],
            ['tasks', t.tasks],
          ]}
        />
      </View>
      {view === 'tasks' ? (
        <Tasks
          editing={task}
          setEditing={setTask}
          onUse={onUseTask}
          notify={notify}
        />
      ) : (
        <FlatList
          data={shown}
          keyExtractor={template => template.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={page.content}
          ListHeaderComponent={
            <View style={styles.header}>
              {templates.length > 10 && (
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
              icon="templates"
              title={query ? t.noResult : t.noTemplate}
              text={query ? undefined : t.noTemplateText}
            />
          }
          renderItem={({item}) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.text}
              accessibilityHint={t.use}
              android_ripple={{color: theme.disc}}
              onPress={() => onUse(item)}
              onLongPress={() => setEditing(item)}
              accessibilityActions={[{name: 'edit', label: t.editTemplate}]}
              onAccessibilityAction={event =>
                event.nativeEvent.actionName === 'edit' && setEditing(item)
              }
              style={styles.text}>
              <Txt style={page.fill}>{item.text}</Txt>
              <IconButton
                name="more"
                style={page.end}
                label={`${t.editTemplate}: ${item.text}`}
                color={theme.muted}
                onPress={() => setEditing(item)}
              />
            </Pressable>
          )}
        />
      )}
      {editing && (
        <TemplateSheet
          template={editing}
          isNew={isNew}
          onClose={() => setEditing(null)}
          onDelete={() => remove(editing)}
          onDuplicate={() => {
            dispatch(actions.duplicateTemplate(editing.id));
            setEditing(null);
            notify(t.duplicated);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  view: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 4,
  },
  header: {gap: 12, paddingTop: 4, paddingBottom: 8},
  bleed: {marginHorizontal: -24},
  chips: {gap: 8, paddingHorizontal: 24, paddingVertical: 4},
  input: {minHeight: 120, maxHeight: 220, lineHeight: 24},
  text: {
    minHeight: 76,
    marginHorizontal: -24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    gap: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default Templates;
