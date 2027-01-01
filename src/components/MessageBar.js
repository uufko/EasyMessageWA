import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {selectMessage} from '../redux/numberSlice';
import {t} from '../strings';
import {useTheme} from '../theme';
import IconButton from './IconButton';

const MessageBar = ({onEdit}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const selected = useSelector(state => state.number.selectedMessage);
  return (
    <View style={styles.row}>
      <IconButton
        source={theme.clear}
        label={t.clearMessage}
        size={26}
        onPress={() => dispatch(selectMessage(null))}
      />
      {theme.numbers.map((icon, index) => (
        <IconButton
          key={index}
          source={index === selected ? theme.selectedNumbers[index] : icon}
          label={t.readyMessage(index + 1)}
          selected={index === selected}
          onPress={() => dispatch(selectMessage(index))}
        />
      ))}
      <IconButton
        source={theme.edit}
        label={t.editMessage}
        size={26}
        disabled={selected === null}
        onPress={onEdit}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
});

export default MessageBar;
