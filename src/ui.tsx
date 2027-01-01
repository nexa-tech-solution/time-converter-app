import type { ReactNode } from 'react';
import { Image, Modal, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Text } from './Text';
import { fonts, type Colors } from './theme';

export const icons = {
  calendar: require('./assets/icons/calendar-days.png'),
  calendarClock: require('./assets/icons/calendar-clock.png'),
  clock: require('./assets/icons/clock.png'),
  grip: require('./assets/icons/grip-vertical.png'),
  moon: require('./assets/icons/moon.png'),
  reset: require('./assets/icons/rotate-ccw.png'),
  select: require('./assets/icons/chevrons-up-down.png'),
  sun: require('./assets/icons/sun.png'),
  x: require('./assets/icons/x.png'),
};

export function Icon({
  source,
  color,
  size = 16,
}: {
  source: ImageSourcePropType;
  color: string;
  size?: number;
}) {
  return <Image source={source} tintColor={color} style={{ width: size, height: size }} />;
}

type ButtonProps = {
  title?: string;
  icon?: ImageSourcePropType;
  onPress: () => void;
  colors: Colors;
  primary?: boolean;
  selected?: boolean;
  /** Spoken instead of the title, for icon buttons. */
  label?: string;
  disabled?: boolean;
};

export function Button({
  title,
  icon,
  onPress,
  colors,
  primary,
  selected,
  label,
  disabled,
}: ButtonProps) {
  const color = primary ? colors.onAccent : selected ? colors.accent : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.card, borderColor: colors.border },
        selected && { backgroundColor: colors.accentSoft, borderColor: colors.activeBorder },
        primary && { backgroundColor: colors.accent, borderColor: colors.accent },
        (pressed || disabled) && styles.faded,
      ]}
    >
      {icon && <Icon source={icon} color={color} />}
      {title && (
        <Text numberOfLines={1} style={[styles.buttonText, { color }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

type SheetProps = {
  title: string;
  done: string;
  onClose: () => void;
  colors: Colors;
  children: ReactNode;
};

export function Sheet({ title, done, onClose, colors, children }: SheetProps) {
  return (
    <Modal animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={[styles.sheet, { backgroundColor: colors.bg }]}>
          <View style={styles.sheetHeader}>
            <Text accessibilityRole="header" style={[styles.sheetTitle, { color: colors.text }]}>
              {title}
            </Text>
            <Button title={done} onPress={onClose} colors={colors} />
          </View>
          {children}
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    gap: 8,
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 14,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 1,
  },
  buttonText: { fontSize: 14, fontFamily: fonts.medium, flexShrink: 1 },
  faded: { opacity: 0.5 },
  sheet: { flex: 1, paddingHorizontal: 16 },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  sheetTitle: { fontSize: 22, fontFamily: fonts.medium, flexShrink: 1 },
});
