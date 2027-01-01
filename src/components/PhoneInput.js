import React from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {setLocalNumber, setPhoneNumber} from '../redux/numberSlice';
import {t} from '../strings';
import {FONT, useTheme} from '../theme';
import IconButton from './IconButton';

const PhoneInput = ({onSend}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {localNumber, phoneNumber} = useSelector(state => state.number);
  return (
    <View style={[styles.container, {backgroundColor: theme.card}]}>
      <TextInput
        accessibilityLabel={t.countryCode}
        keyboardType="phone-pad"
        value={localNumber}
        onChangeText={text => dispatch(setLocalNumber(text))}
        style={[styles.input, styles.code, {color: theme.text}]}
      />
      <View style={[styles.line, {backgroundColor: theme.text}]} />
      <TextInput
        accessibilityLabel={t.phone}
        keyboardType="phone-pad"
        placeholder={t.phone}
        placeholderTextColor={`${theme.text}99`}
        value={phoneNumber}
        onChangeText={text => dispatch(setPhoneNumber(text))}
        onSubmitEditing={onSend}
        returnKeyType="send"
        style={[styles.input, styles.phone, {color: theme.text}]}
      />
      <IconButton
        source={theme.send}
        label={t.send}
        color={theme.accent}
        onPress={onSend}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 80,
    borderRadius: 20,
    paddingHorizontal: 12,
  },
  input: {fontFamily: FONT, fontSize: 20, minHeight: 56, padding: 4},
  code: {width: 64, textAlign: 'center'},
  phone: {flex: 1, marginHorizontal: 8},
  line: {width: 1.5, height: 56, opacity: 0.5},
});

export default PhoneInput;
