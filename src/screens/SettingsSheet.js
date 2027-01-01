import React from 'react';
import {StyleSheet} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {actions} from '../store/slice';
import {Button, Segmented, Sheet, Txt} from '../ui/kit';
import {showAdChoices, useAds} from '../ads';
import {t} from '../i18n';

const SettingsSheet = ({onClose, notify}) => {
  const dispatch = useDispatch();
  const {themeMode, app} = useSelector(state => state.wago);
  const {choices} = useAds();
  return (
    <Sheet title={t.settings} onClose={onClose}>
      <Txt kind="label">{t.theme}</Txt>
      <Segmented
        value={themeMode}
        onChange={mode => dispatch(actions.setThemeMode(mode))}
        options={['system', 'light', 'dark'].map(x => [x, t.themes[x]])}
      />
      <Txt kind="label" style={styles.gap}>
        {t.app}
      </Txt>
      <Segmented
        value={app}
        onChange={key => dispatch(actions.setApp(key))}
        options={[
          ['whatsapp', 'WhatsApp'],
          ['business', 'WhatsApp Business'],
        ]}
      />
      {choices && (
        <Button
          quiet
          label={t.adChoices}
          onPress={() => showAdChoices().catch(() => notify(t.retry))}
        />
      )}
      <Txt kind="small" style={styles.gap}>
        {t.privacy}
      </Txt>
      <Txt kind="small" style={styles.last}>
        {t.tip}
      </Txt>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  gap: {marginTop: 12},
  last: {marginBottom: 12},
});

export default SettingsSheet;
