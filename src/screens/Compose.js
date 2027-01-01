import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
  formatTyping,
} from '../phone';
import {autoValues, fieldNames, fillFields, splitFields} from '../fields';
import {openChat, readClipboard, resolveApp} from '../native/chat';
import {actions, newTemplate, quickPeople, taskText} from '../store/slice';
import {Button, Disc, Icon, IconButton, Link, Txt} from '../ui/kit';
import {BOLD, MEDIUM, REGULAR, SEMIBOLD, useTheme} from '../ui/theme';
import {Banner, BANNER_SPACE} from '../ads';
import {language, t} from '../i18n';
import CountrySheet from './CountrySheet';
import {page} from './page';

const AD_GAP = 20;
const AD_SPACE = BANNER_SPACE + 2 * AD_GAP;
const BODY_GAP = 24;

const Shortcut = ({label, person, icon, selected, onPress}) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{selected: !!selected}}
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.shortcut}>
      <Disc person={person} icon={icon} selected={selected} />
      <Txt style={[styles.shortcutText, selected && styles.selectedText]}>
        {person && !person.name ? person.short : label}
      </Txt>
    </Pressable>
  );
};

// Satırlar ve kelimeler ayrı parçalardır; böylece alanlar metnin içinde kendi
// çizgisi ve dokunma alanıyla durur, satırlar yine kelimeden bölünür.
const toLines = parts => {
  const lines = [[]];
  parts.forEach(part => {
    if (part.field) {
      lines.at(-1).push(part);
      return;
    }
    part.text.split('\n').forEach((text, i) => {
      if (i > 0) {
        lines.push([]);
      }
      const words = text.match(/\s*\S+\s*|\s+/g) ?? [];
      lines.at(-1).push(...words.map(word => ({text: word})));
    });
  });
  return lines;
};

// Mesajın son hâli; her alana tek tek dokunulur.
const Message = ({message, values, tried, onField, onEdit}) => {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${t.message}: ${fillFields(message, values)}`}
      accessibilityActions={[
        {name: 'edit', label: t.editMessage},
        ...fieldNames(message).map(name => ({name, label: name})),
      ]}
      onAccessibilityAction={({nativeEvent: {actionName}}) =>
        actionName === 'edit' ? onEdit() : onField(actionName)
      }>
      {toLines(splitFields(message, values)).map((line, row) => (
        <View key={row} style={styles.line}>
          {line.map((part, i) => {
            const color =
              tried && !part.value && part.field ? theme.error : theme.accent;
            return part.field ? (
              <Pressable
                key={i}
                hitSlop={{top: 5, bottom: 5}}
                onPress={() => onField(part.field)}
                style={[styles.token, {borderColor: color}]}>
                <Text style={[styles.message, styles.tokenText, {color}]}>
                  {part.value || part.field}
                </Text>
              </Pressable>
            ) : (
              <Text key={i} style={[styles.message, {color: theme.ink}]}>
                {part.text}
              </Text>
            );
          })}
        </View>
      ))}
    </View>
  );
};

// Dokunulan alanın girişi; klavyenin hemen üstünde durur.
const FieldBar = ({name, value, missing, last, onChange, onNext, onClose}) => {
  const theme = useTheme();
  const input = useRef(null);
  return (
    <View style={[page.column, styles.fieldBar]}>
      <Txt
        kind="label"
        color={missing ? theme.error : theme.muted}
        importantForAccessibility="no">
        {name}
      </Txt>
      <View style={styles.fieldRow}>
        <TextInput
          // Alan değişince klavye kapanmadan yeni alana geçilir.
          key={name}
          ref={input}
          autoFocus
          disableFullscreenUI
          value={value}
          onChangeText={onChange}
          onSubmitEditing={onNext}
          submitBehavior="submit"
          returnKeyType={last ? 'done' : 'next'}
          accessibilityLabel={name}
          selectionColor={theme.accent}
          cursorColor={theme.accent}
          maxLength={100}
          style={[styles.fieldText, {color: theme.ink}]}
        />
        <Button small label={last ? t.done : t.next} onPress={onNext} />
        <IconButton
          name="close"
          label={t.close}
          color={theme.muted}
          weight={2}
          style={page.end}
          onPress={onClose}
        />
      </View>
    </View>
  );
};

const Compose = ({
  draft,
  setDraft,
  place,
  installed,
  notify,
  keyboard,
  onTemplates,
}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {country, people, templates, tasks, app, templateId} = useSelector(
    state => state.wago,
  );
  const [choosing, setChoosing] = useState(false);
  // Hata, kullanıcı yazarken değil göndermeyi deneyince ya da alandan çıkınca çıkar.
  const [checked, setChecked] = useState(false);
  const [height, setHeight] = useState(0);
  // Üst bölümün ve balonun ölçülen yükseklikleri
  const [parts, setParts] = useState({top: 0, body: 0});
  const [field, setField] = useState(null);
  const [editing, setEditing] = useState(false);
  const phoneInput = useRef(null);
  const scroll = useRef(null);
  const {number, message, values} = draft;
  const names = useMemo(() => fieldNames(message), [message]);
  // Reklam ya bütünüyle görünür ya da ekranın altında kalır; düğmelere değmez.
  const fits =
    height > 0 && height >= parts.top + parts.body + BODY_GAP + AD_SPACE;
  const measure =
    key =>
    ({nativeEvent: {layout}}) => {
      const size = Math.ceil(layout.height);
      setParts(now => (now[key] === size ? now : {...now, [key]: size}));
    };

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

  // Klavye açıkken balon görünür kalsın.
  const writing = !!field || editing;
  useEffect(() => {
    if (keyboard && writing) {
      const timer = setTimeout(
        () => scroll.current?.scrollToEnd({animated: true}),
        50,
      );
      return () => clearTimeout(timer);
    }
  }, [keyboard, writing, field]);
  // Geri tuşu klavyeyi kapatınca alan girişi de kapanır.
  useEffect(() => {
    if (!keyboard) {
      setField(null);
    }
  }, [keyboard]);

  const openField = name => {
    setEditing(false);
    setField(name);
  };
  const last = names.every(name => name === field || filled[name]?.trim());
  // Sıradaki boş alana geçer, kalmadıysa girişi kapatır.
  const nextField = () => {
    const at = names.indexOf(field);
    const next = [...names.slice(at + 1), ...names.slice(0, at)].find(
      name => !filled[name]?.trim(),
    );
    setField(next ?? null);
    if (!next) {
      Keyboard.dismiss();
    }
  };

  const activeTask = tasks.find(
    x => x.phone === result.phone && taskText(x, templates) === message,
  );
  const pickTask = task => {
    setChecked(false);
    setTried(false);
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
      openField(missing[0]);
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

  const showInput = names.length === 0 || editing;
  return (
    <View style={page.fill}>
      <ScrollView
        ref={scroll}
        onLayout={event =>
          setHeight(Math.round(event.nativeEvent.layout.height))
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}>
        <View style={[styles.form, fits ? page.fill : {minHeight: height}]}>
          <View onLayout={measure('top')}>
            <View style={styles.numberArea}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${t.country}: ${countryName(
                  country,
                  language,
                )} +${callingCode(country)}`}
                onPress={() => setChoosing(true)}
                style={styles.country}>
                <Txt color={theme.muted} style={styles.countryText}>
                  {countryName(country, language)} +{callingCode(country)}
                </Txt>
                <Icon name="down" size={16} color={theme.muted} weight={2.2} />
              </Pressable>
              <View style={page.row}>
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
                  cursorColor={theme.accent}
                  maxFontSizeMultiplier={1.05}
                  numberOfLines={1}
                  style={[
                    styles.phone,
                    (!number || number.length > 13) && styles.longPhone,
                    {color: isError ? theme.error : theme.ink},
                  ]}
                />
                <IconButton
                  name={number ? 'close' : 'paste'}
                  label={number ? t.clear : t.paste}
                  color={theme.muted}
                  size={22}
                  weight={2}
                  style={page.end}
                  onPress={number ? () => setNumber('') : paste}
                />
              </View>
              <View accessibilityLiveRegion="polite">
                {(shownProblem || foreign) !== '' && (
                  <Txt kind="small" color={isError ? theme.error : theme.muted}>
                    {shownProblem || foreign}
                  </Txt>
                )}
              </View>
            </View>

            {quick.length + tasks.length > 0 && (
              <ScrollView
                horizontal
                keyboardShouldPersistTaps="handled"
                showsHorizontalScrollIndicator={false}
                style={styles.strip}
                contentContainerStyle={styles.shortcuts}>
                {tasks.map(task => (
                  <Shortcut
                    key={task.id}
                    icon="templates"
                    label={task.name || displayPhone(task.phone)}
                    selected={task === activeTask}
                    onPress={() => pickTask(task)}
                  />
                ))}
                {quick.map(person => (
                  <Shortcut
                    key={person.phone}
                    person={{
                      ...person,
                      short: fieldNumber(person.phone, country),
                    }}
                    label={person.name || displayPhone(person.phone)}
                    selected={person.phone === result.phone && !activeTask}
                    onPress={() =>
                      setNumber(fieldNumber(person.phone, country))
                    }
                  />
                ))}
              </ScrollView>
            )}
          </View>

          <View style={styles.body}>
            <View onLayout={measure('body')}>
              <Pressable
                accessible={false}
                onPress={() => {
                  setField(null);
                  setEditing(true);
                }}
                style={[styles.bubble, {backgroundColor: theme.bubble}]}>
                {showInput ? (
                  <TextInput
                    autoFocus={editing}
                    multiline
                    scrollEnabled={false}
                    value={message}
                    onChangeText={text => setDraft({message: text})}
                    onFocus={() => setEditing(true)}
                    onBlur={() => setEditing(false)}
                    placeholder={t.messagePlaceholder}
                    placeholderTextColor={theme.muted}
                    selectionColor={theme.accent}
                    cursorColor={theme.accent}
                    accessibilityLabel={t.message}
                    maxLength={2000}
                    style={[
                      styles.message,
                      styles.messageInput,
                      {color: theme.ink},
                    ]}
                  />
                ) : (
                  <Message
                    message={message}
                    values={filled}
                    tried={tried}
                    onField={openField}
                    onEdit={() => setEditing(true)}
                  />
                )}
              </Pressable>
              <View accessibilityLiveRegion="polite">
                {tried && missing.length > 0 && (
                  <Txt kind="small" color={theme.error} style={styles.problem}>
                    {t.fillFields}
                  </Txt>
                )}
              </View>
              <View style={styles.links}>
                {message.trim() !== '' && (editing || !isTemplate) && (
                  <Link
                    label={t.clear}
                    accessibilityLabel={`${t.message}: ${t.clear}`}
                    color={theme.muted}
                    onPress={() => {
                      setDraft({message: ''});
                      dispatch(actions.selectTemplate(null));
                    }}
                  />
                )}
                {message.trim() !== '' && !isTemplate && (
                  <Link
                    label={t.saveAsTemplate}
                    color={theme.muted}
                    onPress={saveAsTemplate}
                  />
                )}
                <Link
                  label={t.otherTemplate}
                  onPress={onTemplates}
                  style={styles.otherTemplate}
                />
              </View>
            </View>
          </View>
        </View>
        {!keyboard && (
          <View style={styles.ad}>
            <Banner />
          </View>
        )}
      </ScrollView>
      {field && names.includes(field) ? (
        <FieldBar
          name={field}
          value={filled[field]}
          missing={tried && missing.includes(field)}
          last={last}
          onChange={text => setDraft({values: {...values, [field]: text}})}
          onNext={nextField}
          onClose={() => {
            setField(null);
            Keyboard.dismiss();
          }}
        />
      ) : (
        <View style={[page.column, styles.sendBar]}>
          {installed && target === '' && (
            <Txt kind="small" color={theme.muted} style={styles.note}>
              {t.noWhatsApp}
            </Txt>
          )}
          <Button label={sendLabel} dimmed={!sendable} onPress={send} />
        </View>
      )}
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
  form: {width: '100%', maxWidth: 640, alignSelf: 'center'},
  numberArea: {paddingHorizontal: 24, paddingTop: 20},
  country: {
    minHeight: 44,
    gap: 6,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  countryText: {fontFamily: MEDIUM, fontSize: 16, lineHeight: 22},
  phone: {
    flex: 1,
    minWidth: 0,
    height: 54,
    padding: 0,
    fontFamily: SEMIBOLD,
    fontSize: 40,
    letterSpacing: -1.4,
    includeFontPadding: false,
  },
  longPhone: {fontSize: 29, letterSpacing: -1},
  strip: {flexGrow: 0},
  shortcuts: {gap: 18, paddingHorizontal: 24, paddingTop: 24},
  shortcut: {width: 72, gap: 8, alignItems: 'center'},
  shortcutText: {
    fontFamily: MEDIUM,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  selectedText: {fontFamily: BOLD},
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: BODY_GAP,
  },
  bubble: {
    borderRadius: 26,
    borderBottomRightRadius: 6,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 24,
  },
  message: {
    fontFamily: REGULAR,
    fontSize: 23,
    lineHeight: 35,
    letterSpacing: -0.23,
  },
  messageInput: {padding: 0, minHeight: 35},
  line: {
    minHeight: 35,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
  },
  token: {flexShrink: 1, borderBottomWidth: 2},
  tokenText: {fontFamily: SEMIBOLD, lineHeight: 33},
  problem: {paddingTop: 10},
  links: {
    marginTop: 10,
    columnGap: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  otherTemplate: {marginLeft: 'auto'},
  ad: {paddingVertical: AD_GAP},
  fieldBar: {paddingHorizontal: 24, paddingTop: 8, paddingBottom: 12},
  fieldRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  fieldText: {
    flex: 1,
    minHeight: 52,
    padding: 0,
    fontFamily: SEMIBOLD,
    fontSize: 23,
  },
  sendBar: {paddingHorizontal: 24, paddingBottom: 14, gap: 8},
  note: {textAlign: 'center'},
});

export default Compose;
