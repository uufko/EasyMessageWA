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
import {Appear, Header, Icon, IconButton, Snackbar, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {t} from '../i18n';
import Compose from './Compose';
import People from './People';
import Templates from './Templates';
import SettingsSheet from './SettingsSheet';
import {page} from './page';

const TABS = [
  ['compose', 'message', 'messageOutline'],
  ['people', 'people', 'peopleOutline'],
  ['templates', 'templates', 'templatesOutline'],
];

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
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}>
      <View style={page.fill}>
        <Appear key={tab} style={page.fill}>
          {tab === 'compose' && (
            <>
              <Header
                title="WAGo!"
                left={
                  <View style={styles.logo}>
                    <Icon name="send" size={20} color={theme.accent} />
                  </View>
                }>
                {openSettings}
              </Header>
              <Compose
                draft={draft}
                setDraft={setDraft}
                installed={installed}
                keyboard={keyboard}
                notify={notify}
              />
            </>
          )}
          {tab === 'people' && (
            <People
              onPickMessage={entry => open(entry.phone, entry.text, null)}
              action={openSettings}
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
              action={openSettings}
              notify={notify}
              onUse={template => {
                setDraft({message: template.text});
                dispatch(actions.selectTemplate(template.id));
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
          style={[
            styles.tabs,
            {
              borderColor: theme.line,
              paddingBottom: insets.bottom,
            },
          ]}>
          {TABS.map(([key, icon, outline]) => {
            const selected = key === tab;
            const color = selected ? theme.accent : theme.muted;
            return (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityState={{selected}}
                accessibilityLabel={t[key]}
                onPress={() => setTab(key)}
                style={[styles.tab, compact && styles.compactTab]}>
                <Icon
                  name={selected ? icon : outline}
                  size={22}
                  color={color}
                />
                <Txt
                  color={color}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                  style={styles.tabText}>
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
  logo: {paddingLeft: 20, paddingRight: 8},
  snackArea: {...StyleSheet.absoluteFillObject, alignItems: 'center'},
  tabs: {
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  tabText: {fontSize: 12, lineHeight: 16, fontWeight: '500'},
  compactTab: {flexDirection: 'row', minHeight: 48, gap: 8},
  tab: {
    flex: 1,
    maxWidth: 200,
    minHeight: 56,
    gap: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Main;
