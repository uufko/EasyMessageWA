import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import {activeMessage, editMessage} from '../redux/numberSlice';
import {t} from '../strings';
import {FONT, useContentWidth, useTheme} from '../theme';

// Yazılan metin anında kaydedilir; kapatma ve geri tuşu aynı işi yapar.
const MessageEditor = ({onClose}) => {
  const theme = useTheme();
  const width = useContentWidth();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const text = useSelector(state => activeMessage(state.number));
  return (
    <Modal
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior="padding"
        style={[
          styles.container,
          {
            backgroundColor: theme.back,
            paddingTop: insets.top + 16,
          },
        ]}>
        <Text
          accessibilityRole="header"
          style={[styles.title, {color: theme.text}]}>
          {t.editMessage}
        </Text>
        <TextInput
          accessibilityLabel={t.editMessage}
          multiline
          maxLength={2000}
          value={text}
          onChangeText={value => dispatch(editMessage(value))}
          style={[styles.input, {width, color: theme.text}]}
        />
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t.close}
          onPress={onClose}
          style={[
            styles.close,
            {
              width,
              backgroundColor: theme.card,
              marginBottom: insets.bottom + 12,
            },
          ]}>
          <Text style={[styles.title, {color: theme.text}]}>{t.close}</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, alignItems: 'center', rowGap: 12},
  title: {fontFamily: FONT, fontSize: 24, textAlign: 'center'},
  input: {flex: 1, padding: 12, fontFamily: FONT, fontSize: 18},
  close: {minHeight: 72, borderRadius: 20, justifyContent: 'center'},
});

export default MessageEditor;
