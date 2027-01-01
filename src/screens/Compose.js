import React, {useMemo, useRef, useState} from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {
  analyzeNumber,
  callingCode,
  chatUrl,
  countryName,
  displayPhone,
  extractNumber,
  fieldNumber,
  flag,
  formatTyping,
} from '../phone';
import {autoValues, fieldNames, fillFields} from '../fields';
import {openChat, readClipboard, resolveApp} from '../native/chat';
import {
  actions,
  newTemplate,
  quickPeople,
  quickTemplates,
  taskText,
} from '../store/slice';
import {Button, Chip, Icon, IconButton, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {Banner, BANNER_SPACE} from '../ads';
import {language, t} from '../i18n';
import CountrySheet from './CountrySheet';
import {page} from './page';

const AD_GAP = 20;
const AD_SPACE = BANNER_SPACE + 2 * AD_GAP;
const MIN_FORM = 380;
const FIELD_HEIGHT = 48;

const FieldRow = ({name, value, missing, inputRef, onChange}) => {
  const theme = useTheme();
  const input = useRef(null);
  return (
    <Pressable
      accessible={false}
      onPress={() => input.current?.focus()}
      style={[styles.field, {borderColor: theme.line}]}>
      <Txt
        color={missing ? theme.error : theme.muted}
        numberOfLines={1}
        importantForAccessibility="no"
        style={styles.fieldName}>
        {name}
      </Txt>
      <TextInput
        ref={node => {
          input.current = node;
          inputRef(node);
        }}
        value={value}
        onChangeText={onChange}
        accessibilityLabel={name}
        selectionColor={theme.accent}
        maxLength={100}
        style={[styles.fieldText, {color: theme.ink}]}
      />
    </Pressable>
  );
};

const Compose = ({draft, setDraft, installed, notify, keyboard}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {country, people, templates, tasks, app, templateId} = useSelector(
    state => state.wago,
  );
  const [choosing, setChoosing] = useState(false);
  // Hata, kullanıcı yazarken değil göndermeyi deneyince ya da alandan çıkınca çıkar.
  const [checked, setChecked] = useState(false);
  const [height, setHeight] = useState(0);
  const {fontScale} = useWindowDimensions();
  const phoneInput = useRef(null);
  const fieldInputs = useRef({});
  const {number, message, values} = draft;
  const names = useMemo(() => fieldNames(message), [message]);
  // Reklam ya bütünüyle görünür ya da ekranın altında kalır; düğmelere değmez.
  const fits =
    height >=
    (MIN_FORM + names.length * FIELD_HEIGHT) * Math.max(1, fontScale) +
      AD_SPACE;

  const result = useMemo(
    () => analyzeNumber(number, country),
    [number, country],
  );
  const personName = people.find(p => p.phone === result.phone)?.name ?? '';
  const filled = {...autoValues(names, personName), ...values};
  const missing = names.filter(name => !filled[name]?.trim());
  const [tried, setTried] = useState(false);
  const sendable = !!result.phone && missing.length === 0;
  const quick = useMemo(() => quickPeople(people), [people]);
  const chips = useMemo(() => quickTemplates(templates), [templates]);
  const target = installed ? resolveApp(app, installed) : app;
  const sendLabel =
    {whatsapp: t.send, business: t.sendBusiness}[target] ?? t.sendBrowser;

  const setNumber = text => {
    setChecked(false);
    setDraft({number: text});
  };

  const paste = async () => {
    const found = extractNumber(await readClipboard().catch(() => ''));
    if (found) {
      setNumber(formatTyping(found, '', country));
      setChecked(true);
    } else {
      notify(t.pasteEmpty);
    }
  };

  // Kullanıcının kendi yazdığı metin yerine geçerse geri alınabilir.
  const place = (changes, id) => {
    const before = {number, message, values};
    const own = message.trim() && !templates.some(x => x.text === message);
    setTried(false);
    setDraft({...changes, values: {}});
    dispatch(actions.selectTemplate(id));
    if (own) {
      notify(t.replaced, t.undo, () => {
        setDraft(before);
        dispatch(actions.selectTemplate(templateId));
      });
    }
  };

  const pickTemplate = template => {
    if (template.id === templateId && template.text === message) {
      setDraft({message: '', values: {}});
      dispatch(actions.selectTemplate(null));
      return;
    }
    place({message: template.text}, template.id);
  };

  const activeTask = tasks.find(
    x => x.phone === result.phone && taskText(x, templates) === message,
  );
  const pickTask = task => {
    setChecked(false);
    place(
      {
        number: fieldNumber(task.phone, country),
        message: taskText(task, templates),
      },
      task.templateId,
    );
  };

  const saveAsTemplate = () => {
    const template = newTemplate(message.trim());
    dispatch(actions.saveTemplate(template));
    dispatch(actions.selectTemplate(template.id));
    setDraft({message: template.text});
    notify(t.savedTemplate);
  };

  const send = async () => {
    setChecked(true);
    setTried(true);
    if (!result.phone) {
      phoneInput.current?.focus();
      return;
    }
    if (missing.length) {
      fieldInputs.current[missing[0]]?.focus();
      return;
    }
    const text = fillFields(message, filled);
    Keyboard.dismiss();
    try {
      await openChat(chatUrl(result.phone, text), target);
    } catch {
      notify(t.cannotOpen);
      return;
    }
    const used = templates.find(x => x.id === templateId && x.text === message);
    dispatch(
      actions.messageSent(result.phone, used?.id, Date.now(), text.trim()),
    );
    setDraft({number: '', values: {}});
    setChecked(false);
    setTried(false);
  };

  const isTemplate = templates.some(x => x.text === message.trim());
  const shownProblem =
    checked && result.status !== 'ok'
      ? t.status[result.status]
      : result.status === 'unusual'
      ? t.status.unusual
      : '';
  // Seçili ülkenin numarasında tekrar edecek bir bilgi yok; başka ülkeyse söyle.
  const foreign =
    result.status === 'ok' && result.country && result.country !== country
      ? `${countryName(result.country, language)} · ${result.display}`
      : '';
  const isError = !!shownProblem && result.status !== 'unusual';

  return (
    <View style={page.fill}>
      <ScrollView
        onLayout={event =>
          setHeight(Math.round(event.nativeEvent.layout.height))
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}>
        <View style={[styles.form, fits ? page.fill : {minHeight: height}]}>
          <View
            style={[
              styles.phoneRow,
              {borderColor: isError ? theme.error : theme.line},
            ]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t.country}: ${countryName(
                country,
                language,
              )} +${callingCode(country)}`}
              onPress={() => setChoosing(true)}
              style={styles.country}>
              <Txt style={styles.flag} maxFontSizeMultiplier={1.1}>
                {flag(country)}
              </Txt>
              <Txt style={styles.code} maxFontSizeMultiplier={1.1}>
                +{callingCode(country)}
              </Txt>
              <Icon name="down" size={16} color={theme.muted} />
            </Pressable>
            <TextInput
              ref={phoneInput}
              value={number}
              onChangeText={text =>
                setNumber(formatTyping(text, number, country))
              }
              onBlur={() => number && setChecked(true)}
              keyboardType="phone-pad"
              autoComplete="off"
              importantForAutofill="no"
              accessibilityLabel={t.phone}
              placeholder={t.phone}
              placeholderTextColor={theme.muted}
              selectionColor={theme.accent}
              maxFontSizeMultiplier={1.1}
              numberOfLines={1}
              style={[styles.phone, {color: theme.ink}]}
            />
            <IconButton
              name={number ? 'close' : 'paste'}
              label={number ? t.clear : t.paste}
              color={theme.muted}
              style={page.end}
              onPress={number ? () => setNumber('') : paste}
            />
          </View>
          <View accessibilityLiveRegion="polite">
            {(shownProblem || foreign) !== '' && (
              <Txt
                kind="small"
                color={isError ? theme.error : theme.muted}
                style={styles.status}>
                {shownProblem || foreign}
              </Txt>
            )}
          </View>

          {quick.length + tasks.length > 0 && (
            <ScrollView
              horizontal
              keyboardShouldPersistTaps="handled"
              showsHorizontalScrollIndicator={false}
              style={styles.strip}
              contentContainerStyle={styles.chips}>
              {tasks.map(task => (
                <Chip
                  key={task.id}
                  icon="templates"
                  label={task.name || displayPhone(task.phone)}
                  selected={task === activeTask}
                  onPress={() => pickTask(task)}
                  style={styles.personChip}
                />
              ))}
              {quick.map(person => (
                <Chip
                  key={person.phone}
                  label={person.name || displayPhone(person.phone)}
                  selected={person.phone === result.phone && !activeTask}
                  onPress={() => setNumber(fieldNumber(person.phone, country))}
                  style={styles.personChip}
                />
              ))}
            </ScrollView>
          )}

          <View
            style={[
              styles.messageRow,
              names.length > 0 && styles.shortMessage,
            ]}>
            <TextInput
              multiline
              value={message}
              onChangeText={text => setDraft({message: text})}
              placeholder={t.messagePlaceholder}
              placeholderTextColor={theme.muted}
              selectionColor={theme.accent}
              accessibilityLabel={t.message}
              maxLength={2000}
              textAlignVertical="top"
              style={[styles.message, {color: theme.ink}]}
            />
            {message.trim() !== '' && (
              <View>
                <IconButton
                  name="close"
                  label={`${t.message}: ${t.clear}`}
                  color={theme.muted}
                  onPress={() => {
                    setDraft({message: ''});
                    dispatch(actions.selectTemplate(null));
                  }}
                />
                {!isTemplate && (
                  <IconButton
                    name="save"
                    label={t.saveAsTemplate}
                    color={theme.muted}
                    onPress={saveAsTemplate}
                  />
                )}
              </View>
            )}
          </View>

          {names.map(name => (
            <FieldRow
              key={name}
              name={name}
              value={filled[name]}
              missing={tried && missing.includes(name)}
              inputRef={node => {
                fieldInputs.current[name] = node;
              }}
              onChange={text => setDraft({values: {...values, [name]: text}})}
            />
          ))}
          <View accessibilityLiveRegion="polite">
            {tried && missing.length > 0 && (
              <Txt kind="small" color={theme.error} style={styles.status}>
                {t.fillFields}
              </Txt>
            )}
          </View>

          {names.length > 0 && <View style={page.fill} />}
          {chips.length > 0 && (
            <ScrollView
              horizontal
              keyboardShouldPersistTaps="handled"
              showsHorizontalScrollIndicator={false}
              style={styles.strip}
              contentContainerStyle={styles.chips}>
              {chips.map(template => (
                <Chip
                  key={template.id}
                  label={template.text}
                  selected={
                    template.id === templateId && template.text === message
                  }
                  onPress={() => pickTemplate(template)}
                  style={styles.templateChip}
                />
              ))}
            </ScrollView>
          )}
        </View>
        {!keyboard && (
          <View style={styles.ad}>
            <Banner />
          </View>
        )}
      </ScrollView>
      <View style={styles.sendBar}>
        {installed && target === '' && (
          <Txt kind="small" style={styles.note}>
            {t.noWhatsApp}
          </Txt>
        )}
        <Button
          label={sendLabel}
          icon={target ? 'send' : 'open'}
          dimmed={!sendable}
          onPress={send}
        />
      </View>
      {choosing && (
        <CountrySheet
          selected={country}
          onClose={() => setChoosing(false)}
          onSelect={iso => {
            dispatch(actions.setCountry(iso));
            setChoosing(false);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  scroll: {flexGrow: 1},
  form: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  country: {
    minHeight: 64,
    paddingRight: 12,
    gap: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  flag: {fontSize: 20, lineHeight: 28},
  code: {fontSize: 20, lineHeight: 28},
  phone: {
    flex: 1,
    minWidth: 0,
    minHeight: 64,
    padding: 0,
    fontSize: 20,
    fontWeight: '500',
  },
  status: {paddingTop: 8},
  strip: {flexGrow: 0, marginHorizontal: -20, marginTop: 12},
  chips: {gap: 8, paddingHorizontal: 20, paddingVertical: 4},
  personChip: {maxWidth: 220},
  templateChip: {maxWidth: 280},
  messageRow: {
    flex: 1,
    minHeight: 140,
    marginTop: 12,
    marginRight: -12,
    flexDirection: 'row',
  },
  shortMessage: {flex: 0, minHeight: 76, maxHeight: 180},
  message: {
    flex: 1,
    paddingHorizontal: 0,
    paddingVertical: 12,
    fontSize: 17,
    lineHeight: 25,
  },
  field: {
    minHeight: FIELD_HEIGHT,
    gap: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  fieldName: {minWidth: 56, maxWidth: 140},
  fieldText: {flex: 1, minHeight: FIELD_HEIGHT, padding: 0, fontSize: 16},
  ad: {paddingVertical: AD_GAP},
  sendBar: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 8,
  },
  note: {textAlign: 'center'},
});

export default Compose;
