import { useState } from 'react';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { fonts } from './theme';
import { CalendarCard } from './CalendarCard';
import { moveItem } from './CityList';
import { DayBar } from './DayBar';
import { scheduleReminder } from './native';
import type { ScreenProps } from './screen';
import { SHARE_ENABLED, meetingMessage, meetingText } from './share';
import {
  atMinutes,
  bestTime,
  dayDifference,
  formatDate,
  formatFullDate,
  formatOffset,
  formatTime,
  groupLevel,
} from './time';
import { findTimezone } from './timezone-data';
import { Button, icons } from './ui';
import { useNow } from './useNow';

const MINUTE = 60_000;
const REMIND_BEFORE = 15 * MINUTE;

/** Optional mode: find an hour that suits every city, then share it or get reminded. */
export function Planner(props: ScreenProps & { onSuccess: () => void }) {
  const { home, zones, setZones, picked, setPicked, h24, lang, t, colors } = props;
  const now = useNow(MINUTE);
  const [editing, setEditing] = useState(false);
  const [calendar, setCalendar] = useState(false);
  const everyone = [home, ...zones];
  const ms = picked ?? now;
  const homeCity = findTimezone(home);
  const level = groupLevel(everyone, ms);

  const pickBest = () => {
    if (picked === null) {
      setPicked(bestTime(everyone, now, now + 24 * 60 * MINUTE));
      return;
    }
    const start = atMinutes(home, ms, 0);
    const end = atMinutes(home, ms, 24 * 60);
    setPicked(bestTime(everyone, now < end ? Math.max(start, now) : start, end));
  };

  const move = (id: string, by: number) => setZones(moveItem(zones, id, zones.indexOf(id) + by));

  const share = async () => {
    const result = await Share.share({ message: meetingMessage(everyone, ms, h24, lang) });
    if (result.action === Share.sharedAction) props.onSuccess();
  };

  const remind = async () => {
    const at = ms - REMIND_BEFORE;
    if (at <= Date.now()) {
      Alert.alert(t.reminderPast);
      return;
    }
    const ok = await scheduleReminder(at, t.reminderTitle, meetingText(everyone, ms, h24));
    Alert.alert(ok ? t.reminderSet : t.reminderDenied, undefined, [
      { text: t.done, onPress: () => ok && props.onSuccess() },
    ]);
  };

  return (
    <View style={[styles.panel, { backgroundColor: colors.panel, borderColor: colors.border }]}>
      <View style={styles.toolbar}>
        <Button
          icon={icons.calendar}
          title={formatFullDate(home, ms, lang)}
          colors={colors}
          onPress={() => setCalendar(true)}
        />
        <Button
          title={editing ? t.done : t.edit}
          selected={editing}
          colors={colors}
          onPress={() => setEditing(!editing)}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityHint={t.home}
        style={styles.hero}
        onPress={() => props.chooseCity('home')}
      >
        <Text style={[styles.heroCity, { color: colors.sub }]}>
          {homeCity.flag} {homeCity.city} ▾
        </Text>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[styles.heroTime, { color: colors.text }]}
        >
          {formatTime(home, ms, h24)}
        </Text>
        <Text style={[styles.small, { color: colors.sub }]}>
          {formatDate(home, ms, lang)} · {formatOffset(home, ms)}
        </Text>
      </Pressable>

      <DayBar
        zone={home}
        home={home}
        ms={ms}
        colors={colors}
        onChange={setPicked}
        onDragging={props.onDragging}
        label={t.meetingTime}
        valueText={formatTime(home, ms, h24)}
      />
      <View style={styles.legend}>
        {[t.asleep, t.awake, t.work].map((name, i) => (
          <View key={name} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: colors.levels[i] }]} />
            <Text style={[styles.small, { color: colors.muted }]}>{name}</Text>
          </View>
        ))}
      </View>
      <Text accessibilityLiveRegion="polite" style={[styles.status, { color: colors.text }]}>
        {[t.someAsleep, t.allAwake, t.allWork][level]}
      </Text>
      <View style={styles.choices}>
        <Button
          title={t.now}
          selected={picked === null}
          colors={colors}
          onPress={() => setPicked(null)}
        />
        <Button title={`✨ ${t.best}`} colors={colors} onPress={pickBest} />
      </View>

      <View style={styles.list}>
        {zones.map((id, i) => {
          const z = findTimezone(id);
          const diff = dayDifference(id, home, ms);
          return (
            <View
              key={id}
              style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.rowTop}>
                <Text style={styles.flag}>{z.flag}</Text>
                <View style={styles.rowCity}>
                  <Text numberOfLines={1} style={[styles.city, { color: colors.text }]}>
                    {z.city}
                  </Text>
                  <Text numberOfLines={1} style={[styles.small, { color: colors.muted }]}>
                    {formatDate(id, ms, lang)}
                    {diff ? ` (${diff > 0 ? '+' : ''}${diff})` : ''} · {formatOffset(id, ms)}
                  </Text>
                </View>
                {editing ? (
                  <View style={styles.actions}>
                    <Button
                      title="↑"
                      label={`${t.moveUp}: ${z.city}`}
                      disabled={i === 0}
                      colors={colors}
                      onPress={() => move(id, -1)}
                    />
                    <Button
                      title="↓"
                      label={`${t.moveDown}: ${z.city}`}
                      disabled={i === zones.length - 1}
                      colors={colors}
                      onPress={() => move(id, 1)}
                    />
                    <Button
                      title="✕"
                      label={`${t.remove}: ${z.city}`}
                      colors={colors}
                      onPress={() => setZones(zones.filter(o => o !== id))}
                    />
                  </View>
                ) : (
                  <Text style={[styles.time, { color: colors.text }]}>
                    {formatTime(id, ms, h24)}
                  </Text>
                )}
              </View>
              <DayBar zone={id} home={home} ms={ms} colors={colors} />
            </View>
          );
        })}
        <Button title={`+ ${t.add}`} colors={colors} onPress={() => props.chooseCity('add')} />
      </View>

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Button title={t.remind} primary={!SHARE_ENABLED} colors={colors} onPress={remind} />
        </View>
        {SHARE_ENABLED && (
          <View style={styles.footerItem}>
            <Button title={t.share} primary colors={colors} onPress={share} />
          </View>
        )}
      </View>

      {calendar && (
        <CalendarCard
          home={home}
          ms={ms}
          h24={h24}
          lang={lang}
          t={t}
          colors={colors}
          onChange={setPicked}
          onClose={() => setCalendar(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: 32, padding: 16 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actions: { flexDirection: 'row', gap: 6 },
  hero: { alignItems: 'center', paddingVertical: 8 },
  heroCity: { fontSize: 16, fontFamily: fonts.medium },
  heroTime: { fontSize: 56, fontFamily: fonts.medium, fontVariant: ['tabular-nums'] },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  small: { fontSize: 12, fontFamily: fonts.regular },
  status: { textAlign: 'center', fontSize: 15, fontFamily: fonts.medium, marginTop: 10 },
  choices: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 10 },
  list: { gap: 8 },
  row: { borderWidth: 1, borderRadius: 16, padding: 12, gap: 8 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowCity: { flex: 1 },
  flag: { fontSize: 24 },
  city: { fontSize: 16, fontFamily: fonts.medium },
  time: { fontSize: 22, fontFamily: fonts.medium, fontVariant: ['tabular-nums'] },
  footer: { flexDirection: 'row', gap: 8, marginTop: 16 },
  footerItem: { flex: 1 },
});
