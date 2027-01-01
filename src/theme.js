import {useWindowDimensions} from 'react-native';
import {useSelector} from 'react-redux';
import {Images} from './assets/images/images';

export const FONT = 'bont';

const light = {
  back: '#FFFFFF',
  card: '#F0F0F0',
  text: '#2e2f39',
  accent: '#33a1ff',
  error: '#b3261e',
  barStyle: 'dark-content',
  lamp: Images.lampOn,
  send: Images.sendLight,
  clear: Images.notLight,
  edit: Images.editLight,
  numbers: Images.numbersDark,
  selectedNumbers: Images.numbersLight,
};

const dark = {
  back: '#000000',
  card: '#101112',
  text: '#fdfdfd',
  accent: '#25d366',
  error: '#ffb4ab',
  barStyle: 'light-content',
  lamp: Images.lampOff,
  send: Images.send,
  clear: Images.notDark,
  edit: Images.editDark,
  numbers: Images.numbersLight,
  selectedNumbers: Images.numbersDark,
};

export const useTheme = () =>
  useSelector(state => (state.number.darkTheme ? dark : light));

export const useContentWidth = () =>
  Math.min(useWindowDimensions().width * 0.95, 640);
