import React, {useEffect, useState} from 'react';
import {
  Keyboard,
  Linking,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import {BannerAds} from '../ads/bannerAds/bannerAds';
import Header from '../components/Header';
import HistoryList from '../components/HistoryList';
import MessageBar from '../components/MessageBar';
import MessageEditor from '../components/MessageEditor';
import PhoneInput from '../components/PhoneInput';
import {chatUrl, fullNumber} from '../phone';
import {activeMessage, addToHistory} from '../redux/numberSlice';
import {t} from '../strings';
import {useContentWidth, useTheme} from '../theme';

const MainPage = () => {
  const theme = useTheme();
  const width = useContentWidth();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const {height} = useWindowDimensions();
  const {localNumber, phoneNumber} = useSelector(state => state.number);
  const message = useSelector(state => activeMessage(state.number));
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => setError(''), [localNumber, phoneNumber]);

  const open = async number => {
    try {
      await Linking.openURL(chatUrl(number, message));
      setError('');
      return true;
    } catch {
      setError(t.cannotOpen);
      return false;
    }
  };

  const send = async () => {
    const number = fullNumber(localNumber, phoneNumber);
    if (!number) {
      setError(t.invalidNumber);
      return;
    }
    Keyboard.dismiss();
    if (await open(number)) {
      dispatch(addToHistory(number));
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.back,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}>
      <StatusBar barStyle={theme.barStyle} />
      <View style={[styles.content, {width}]}>
        <Header />
        <PhoneInput onSend={send} />
        {error !== '' && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.error, {color: theme.error}]}>
            {error}
          </Text>
        )}
        <MessageBar onEdit={() => setEditing(true)} />
        <HistoryList onOpen={open} />
      </View>
      {/* Alçak pencerede reklam geçmiş listesine yer bırakmaz. */}
      {height >= 480 && <BannerAds />}
      {editing && <MessageEditor onClose={() => setEditing(false)} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, alignItems: 'center'},
  content: {flex: 1, rowGap: 5},
  error: {fontSize: 14, paddingHorizontal: 16},
});

export default MainPage;
