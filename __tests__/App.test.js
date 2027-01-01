import React from 'react';
import {Linking, Text, TextInput} from 'react-native';
import renderer, {act} from 'react-test-renderer';
import App from '../App';
import {t} from '../src/strings';

let tree;
const find = label =>
  tree.root.findAll(
    n =>
      n.props.accessibilityLabel === label &&
      typeof n.props.onPress === 'function',
  );
const press = label => act(async () => find(label)[0].props.onPress());
const type = (label, text) =>
  act(async () =>
    tree.root
      .findAllByType(TextInput)
      .find(n => n.props.accessibilityLabel === label)
      .props.onChangeText(text),
  );
const shows = text =>
  tree.root.findAllByType(Text).some(n => n.props.children === text);

test('gönderme, hazır mesaj, geçmiş ve silme', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  await act(async () => {
    tree = renderer.create(<App />);
  });

  await press(t.send);
  expect(openURL).not.toHaveBeenCalled();
  expect(shows(t.invalidNumber)).toBe(true);

  await press(t.readyMessage(2));
  await press(t.editMessage);
  await type(t.editMessage, 'Selam & Ali');
  await press(t.close);
  await type(t.phone, '0532 123 45 67');
  expect(shows(t.invalidNumber)).toBe(false);
  await press(t.send);
  expect(openURL).toHaveBeenLastCalledWith(
    'https://wa.me/905321234567?text=Selam%20%26%20Ali',
  );

  const phone = '+905321234567';
  await press(t.clearMessage);
  await press(t.openChat(phone));
  expect(openURL).toHaveBeenLastCalledWith('https://wa.me/905321234567');

  openURL.mockRejectedValueOnce(new Error('uygulama yok'));
  await type(t.phone, '5321112233');
  await press(t.send);
  expect(shows(t.cannotOpen)).toBe(true);
  expect(find(t.openChat('+905321112233'))).toHaveLength(0);

  await press(t.toggleRemove(phone));
  await press(t.removeNumber(phone));
  expect(find(t.openChat(phone))).toHaveLength(0);
  await act(async () => tree.unmount());
});
