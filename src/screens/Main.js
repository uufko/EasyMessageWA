import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  AppState,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {installedApps} from '../native/chat';
import {extractNumber, fieldNumber, formatTyping} from '../phone';
import {actions, taskText} from '../store/slice';
import {Appear, IconButton, Snackbar, Txt} from '../ui/kit';
import {BOLD, MEDIUM, useTheme} from '../ui/theme';
import {t} from '../i18n';
import Compose from './Compose';
import People from './People';
import Templates from './Templates';
import SettingsSheet from './SettingsSheet';
import {page} from './page';

const TABS = ['compose', 'people', 'templates'];

export const numberFromLink = url => {
  const [, text] = url?.match(/^wago:\/\/number\?text=(.*)$/) ?? [];
  try {
    return text ? extractNumber(decodeURIComponent(text)) : '';
  } catch {
    return '';
  }
};

const Main = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // Yatay telefonda alt çubuk incelir, forma yer kalır.
  const compact = useWindowDimensions().height < 480;
  const dispatch = useDispatch();
  const {country, templates, templateId} = useSelector(state => state.wago);
  const [tab, setTab] = useState('compose');
  const [settings, setSettings] = useState(false);
  const [installed, setInstalled] = useState(null);
  const [keyboard, setKeyboard] = useState(false);
  const [snack, setSnack] = useState(null);
  const [draft, replaceDraft] = useState(() => ({
    number: '',
    values: {},
    message: templates.find(x => x.id === templateId)?.text ?? '',
  }));
  const setDraft = useCallback(
    changes => replaceDraft(current => ({...current, ...changes})),
    [],
  );
  const snackId = useRef(0);
  const notify = useCallback((text, action, onAction) => {
    snackId.current += 1;
    setSnack({id: snackId.current, text, action, onAction});
  }, []);

  useEffect(() => {
    const check = () =>
      installedApps()
        .then(setInstalled)
        .catch(() => {});
    check();
    const subscriptions = [
      AppState.addEventListener('change', s => s === 'active' && check()),
      Keyboard.addListener('keyboardDidShow', () => setKeyboard(true)),
      Keyboard.addListener('keyboardDidHide', () => setKeyboard(false)),
    ];
    return () => subscriptions.forEach(s => s.remove());
  }, []);

  useEffect(() => {
    const accept = ({url}) => {
      const number = numberFromLink(url);
      if (number) {
        setDraft({number: formatTyping(number, '', country)});
        setTab('compose');
      } else if (url?.startsWith('wago:')) {
        notify(t.status.invalid);
      }
    };
    Linking.getInitialURL()
      .then(url => url && accept({url}))
      .catch(() => {});
    const subscription = Linking.addEventListener('url', accept);
    return () => subscription.remove();
    // Ülke değişince aynı bağlantı yeniden işlenmesin.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setDraft, notify]);

  useEffect(() => {
    if (tab === 'compose') {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setTab('compose');
        return true;
      },
    );
    return () => subscription.remove();
  }, [tab]);

  const open = (phone, message, id) => {
    setDraft({number: fieldNumber(phone, country), message, values: {}});
    dispatch(actions.selectTemplate(id));
    setTab('compose');
  };

  // Kullanıcının kendi yazdığı metin yerine geçerse geri alınabilir.
  const place = (changes, id) => {
    const before = draft;
    const own =
      draft.message.trim() && !templates.some(x => x.text === draft.message);
    setDraft({...changes, values: {}});
    dispatch(actions.selectTemplate(id));
    if (own) {
      notify(t.replaced, t.undo, () => {
        setDraft(before);
        dispatch(actions.selectTemplate(templateId));
      });
    }
  };

  const openSettings = (
    <IconButton
      name="settings"
      label={t.settings}
      color={theme.muted}
      onPress={() => setSettings(true)}
    />
  );

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[
        page.fill,
        {
          backgroundColor: theme.bg,
          paddingTop: Math.max(
            insets.top,
            compact ? 24 : tab === 'compose' ? 40 : 48,
          ),
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}>
      <View style={page.fill}>
        <Appear key={tab} style={page.fill}>
          {tab === 'compose' && (
            <>
              {/* Yatay telefonda klavye açıkken yer girişe kalır. */}
              {!(compact && keyboard) && (
                <View style={[page.column, styles.top]}>
                  <Txt
                    accessibilityRole="header"
                    style={[styles.brand, page.fill]}>
                    WAGo!
                  </Txt>
                  {openSettings}
                </View>
              )}
              <Compose
                draft={draft}
                setDraft={setDraft}
                installed={installed}
                keyboard={keyboard}
                notify={notify}
                place={place}
                onTemplates={() => setTab('templates')}
              />
            </>
          )}
          {tab === 'people' && (
            <People
              onPickMessage={entry => open(entry.phone, entry.text, null)}
              notify={notify}
              onPick={number => {
                setDraft({number: number && fieldNumber(number, country)});
                setTab('compose');
              }}
            />
          )}
          {tab === 'templates' && (
            <Templates
              number={draft.number}
              onUseTask={task =>
                open(task.phone, taskText(task, templates), task.templateId)
              }
              notify={notify}
              onUse={template => {
                place({message: template.text}, template.id);
                setTab('compose');
              }}
            />
          )}
        </Appear>
        <View pointerEvents="box-none" style={styles.snackArea}>
          <Snackbar snack={snack} onHide={() => setSnack(null)} />
        </View>
      </View>
      {!keyboard && (
        <View
          accessibilityRole="tablist"
          style={[styles.tabs, {paddingBottom: Math.max(insets.bottom, 20)}]}>
          {TABS.map(key => {
            const selected = key === tab;
            return (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityState={{selected}}
                accessibilityLabel={t[key]}
                onPress={() => setTab(key)}
                style={[styles.tab, compact && styles.compactTab]}>
                <Txt
                  color={selected ? theme.accent : theme.muted}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                  style={[styles.tabText, selected && styles.selectedTab]}>
                  {t[key]}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      )}
      {settings && (
        <SettingsSheet notify={notify} onClose={() => setSettings(false)} />
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  top: {paddingLeft: 24, paddingRight: 12, ...page.row},
  brand: {fontFamily: BOLD, fontSize: 20, lineHeight: 28, letterSpacing: -0.2},
  snackArea: {...StyleSheet.absoluteFillObject, alignItems: 'center'},
  tabs: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  tabText: {fontFamily: MEDIUM, fontSize: 15, lineHeight: 21},
  selectedTab: {fontFamily: BOLD},
  compactTab: {minHeight: 44},
  tab: {
    flex: 1,
    maxWidth: 200,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Main;
