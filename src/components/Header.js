import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useDispatch} from 'react-redux';
import {toggleTheme} from '../redux/numberSlice';
import {t} from '../strings';
import {FONT, useTheme} from '../theme';
import IconButton from './IconButton';

const Header = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  return (
    <View style={styles.container}>
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        style={[styles.title, {color: theme.text}]}>
        {t.title}
      </Text>
      <IconButton
        source={theme.lamp}
        label={t.toggleTheme}
        onPress={() => dispatch(toggleTheme())}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12},
  title: {flex: 1, fontFamily: FONT, fontSize: 24},
});

export default Header;
