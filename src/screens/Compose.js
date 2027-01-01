import React, {useMemo, useRef, useState} from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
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
  flag,
  formatTyping,
  phoneCountry,
} from '../phone';
import {openChat, readClipboard, resolveApp} from '../native/chat';
import {actions, newTemplate, quickPeople, quickTemplates} from '../store/slice';
import {Appear, Button, Chip, Field, Icon, IconButton, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {Banner, BANNER_SPACE} from '../ads';
import {language, t} from '../i18n';
import CountrySheet from './CountrySheet';
import {page} from './page';

const AD_GAP = 20;

const Compose = ({draft, setDraft, installed, notify, keyboard}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {country, people, templates, app, templateId} = useSelector(
    state => state.wago,
  );
  const [choosing, setChoosing] = useState(false);
  // Hata, kullanıcı yazarken değil göndermeyi deneyince ya da alandan çıkınca çıkar.
  const [checked, setChecked] = useState(false);
  const [space, setSpace] = useState({view: 0, form: 0});
  const phoneInput = useRef(null);
  const measure = key => event => {
    const height = Math.round(event.nativeEvent.layout.height);
    setSpace(old => (old[key] === height ? old : {...old, [key]: height}));
  };
  // Reklam ya bütünüyle görünür ya da ekranın altında kalır; yarım görünüp
  // gönder düğmesine değmez.
  const fits = space.view - space.form >= BANNER_SPACE + 3 * AD_GAP;
  const {number, message} = draft;

  const result = useMemo(
    () => analyzeNumber(number, country),
    [number, country],
  );
  const sendable = !!result.phone;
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

  const pickTemplate = template => {
    const before = {message, templateId};
    if (template.id === templateId && template.text === message) {
      setDraft({message: ''});
      dispatch(actions.selectTemplate(null));
      return;
    }
    const own = message.trim() && !templates.some(x => x.text === message);
    setDraft({message: template.text});
    dispatch(actions.selectTemplate(template.id));
    if (own) {
      notify(t.replaced, t.undo, () => {
        setDraft({message: before.message});
        dispatch(actions.selectTemplate(before.templateId));
      });
    }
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
    if (!sendable) {
      phoneInput.current?.focus();
      return;
    }
    Keyboard.dismiss();
    try {
      await openChat(chatUrl(result.phone, message), target);
    } catch {
      notify(t.cannotOpen);
      return;
    }
    const used = templates.find(
      x => x.id === templateId && x.text === message,
    );
    dispatch(actions.messageSent(result.phone, used?.id));
    setDraft({number: ''});
    setChecked(false);
  };

  const problem =
    checked && !['ok', 'unusual', 'empty'].includes(result.status);
  const needsNumber = checked && result.status === 'empty';
  const statusColor = {ok: theme.good, unusual: theme.warn}[result.status];
  const color =
    problem || needsNumber ? theme.accent : statusColor ?? theme.muted;
  const statusText =
    result.status === 'ok'
      ? [result.country && countryName(result.country, language), result.display]
          .filter(Boolean)
          .join(' · ')
      : result.status === 'unusual' || problem
      ? t.status[result.status]
      : t.status.empty;

  return (
    <View style={page.fill}>
      <ScrollView
        onLayout={measure('view')}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}>
        <View style={!fits && {minHeight: space.view}}>
          <View onLayout={measure('form')} style={page.content}>

        <View style={[styles.card, {backgroundColor: theme.card}]}>
          <Txt kind="label">{t.to}</Txt>
          <View
            style={[
              styles.phoneRow,
              {
                backgroundColor: theme.field,
                borderColor:
                  problem || needsNumber
                    ? theme.accent
                    : result.status === 'ok'
                    ? theme.good
                    : theme.line,
              },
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
              <Txt kind="strong" maxFontSizeMultiplier={1.1}>
                +{callingCode(country)}
              </Txt>
              <Icon name="down" size={18} color={theme.muted} />
            </Pressable>
            <View style={[styles.divider, {backgroundColor: theme.line}]} />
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
              placeholder="532 123 45 67"
              placeholderTextColor={theme.muted}
              selectionColor={theme.accent}
              maxFontSizeMultiplier={1.1}
              style={[styles.phone, {color: theme.ink}]}
            />
            <IconButton
              name={number ? 'close' : 'paste'}
              label={number ? t.clear : t.paste}
              color={theme.muted}
              onPress={number ? () => setNumber('') : paste}
            />
          </View>
          <View style={styles.status} accessibilityLiveRegion="polite">
            {(result.status === 'ok' ||
              result.status === 'unusual' ||
              problem) && (
              <Appear key={`${result.status}${problem}`} from={4}>
                <Icon
                  name={result.status === 'ok' ? 'check' : 'alert'}
                  size={18}
                  color={color}
                />
              </Appear>
            )}
            <Txt kind="small" color={color} style={page.fill}>
              {statusText}
            </Txt>
          </View>

          {quick.length > 0 && (
            <ScrollView
              horizontal
              keyboardShouldPersistTaps="handled"
              showsHorizontalScrollIndicator={false}
              style={styles.bleed}
              contentContainerStyle={styles.chips}>
              {quick.map(person => (
                <Chip
                  key={person.phone}
                  icon={person.favorite ? 'star' : undefined}
                  label={
                    person.name ||
                    `${flag(phoneCountry(person.phone) ?? country)} ${displayPhone(
                      person.phone,
                    )}`
                  }
                  selected={person.phone === result.phone}
                  onPress={() => setNumber(fieldNumber(person.phone, country))}
                  style={styles.personChip}
                />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={[styles.card, {backgroundColor: theme.card}]}>
          <View style={styles.messageHead}>
            <Txt kind="label" style={page.fill}>
              {t.message}
            </Txt>
            {message.trim() !== '' && (
              <>
                {!templates.some(x => x.text === message.trim()) && (
                  <IconButton
                    name="save"
                    label={t.saveAsTemplate}
                    color={theme.muted}
                    onPress={saveAsTemplate}
                  />
                )}
                <IconButton
                  name="close"
                  label={`${t.message}: ${t.clear}`}
                  color={theme.muted}
                  onPress={() => {
                    setDraft({message: ''});
                    dispatch(actions.selectTemplate(null));
                  }}
                />
              </>
            )}
          </View>
          <Field
            multiline
            value={message}
            onChangeText={text => setDraft({message: text})}
            placeholder={t.messagePlaceholder}
            accessibilityLabel={t.message}
            maxLength={2000}
            textAlignVertical="top"
            style={styles.message}
          />
          <ScrollView
            horizontal
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
            style={styles.bleed}
            contentContainerStyle={styles.chips}>
            {chips.map(template => (
              <Chip
                key={template.id}
                lines={2}
                label={template.text}
                selected={template.id === templateId && template.text === message}
                onPress={() => pickTemplate(template)}
                style={styles.templateChip}
              />
            ))}
          </ScrollView>
        </View>

        {installed && target === '' && (
          <View style={styles.note}>
            <Icon name="info" size={20} color={theme.muted} />
            <Txt kind="small" style={page.fill}>
              {t.noWhatsApp}
            </Txt>
          </View>
        )}
          </View>
        </View>
        {!keyboard && (
          <View style={styles.ad}>
            <Banner />
          </View>
        )}
      </ScrollView>
      <View style={[styles.sendBar, {borderColor: theme.line}]}>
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
  scroll: {flexGrow: 1, justifyContent: 'space-between'},
  ad: {paddingVertical: AD_GAP},
  card: {borderRadius: 24, padding: 16, gap: 10},
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
  },
  country: {
    minHeight: 60,
    paddingLeft: 12,
    paddingRight: 8,
    gap: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  flag: {fontSize: 22, lineHeight: 30},
  divider: {width: 1.5, height: 28},
  phone: {
    flex: 1,
    minWidth: 0,
    minHeight: 60,
    paddingLeft: 10,
    paddingRight: 0,
    fontSize: 19,
    fontWeight: '600',
  },
  status: {
    minHeight: 22,
    gap: 6,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bleed: {marginHorizontal: -16},
  chips: {gap: 8, paddingHorizontal: 16},
  personChip: {maxWidth: 300},
  templateChip: {width: 200, minHeight: 60},
  messageHead: {
    minHeight: 48,
    marginVertical: -8,
    marginRight: -8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  message: {minHeight: 104, maxHeight: 200, lineHeight: 24},
  note: {flexDirection: 'row', gap: 8, paddingHorizontal: 4},
  sendBar: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
});

export default Compose;
