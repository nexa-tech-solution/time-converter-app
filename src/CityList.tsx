import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import type { ClassicText } from './classic-text';
import type { Messages } from './i18n';
import { fonts, type Colors } from './theme';
import { formatClock, formatDay, formatOffset, minutesOfDay } from './time';
import { findTimezone } from './timezone-data';
import { Icon, icons } from './ui';

const GAP = 8;

type Props = {
  home: string;
  zones: string[];
  ms: number;
  h24: boolean;
  lang: string;
  t: Messages;
  c: ClassicText;
  colors: Colors;
  onChange: (zones: string[]) => void;
  /** Lets the screen stop scrolling during a drag. */
  onDragging: (dragging: boolean) => void;
};

export function moveItem(ids: string[], id: string, to: number): string[] {
  const next = ids.filter(z => z !== id);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, id);
  return next;
}

// shortcut: no auto-scroll while dragging; add it if people keep more cities than fit a screen.
export function CityList(props: Props) {
  const { home, zones, ms, h24, lang, t, c, colors, onChange, onDragging } = props;
  const [drag, setDrag] = useState<{ id: string; dy: number } | null>(null);
  const startY = useRef(0);
  const stride = useRef(66);

  const from = drag ? zones.indexOf(drag.id) : -1;
  const to = drag
    ? Math.max(0, Math.min(zones.length - 1, from + Math.round(drag.dy / stride.current)))
    : -1;
  const shiftOf = (index: number) => {
    if (!drag) return 0;
    if (index === from) return drag.dy;
    if (from < index && index <= to) return -stride.current;
    if (to <= index && index < from) return stride.current;
    return 0;
  };
  const endDrag = (commit: boolean) => {
    onDragging(false);
    setDrag(null);
    if (commit && drag && to !== from) onChange(moveItem(zones, drag.id, to));
  };

  const row = (id: string, index: number) => {
    const z = findTimezone(id);
    const locked = index < 0;
    const hour = Math.floor(minutesOfDay(id, ms) / 60);
    const night = hour >= 18 || hour < 5;
    return (
      <View
        key={locked ? 'home' : id}
        onLayout={e => {
          stride.current = e.nativeEvent.layout.height + GAP;
        }}
        style={[
          styles.row,
          { backgroundColor: colors.card, borderColor: colors.card },
          locked && { backgroundColor: colors.activeRow, borderColor: colors.activeBorder },
          { transform: [{ translateY: locked ? 0 : shiftOf(index) }] },
          drag?.id === id && !locked && [styles.dragged, { borderColor: colors.activeBorder }],
        ]}
      >
        {!locked && (
          <View
            accessible
            accessibilityLabel={`${c.drag}: ${z.city}`}
            accessibilityActions={[
              { name: 'up', label: t.moveUp },
              { name: 'down', label: t.moveDown },
            ]}
            onAccessibilityAction={e =>
              onChange(moveItem(zones, id, index + (e.nativeEvent.actionName === 'up' ? -1 : 1)))
            }
            hitSlop={10}
            style={styles.handle}
            onStartShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
            onResponderGrant={e => {
              startY.current = e.nativeEvent.pageY;
              onDragging(true);
              setDrag({ id, dy: 0 });
            }}
            onResponderMove={e => setDrag({ id, dy: e.nativeEvent.pageY - startY.current })}
            onResponderRelease={() => endDrag(true)}
            onResponderTerminate={() => endDrag(false)}
          >
            <Icon source={icons.grip} color={colors.label} />
          </View>
        )}
        <Text style={styles.flag}>{z.flag}</Text>
        <View style={styles.place}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={[styles.city, { color: colors.text }]}
          >
            {z.city}
          </Text>
          <Text numberOfLines={1} style={[styles.country, { color: colors.sub }]}>
            {z.country}
          </Text>
        </View>
        <View style={styles.when}>
          <Text style={[styles.time, { color: colors.text }]}>{formatClock(id, ms, h24)}</Text>
          <Text style={[styles.date, { color: colors.sub }]}>
            {formatDay(id, ms, lang)} · {formatOffset(id, ms)}
          </Text>
        </View>
        <View
          accessible
          accessibilityLabel={night ? c.night : c.day}
          style={[styles.badge, { backgroundColor: night ? colors.nightBg : colors.dayBg }]}
        >
          <Icon
            source={night ? icons.moon : icons.sun}
            color={night ? colors.night : colors.day}
            size={14}
          />
        </View>
        {!locked && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${c.remove}: ${z.city}`}
            hitSlop={10}
            onPress={() => onChange(zones.filter(o => o !== id))}
            style={styles.remove}
          >
            <Icon source={icons.x} color={colors.label} />
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.list, { backgroundColor: colors.list, borderColor: colors.border }]}>
      {row(home, -1)}
      {zones.map(row)}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { borderWidth: 1, borderRadius: 18, padding: 8, gap: GAP },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 58,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  dragged: { zIndex: 1, elevation: 6, opacity: 0.95 },
  handle: { width: 16, height: 28, alignItems: 'center', justifyContent: 'center' },
  flag: { fontSize: 18 },
  place: { flex: 1 },
  city: { fontSize: 14, fontFamily: fonts.medium },
  country: { fontSize: 12, fontFamily: fonts.regular },
  when: { alignItems: 'flex-end' },
  time: { fontSize: 14, fontFamily: fonts.medium, fontVariant: ['tabular-nums'] },
  date: { fontSize: 10, fontFamily: fonts.medium },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remove: { width: 18, height: 28, alignItems: 'center', justifyContent: 'center' },
});
