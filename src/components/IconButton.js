import React from 'react';
import {Image, StyleSheet, TouchableOpacity} from 'react-native';

const IconButton = ({
  source,
  label,
  onPress,
  color,
  selected,
  disabled = false,
  size = 32,
}) => (
  <TouchableOpacity
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{selected, disabled}}
    disabled={disabled}
    onPress={onPress}
    style={[
      styles.button,
      {backgroundColor: color},
      disabled && styles.disabled,
    ]}>
    <Image
      source={source}
      resizeMode="contain"
      style={{width: size, height: size}}
    />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {opacity: 0.35},
});

export default IconButton;
