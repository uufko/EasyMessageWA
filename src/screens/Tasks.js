import React, {useState} from 'react';
import {FlatList, Pressable, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {analyzeNumber, displayPhone, fieldNumber, formatTyping} from '../phone';
import {actions, newTask, taskText} from '../store/slice';
import {
  Button,
  Disc,
  Empty,
  Field,
  Icon,
  IconButton,
  Sheet,
  Txt,
} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {t} from '../i18n';
import {page} from './page';

// Görev: bir numara ile bir mesaj kalıbının eşleşmesi.
export const TaskSheet = ({task, isNew, onClose, onDelete}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {country, templates} = useSelector(state => state.wago);
  const [name, setName] = useState(task.name);
  const [phone, setPhone] = useState(
    task.phone ? fieldNumber(task.phone, country) : '',
  );
  const [templateId, setTemplateId] = useState(task.templateId);
  const [tried, setTried] = useState(false);
  const result = analyzeNumber(phone, country);
  const template = templates.find(x => x.id === templateId);
  const text = template?.text ?? task.text;
  const problem = !result.phone
    ? t.status[result.status]
    : !text
    ? t.pickTemplate
    : '';

  const save = () => {
    setTried(true);
    if (!problem) {
      dispatch(
        actions.saveTask({
          ...task,
          name: name.trim(),
          phone: result.phone,
          templateId: template ? templateId : null,
          text,
        }),
      );
      onClose();
    }
  };

  return (
    <Sheet
      title={isNew ? t.newTask : t.editTask}
      onClose={onClose}
      footer={
        <>
          {!isNew && <Button quiet label={t.delete} onPress={onDelete} />}
          <Button
            label={t.save}
            dimmed={!!problem}
            onPress={save}
            style={page.fill}
          />
        </>
      }>
      <Field
        value={name}
        onChangeText={setName}
        placeholder={t.taskName}
        accessibilityLabel={t.taskName}
        maxLength={40}
      />
      <Field
        value={phone}
        onChangeText={value => setPhone(formatTyping(value, phone, country))}
        keyboardType="phone-pad"
        placeholder={t.phone}
        accessibilityLabel={t.taskPhone}
      />
      {tried && problem !== '' && (
        <Txt kind="small" color={theme.error} accessibilityLiveRegion="polite">
          {problem}
        </Txt>
      )}
      <Txt kind="label" style={styles.label}>
        {t.message}
      </Txt>
      <View>
        {!template && task.text !== '' && (
          <Txt style={styles.kept}>{task.text}</Txt>
        )}
        {templates.map(item => {
          const selected = item.id === templateId;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityState={{checked: selected}}
              accessibilityLabel={item.text}
              android_ripple={{color: theme.disc}}
              onPress={() => setTemplateId(item.id)}
              style={[page.row, styles.option]}>
              <Txt
                color={selected ? theme.accent : theme.ink}
                style={page.fill}>
                {item.text}
              </Txt>
              <View style={styles.mark}>
                {selected && (
                  <Icon name="check" size={20} color={theme.accent} />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
};

const Tasks = ({editing, setEditing, onUse, notify}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {tasks, templates} = useSelector(state => state.wago);
  const isNew = editing && !tasks.some(x => x.id === editing.id);

  const remove = task => {
    const index = tasks.findIndex(x => x.id === task.id);
    setEditing(null);
    dispatch(actions.removeTask(task.id));
    notify(t.deletedTask, t.undo, () =>
      dispatch(actions.restoreTask({task, index})),
    );
  };

  return (
    <>
      <FlatList
        data={tasks}
        keyExtractor={task => task.id}
        contentContainerStyle={page.content}
        ListEmptyComponent={
          <Empty
            icon="templates"
            title={t.noTask}
            text={t.noTaskText}
            action={t.newTask}
            onAction={() => setEditing(newTask())}
          />
        }
        renderItem={({item}) => {
          const title = item.name || displayPhone(item.phone);
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={title}
              accessibilityHint={t.use}
              android_ripple={{color: theme.disc}}
              onPress={() => onUse(item)}
              onLongPress={() => setEditing(item)}
              accessibilityActions={[{name: 'edit', label: t.editTask}]}
              onAccessibilityAction={event =>
                event.nativeEvent.actionName === 'edit' && setEditing(item)
              }
              style={styles.task}>
              <Disc icon="templates" size={48} />
              <View style={page.fill}>
                <Txt kind="strong">{title}</Txt>
                <Txt kind="small" color={theme.muted} numberOfLines={2}>
                  {taskText(item, templates)}
                </Txt>
              </View>
              <IconButton
                name="more"
                label={`${title}: ${t.editTask}`}
                color={theme.muted}
                style={page.end}
                onPress={() => setEditing(item)}
              />
            </Pressable>
          );
        }}
      />
      {editing && (
        <TaskSheet
          task={editing}
          isNew={isNew}
          onClose={() => setEditing(null)}
          onDelete={() => remove(editing)}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  label: {marginTop: 8},
  kept: {paddingVertical: 12},
  option: {minHeight: 52, paddingVertical: 10, gap: 12},
  mark: {width: 20},
  task: {
    minHeight: 76,
    marginHorizontal: -24,
    paddingHorizontal: 24,
    paddingVertical: 8,
    gap: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default Tasks;
