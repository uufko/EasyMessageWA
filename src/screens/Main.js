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
import {actions} from '../store/slice';
import {Appear, Icon, IconButton, Snackbar, Txt} from '../ui/kit';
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
      <View style={styles.top}>
        <Txt kind="title" style={page.fill} numberOfLines={1} adjustsFontSizeToFit>
          {tab === 'compose' ? t.headline : t[tab]}
        </Txt>
        <IconButton
          name="settings"
          label={t.settings}
          onPress={() => setSettings(true)}
        />
      </View>
      <View style={page.fill}>
        <Appear key={tab} style={page.fill}>
          {tab === 'compose' && (
            <Compose
              draft={draft}
              setDraft={setDraft}
              installed={installed}
              keyboard={keyboard}
              notify={notify}
            />
          )}
          {tab === 'people' && (
            <People
              notify={notify}
              onPick={number => {
                setDraft({number: number && fieldNumber(number, country)});
                setTab('compose');
              }}
            />
          )}
          {tab === 'templates' && (
            <Templates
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
              backgroundColor: theme.card,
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
                <Icon name={selected ? icon : outline} color={color} />
                <Txt kind="label" color={color} numberOfLines={1}>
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
  top: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 4,
  },
  snackArea: {...StyleSheet.absoluteFillObject, alignItems: 'center'},
  tabs: {
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  compactTab: {flexDirection: 'row', minHeight: 48, gap: 8},
  tab: {
    flex: 1,
    maxWidth: 200,
    minHeight: 60,
    gap: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Main;
