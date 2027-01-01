import React, {useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ICONS} from './iconPaths';
import {BOLD, MEDIUM, REGULAR, SEMIBOLD, useTheme} from './theme';
import {t} from '../i18n';

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled()
  .then(value => {
    reduceMotion = value;
  })
  .catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
  reduceMotion = value;
});

export const animate = (value, toValue, duration = 180) =>
  Animated.timing(value, {
    toValue,
    duration: reduceMotion ? 0 : duration,
    useNativeDriver: true,
  });

export const Icon = ({name, size = 24, color, filled, weight = 1.8}) => {
  const theme = useTheme();
  const paint = color ?? theme.ink;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={ICONS[name]}
        fill={filled ? paint : 'none'}
        stroke={filled ? 'none' : paint}
        strokeWidth={name === 'more' ? 2.6 : weight}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export const Txt = ({kind = 'body', color, style, ...props}) => {
  const theme = useTheme();
  const base = kind === 'small' || kind === 'label' ? theme.muted : theme.ink;
  return (
    <Text
      accessibilityRole={
        kind === 'title' || kind === 'heading' ? 'header' : undefined
      }
      style={[styles[kind], {color: color ?? base}, style]}
      {...props}
    />
  );
};

// Ekran değişimini yumuşatır; yerinden oynatmaz.
export const Appear = ({children, style}) => {
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animation = animate(opacity, 1, 140);
    animation.start();
    return () => animation.stop();
  }, [opacity]);
  return <Animated.View style={[style, {opacity}]}>{children}</Animated.View>;
};

export const Header = ({title, children}) => (
  <View style={styles.header}>
    <Txt kind="title" style={styles.fill}>
      {title}
    </Txt>
    {children}
  </View>
);

// Kişinin baş harfleri; isimsizse numaranın son iki hanesi.
const initialsOf = ({name, phone}) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words.length
    ? words
        .slice(0, 2)
        .map(word => [...word][0].toLocaleUpperCase('tr'))
        .join('')
    : phone.slice(-2);
};

export const Disc = ({person, icon, selected, size = 56}) => {
  const theme = useTheme();
  const color = selected ? theme.onAccent : theme.onDisc;
  return (
    <View
      style={[
        styles.disc,
        {
          width: size,
          height: size,
          backgroundColor: selected ? theme.accent : theme.disc,
        },
      ]}>
      {icon ? (
        <Icon name={icon} color={color} />
      ) : (
        <Text
          maxFontSizeMultiplier={1.2}
          style={[styles.discText, size < 56 && styles.smallDiscText, {color}]}>
          {initialsOf(person)}
        </Text>
      )}
    </View>
  );
};

export const IconButton = ({
  name,
  label,
  onPress,
  color,
  size,
  weight,
  selected,
  style,
}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : {selected}}
      onPress={onPress}
      android_ripple={{color: theme.disc, borderless: true, radius: 24}}
      style={[styles.iconButton, style]}>
      <Icon name={name} size={size} color={color} weight={weight} />
    </Pressable>
  );
};

// quiet: zeminsiz metin düğmesi. dimmed: basılabilir ama henüz eksik bilgi var.
export const Button = ({label, onPress, quiet, dimmed, small, style}) => {
  const theme = useTheme();
  const color = quiet ? theme.accent : dimmed ? theme.onDisc : theme.onAccent;
  const backgroundColor = quiet
    ? 'transparent'
    : dimmed
    ? theme.disc
    : theme.accent;
  return (
    <View
      style={[
        styles.button,
        small && styles.smallButton,
        {backgroundColor},
        style,
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        android_ripple={{color: quiet ? theme.disc : 'rgba(0,0,0,0.12)'}}
        style={[styles.buttonInner, small && styles.smallButtonInner]}>
        <Text
          style={[styles.buttonText, small && styles.smallButtonText, {color}]}>
          {label}
        </Text>
      </Pressable>
    </View>
  );
};

// Zeminsiz, 15'lik metin düğmesi.
export const Link = ({label, accessibilityLabel, onPress, color, style}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      style={[styles.link, style]}>
      <Text style={[styles.linkText, {color: color ?? theme.accent}]}>
        {label}
      </Text>
    </Pressable>
  );
};

export const Chip = ({label, selected, onPress, style}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{selected: !!selected}}
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.chip,
        {backgroundColor: selected ? theme.accent : theme.disc},
        style,
      ]}>
      <Text
        style={[
          styles.chipText,
          {color: selected ? theme.onAccent : theme.onDisc},
        ]}>
        {label}
      </Text>
    </Pressable>
  );
};

// Alt sekmelerle aynı dil: seçili olan yalnızca yazısıyla ayrılır.
export const Segmented = ({options, value, onChange}) => {
  const theme = useTheme();
  return (
    <View style={styles.segments}>
      {options.map(([key, label]) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityState={{checked: selected}}
            accessibilityLabel={label}
            onPress={() => onChange(key)}
            style={styles.segment}>
            <Text
              style={[
                styles.segmentText,
                selected && styles.selectedText,
                {color: selected ? theme.accent : theme.muted},
              ]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

// Sayfa içi işlem satırı (paylaş, çoğalt, favori…).
export const ActionRow = ({icon, label, onPress, color, filled}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{color: theme.disc}}
      onPress={onPress}
      style={styles.action}>
      <Icon name={icon} color={color ?? theme.muted} filled={filled} />
      <Txt style={styles.fill}>{label}</Txt>
    </Pressable>
  );
};

export const Field = React.forwardRef(({style, ...props}, ref) => {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={theme.muted}
      selectionColor={theme.accent}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        styles.field,
        {
          color: theme.ink,
          backgroundColor: theme.disc,
          borderColor: focused ? theme.accent : theme.disc,
        },
        style,
      ]}
      {...props}
    />
  );
});

export const Sheet = ({title, onClose, children, footer, scroll = true}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior="padding"
        style={[
          styles.sheetRoot,
          {paddingTop: insets.top + 24, backgroundColor: theme.scrim},
        ]}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            !scroll && styles.fill,
            {backgroundColor: theme.bg, paddingBottom: insets.bottom + 12},
          ]}>
          <View style={styles.sheetHead}>
            <Txt kind="title" style={styles.fill}>
              {title}
            </Txt>
            <IconButton
              name="close"
              label={t.close}
              color={theme.muted}
              weight={2}
              onPress={onClose}
            />
          </View>
          {scroll ? (
            <ScrollView
              style={styles.shrink}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.sheetBody}>
              {children}
            </ScrollView>
          ) : (
            children
          )}
          {footer && <View style={styles.sheetFoot}>{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export const Empty = ({icon, title, text, action, onAction}) => {
  const theme = useTheme();
  return (
    <Appear style={styles.empty}>
      <Icon name={icon} size={32} color={theme.muted} />
      <Txt kind="heading" style={styles.center}>
        {title}
      </Txt>
      {text && (
        <Txt style={styles.center} color={theme.muted}>
          {text}
        </Txt>
      )}
      {action && <Button label={action} onPress={onAction} />}
    </Appear>
  );
};

export const Snackbar = ({snack, onHide}) => {
  const theme = useTheme();
  const hide = useRef(onHide);
  useEffect(() => {
    hide.current = onHide;
  });
  useEffect(() => {
    if (!snack) {
      return;
    }
    AccessibilityInfo.announceForAccessibility(snack.text);
    const timer = setTimeout(() => hide.current(), snack.action ? 6000 : 3500);
    return () => clearTimeout(timer);
  }, [snack]);
  if (!snack) {
    return null;
  }
  return (
    <Appear key={snack.id} style={[styles.snack, {backgroundColor: theme.ink}]}>
      <Text style={[styles.snackText, {color: theme.bg}]}>{snack.text}</Text>
      {snack.action && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            snack.onAction();
            onHide();
          }}
          style={styles.snackAction}>
          <Text style={[styles.snackActionText, {color: theme.onInk}]}>
            {snack.action}
          </Text>
        </Pressable>
      )}
    </Appear>
  );
};

const styles = StyleSheet.create({
  title: {
    fontFamily: SEMIBOLD,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -1.08,
  },
  heading: {fontFamily: SEMIBOLD, fontSize: 20, lineHeight: 26},
  strong: {fontFamily: SEMIBOLD, fontSize: 18, lineHeight: 24},
  body: {fontFamily: REGULAR, fontSize: 17, lineHeight: 25},
  label: {fontFamily: SEMIBOLD, fontSize: 16, lineHeight: 22},
  small: {fontFamily: REGULAR, fontSize: 15, lineHeight: 21},
  header: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingLeft: 24,
    paddingRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  disc: {borderRadius: 28, alignItems: 'center', justifyContent: 'center'},
  discText: {fontFamily: SEMIBOLD, fontSize: 18, lineHeight: 24},
  smallDiscText: {fontSize: 16},
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {borderRadius: 30, overflow: 'hidden'},
  buttonInner: {
    minHeight: 60,
    paddingHorizontal: 24,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: SEMIBOLD,
    fontSize: 18,
    lineHeight: 25,
    textAlign: 'center',
  },
  smallButton: {borderRadius: 22},
  smallButtonInner: {minHeight: 44, paddingHorizontal: 22, paddingVertical: 6},
  smallButtonText: {fontSize: 15, lineHeight: 21},
  link: {minHeight: 44, justifyContent: 'center'},
  linkText: {fontFamily: SEMIBOLD, fontSize: 15, lineHeight: 21},
  chip: {
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 22,
    justifyContent: 'center',
  },
  chipText: {fontFamily: MEDIUM, fontSize: 15, lineHeight: 21},
  segments: {flexDirection: 'row', flexWrap: 'wrap', columnGap: 24},
  segment: {minHeight: 44, justifyContent: 'center'},
  segmentText: {fontFamily: MEDIUM, fontSize: 16, lineHeight: 22},
  selectedText: {fontFamily: BOLD},
  action: {
    minHeight: 56,
    marginHorizontal: -24,
    paddingHorizontal: 24,
    gap: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  field: {
    minHeight: 56,
    borderRadius: 26,
    borderWidth: 2,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontFamily: REGULAR,
    fontSize: 17,
  },
  sheetRoot: {flex: 1, justifyContent: 'flex-end', alignItems: 'center'},
  sheet: {
    width: '100%',
    maxWidth: 640,
    flexShrink: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 20,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 24,
    paddingRight: 12,
    paddingBottom: 12,
  },
  sheetBody: {paddingHorizontal: 24, paddingVertical: 8, gap: 14},
  sheetFoot: {
    paddingHorizontal: 24,
    paddingTop: 12,
    flexDirection: 'row',
    gap: 8,
  },
  fill: {flex: 1},
  shrink: {flexShrink: 1},
  empty: {padding: 24, paddingTop: 72, gap: 10, alignItems: 'center'},
  center: {textAlign: 'center'},
  snack: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    maxWidth: 608,
    minHeight: 56,
    borderRadius: 26,
    paddingLeft: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  snackText: {
    flex: 1,
    fontFamily: REGULAR,
    fontSize: 15,
    lineHeight: 21,
    paddingVertical: 14,
    paddingRight: 12,
  },
  snackAction: {minHeight: 48, justifyContent: 'center', paddingHorizontal: 20},
  snackActionText: {fontFamily: SEMIBOLD, fontSize: 15},
});
