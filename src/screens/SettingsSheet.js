import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {actions} from '../store/slice';
import {Button, Chip, Sheet, Txt} from '../ui/kit';
import {showAdChoices, useAds} from '../ads';
import {t} from '../i18n';

const SettingsSheet = ({onClose, notify}) => {
  const dispatch = useDispatch();
  const {themeMode, app} = useSelector(state => state.wago);
  const {choices} = useAds();
  return (
    <Sheet title={t.settings} onClose={onClose}>
      <Txt kind="label">{t.theme}</Txt>
      <View style={styles.row}>
        {['system', 'light', 'dark'].map(mode => (
          <Chip
            key={mode}
            label={t.themes[mode]}
            selected={mode === themeMode}
            onPress={() => dispatch(actions.setThemeMode(mode))}
          />
        ))}
      </View>
      <Txt kind="label">{t.app}</Txt>
      <View style={styles.row}>
        {[
          ['whatsapp', 'WhatsApp'],
          ['business', 'WhatsApp Business'],
        ].map(([key, label]) => (
          <Chip
            key={key}
            label={label}
            selected={key === app}
            onPress={() => dispatch(actions.setApp(key))}
          />
        ))}
      </View>
      <Txt kind="label">{t.privacyTitle}</Txt>
      <Txt>{t.privacy}</Txt>
      {choices && (
        <Button
          quiet
          label={t.adChoices}
          onPress={() => showAdChoices().catch(() => notify(t.retry))}
        />
      )}
      <Txt kind="small" style={styles.tip}>
        {t.tip}
      </Txt>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  row: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  tip: {marginVertical: 8},
});

export default SettingsSheet;
