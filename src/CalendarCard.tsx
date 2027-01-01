import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { DayBar } from './DayBar';
import type { Messages } from './i18n';
import { fonts, type Colors } from './theme';
import { formatTime, fromWallClock, minutesOfDay, wallClock } from './time';
import { Button } from './ui';

const MINUTE = 60_000;
const DAY = 86_400_000;
const SUNDAY_FIRST = ['en', 'ja', 'ko', 'th', 'id'];

type Props = {
  home: string;
  ms: number;
  h24: boolean;
  lang: string;
  t: Messages;
  colors: Colors;
  /** Adds a time slider, for the screen that has none. */
  withTime?: boolean;
  onChange: (ms: number) => void;
  onClose: () => void;
};

// Days are Date.UTC values: plain calendar days, free of any time zone.
export function CalendarCard(props: Props) {
  const { home, ms, h24, lang, t, colors, withTime, onChange, onClose } = props;
  const dayOf = (at: number) => Math.floor(wallClock(home, at).getTime() / DAY) * DAY;
  const selected = dayOf(ms);
  const today = dayOf(Date.now());
  const [month, setMonth] = useState(() => {
    const d = new Date(selected);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
  });

  const first = new Date(month);
  const addMonths = (by: number) =>
    setMonth(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + by, 1));
  const weekStart = SUNDAY_FIRST.includes(lang) ? 0 : 1;
  const gridStart = month - ((first.getUTCDay() - weekStart + 7) % 7) * DAY;
  // One row per week: percentage widths can round up and push the seventh day to the next line.
  const weeks = Array.from({ length: 6 }, (_, w) =>
    Array.from({ length: 7 }, (__, d) => gridStart + (w * 7 + d) * DAY),
  );
  const format = (day: number, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...options }).format(day);
  const title = format(month, { month: 'long', year: 'numeric' });

  return (
    <Modal transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.screen}>
        <Pressable accessible={false} style={styles.backdrop} onPress={onClose} />
        <View
          accessibilityViewIsModal
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={styles.header}>
            <Button
              title="‹"
              label={format(month - DAY, { month: 'long' })}
              colors={colors}
              onPress={() => addMonths(-1)}
            />
            <Text accessibilityLiveRegion="polite" style={[styles.title, { color: colors.text }]}>
              {title.charAt(0).toUpperCase() + title.slice(1)}
            </Text>
            <Button
              title="›"
              label={format(month + 31 * DAY, { month: 'long' })}
              colors={colors}
              onPress={() => addMonths(1)}
            />
          </View>

          <View>
            <View style={styles.week}>
              {weeks[0].map(day => (
                <Text key={day} style={[styles.weekday, { color: colors.label }]}>
                  {format(day, { weekday: 'narrow' })}
                </Text>
              ))}
            </View>
            {weeks.map(week => (
              <View key={week[0]} style={styles.week}>
                {week.map(day => {
                  const isSelected = day === selected;
                  const outside = new Date(day).getUTCMonth() !== first.getUTCMonth();
                  return (
                    <Pressable
                      key={day}
                      accessibilityRole="button"
                      accessibilityLabel={format(day, { dateStyle: 'full' })}
                      accessibilityState={{ selected: isSelected }}
                      style={styles.cell}
                      onPress={() => {
                        onChange(fromWallClock(home, day + minutesOfDay(home, ms) * MINUTE));
                        if (!withTime) onClose();
                      }}
                    >
                      <View
                        style={[
                          styles.day,
                          day === today && { backgroundColor: colors.accentSoft },
                          isSelected && { backgroundColor: colors.accent },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            { color: colors.text },
                            outside && styles.outside,
                            day === today && { color: colors.accent },
                            isSelected && { color: colors.onAccent },
                          ]}
                        >
                          {new Date(day).getUTCDate()}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>

          {withTime && (
            <View style={[styles.time, { borderColor: colors.border }]}>
              <View style={styles.header}>
                <Button
                  title="−"
                  label="-1 min"
                  colors={colors}
                  onPress={() => onChange(ms - MINUTE)}
                />
                <Text style={[styles.clock, { color: colors.text }]}>
                  {formatTime(home, ms, h24)}
                </Text>
                <Button
                  title="+"
                  label="+1 min"
                  colors={colors}
                  onPress={() => onChange(ms + MINUTE)}
                />
              </View>
              <DayBar
                zone={home}
                home={home}
                ms={ms}
                colors={colors}
                onChange={onChange}
                label={t.meetingTime}
                valueText={formatTime(home, ms, h24)}
              />
            </View>
          )}
          <Button title={t.done} primary colors={colors} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(10, 27, 43, 0.45)' },
  card: { width: '100%', maxWidth: 380, borderWidth: 1, borderRadius: 28, padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 17, fontFamily: fonts.medium },
  week: { flexDirection: 'row' },
  weekday: {
    flex: 1,
    paddingBottom: 6,
    textAlign: 'center',
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  cell: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  day: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: { fontSize: 15, fontFamily: fonts.medium },
  outside: { opacity: 0.35 },
  time: { borderTopWidth: 1, paddingTop: 12 },
  clock: { fontSize: 30, fontFamily: fonts.medium, fontVariant: ['tabular-nums'] },
});
