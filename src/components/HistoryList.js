import React from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {Images} from '../assets/images/images';
import {removeFromHistory, toggleRemove} from '../redux/numberSlice';
import {t} from '../strings';
import {FONT, useTheme} from '../theme';

const HistoryItem = ({item, onOpen}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const phone = item._phone;
  const date = [
    `${item._day} ${t.months[item._month]}`,
    t.days[item._dayName],
    `${item._hour}:${item._minute}`,
  ];
  return (
    <View style={[styles.item, {backgroundColor: theme.card}]}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={
          item._imageState ? t.openChat(phone) : t.removeNumber(phone)
        }
        onPress={() =>
          item._imageState ? onOpen(phone) : dispatch(removeFromHistory(phone))
        }
        style={styles.action}>
        <Image
          source={item._imageState ? Images.whatsapp : Images.remove}
          resizeMode="contain"
          style={styles.icon}
        />
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={t.toggleRemove(phone)}
        onPress={() => dispatch(toggleRemove(phone))}
        style={styles.phone}>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.phoneText, {color: theme.text}]}>
          {phone}
        </Text>
      </TouchableOpacity>
      <View style={styles.date}>
        {date.map(line => (
          <Text key={line} style={[styles.dateText, {color: theme.text}]}>
            {line}
          </Text>
        ))}
      </View>
    </View>
  );
};

const HistoryList = ({onOpen}) => {
  const phoneList = useSelector(state => state.number.phoneList);
  return (
    <FlatList
      data={phoneList}
      keyExtractor={item => item._phone}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.list}
      renderItem={({item}) => <HistoryItem item={item} onOpen={onOpen} />}
    />
  );
};

const styles = StyleSheet.create({
  list: {rowGap: 5, paddingBottom: 8},
  item: {
    flexDirection: 'row',
    minHeight: 80,
    borderRadius: 20,
    paddingHorizontal: 8,
  },
  action: {width: 64, alignItems: 'center', justifyContent: 'center'},
  icon: {width: 30, height: 30},
  phone: {flex: 1, justifyContent: 'center'},
  phoneText: {fontFamily: FONT, fontSize: 20},
  date: {
    minWidth: 88,
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  dateText: {fontFamily: FONT, fontSize: 12, opacity: 0.7},
});

export default HistoryList;
