import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { fonts, type Colors } from './theme';
import { atMinutes, levelAt, minutesOfDay, type Level } from './time';

const STEP = 15;
const LAST = 24 * 60 - STEP;

type Props = {
  zone: string;
  home: string;
  ms: number;
  colors: Colors;
  /** Makes the bar draggable. */
  onChange?: (ms: number) => void;
  /** Lets the screen stop scrolling during a drag. */
  onDragging?: (dragging: boolean) => void;
  label?: string;
  valueText?: string;
};

/** The home city's day, colored by what people in `zone` are doing. */
export function DayBar({ zone, home, ms, colors, onChange, onDragging, label, valueText }: Props) {
  const [width, setWidth] = useState(0);
  const grab = useRef({ pageX: 0, x: 0 });
  const minutes = minutesOfDay(home, ms);

  // Neighboring hours of the same kind form one block.
  const midnight = atMinutes(home, ms, 0);
  const runs = useMemo(() => {
    const blocks: { from: number; hours: number; level: Level }[] = [];
    for (let h = 0; h < 24; h++) {
      const level = levelAt(zone, atMinutes(home, midnight, h * 60));
      const last = blocks[blocks.length - 1];
      if (last?.level === level) last.hours++;
      else blocks.push({ from: h, hours: 1, level });
    }
    return blocks;
  }, [zone, home, midnight]);

  // The thumb follows the finger without rendering; the time changes only at each step.
  const thumbX = useRef(new Animated.Value(0, { useNativeDriver: true })).current;
  const sent = useRef<number | null>(null);
  const toX = (value: number) => (value / (24 * 60)) * width;
  useLayoutEffect(() => {
    if (sent.current === null) thumbX.setValue((minutes / (24 * 60)) * width);
  }, [minutes, width, thumbX]);

  const moveTo = (value: number) => {
    const snapped = Math.round(value / STEP) * STEP;
    onChange?.(atMinutes(home, ms, Math.max(0, Math.min(LAST, snapped))));
  };
  const dragTo = (x: number) => {
    if (width === 0) return;
    const value = Math.max(0, Math.min(LAST, (x / width) * 24 * 60));
    thumbX.setValue(toX(value));
    const snapped = Math.round(value / STEP) * STEP;
    if (snapped === sent.current) return;
    sent.current = snapped;
    moveTo(snapped);
  };
  const endDrag = () => {
    if (sent.current !== null) {
      Animated.timing(thumbX, {
        toValue: toX(sent.current),
        duration: 100,
        useNativeDriver: true,
      }).start();
    }
    sent.current = null;
    onDragging?.(false);
  };

  const slider = onChange && {
    accessible: true,
    accessibilityRole: 'adjustable' as const,
    accessibilityLabel: label,
    accessibilityValue: { text: valueText },
    accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
    onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) =>
      moveTo(minutes + (e.nativeEvent.actionName === 'increment' ? STEP : -STEP)),
    onStartShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: (e: { nativeEvent: { pageX: number; locationX: number } }) => {
      onDragging?.(true);
      grab.current = { pageX: e.nativeEvent.pageX, x: e.nativeEvent.locationX };
      dragTo(grab.current.x);
    },
    onResponderRelease: endDrag,
    onResponderTerminate: endDrag,
    onResponderMove: (e: { nativeEvent: { pageX: number } }) =>
      dragTo(grab.current.x + e.nativeEvent.pageX - grab.current.pageX),
  };

  return (
    <View
      style={onChange ? styles.slider : styles.bar}
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
      {...slider}
    >
      <View pointerEvents="none" style={styles.track}>
        {runs.map(({ from, hours, level }) => (
          <View
            key={from}
            style={[
              onChange ? styles.thick : styles.thin,
              { flex: hours, backgroundColor: colors.levels[level] },
            ]}
          />
        ))}
      </View>
      {onChange && (
        <View pointerEvents="none" style={styles.ticks}>
          {[0, 6, 12, 18, 24].map(h => (
            <Text key={h} style={[styles.tick, { color: colors.label }]}>
              {h}
            </Text>
          ))}
        </View>
      )}
      {onChange ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              borderColor: colors.accent,
              // Its place is unknown until the bar is measured.
              opacity: width > 0 ? 1 : 0,
              transform: [{ translateX: thumbX }],
            },
          ]}
        />
      ) : (
        <View
          pointerEvents="none"
          style={[
            styles.marker,
            { left: `${(minutes / (24 * 60)) * 100}%`, borderColor: colors.accent },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 14, justifyContent: 'center' },
  slider: { height: 56, paddingTop: 16 },
  track: { flexDirection: 'row', gap: 2 },
  thick: { height: 12, borderRadius: 6 },
  thin: { height: 6, borderRadius: 3 },
  ticks: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  tick: { fontSize: 11, fontFamily: fonts.regular },
  marker: {
    position: 'absolute',
    top: 1,
    width: 12,
    height: 12,
    marginLeft: -6,
    borderRadius: 6,
    borderWidth: 3,
    backgroundColor: '#fff',
  },
  thumb: {
    position: 'absolute',
    top: 8,
    width: 28,
    height: 28,
    marginLeft: -14,
    borderRadius: 14,
    borderWidth: 4,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#10324a',
    shadowOpacity: 0.25,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
});
