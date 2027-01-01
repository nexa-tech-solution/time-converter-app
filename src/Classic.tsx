import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { fonts } from './theme';
import { CalendarCard } from './CalendarCard';
import { CityList } from './CityList';
import type { ScreenProps } from './screen';
import { formatClock, formatFullDate, formatOffset } from './time';
import { findTimezone } from './timezone-data';
import { Button, Icon, icons } from './ui';
import { useNow } from './useNow';

/** The website's screen, rebuilt with native views. */
export function Classic(props: ScreenProps) {
  const { home, zones, picked, setPicked, h24, lang, t, c, colors } = props;
  const now = useNow(1000);
  const ms = picked ?? now;
  const city = findTimezone(home);
  const [clock, period] = formatClock(home, ms, h24).split(' ');
  const [calendar, setCalendar] = useState(false);

  const select = (label: string, value: string, onPress: () => void) => (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.label }]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        onPress={onPress}
        style={[styles.select, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Text numberOfLines={1} style={[styles.selectText, { color: colors.text }]}>
          {value}
        </Text>
        <Icon source={icons.select} color={colors.label} />
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.panel, { backgroundColor: colors.panel, borderColor: colors.border }]}>
      <View style={styles.hero}>
        <View style={[styles.datePill, { borderColor: colors.border }]}>
          <Icon source={icons.calendarClock} color={colors.sub} />
          <Text style={[styles.dateText, { color: colors.sub }]}>
            {formatFullDate(home, ms, lang)}
          </Text>
        </View>
        <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.clock, { color: colors.text }]}>
          {clock}
          {period && <Text style={[styles.period, { color: colors.label }]}> {period}</Text>}
        </Text>
        <Text style={[styles.heroCity, { color: colors.text }]}>
          {city.flag} {[city.city, city.country].filter(Boolean).join(', ')}
        </Text>
        <Text style={[styles.base, { color: colors.sub }]}>
          {c.baseTime.replace('{offset}', formatOffset(home, ms))}
        </Text>
        <View style={styles.choices}>
          <Button
            icon={icons.reset}
            title={c.now}
            selected={picked === null}
            colors={colors}
            onPress={() => setPicked(null)}
          />
          <Button
            icon={icons.calendar}
            title={c.calendar}
            selected={picked !== null}
            colors={colors}
            onPress={() => setCalendar(true)}
          />
        </View>
        <Text style={[styles.label, { color: colors.label }]}>
          {picked === null ? c.realtimeClock : c.calendarTime}
        </Text>
      </View>

      <View style={styles.intro}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
          {c.title}
        </Text>
        <Text style={[styles.body, { color: colors.sub }]}>{c.subtitle}</Text>
        <Text style={[styles.count, { color: colors.accent, backgroundColor: colors.accentSoft }]}>
          {c.zones.replace('{n}', String(zones.length + 1))}
        </Text>
      </View>

      {select(c.homeCountry, `${city.flag} ${city.city} (${formatOffset(home, ms)})`, () =>
        props.chooseCity('home'),
      )}
      <CityList
        home={home}
        zones={zones}
        ms={ms}
        h24={h24}
        lang={lang}
        t={t}
        c={c}
        colors={colors}
        onChange={props.setZones}
        onDragging={props.onDragging}
      />
      {select(c.addCountry, c.addPlaceholder, () => props.chooseCity('add'))}

      <View style={[styles.cards, { borderColor: colors.border }]}>
        {c.infoCards.map(({ title, body }) => (
          <View key={title}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
            <Text style={[styles.body, { color: colors.muted }]}>{body}</Text>
          </View>
        ))}
      </View>

      {calendar && (
        <CalendarCard
          withTime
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
  panel: { borderWidth: 1, borderRadius: 32, padding: 16, gap: 20 },
  hero: { alignItems: 'center' },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  dateText: { fontSize: 14, fontFamily: fonts.medium },
  clock: {
    marginTop: 20,
    fontSize: 64,
    fontFamily: fonts.medium,
    fontVariant: ['tabular-nums'],
    letterSpacing: -1.5,
  },
  period: { fontSize: 26, letterSpacing: 0 },
  heroCity: { marginTop: 12, fontSize: 18, fontFamily: fonts.medium, textAlign: 'center' },
  base: { marginTop: 8, fontSize: 14, fontFamily: fonts.regular, textAlign: 'center' },
  choices: { flexDirection: 'row', gap: 12, marginTop: 24, marginBottom: 16 },
  label: {
    fontSize: 12,
    fontFamily: fonts.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  intro: { gap: 8, marginTop: 8 },
  title: { fontSize: 30, fontFamily: fonts.medium, letterSpacing: -0.7 },
  body: { fontSize: 14, lineHeight: 22, fontFamily: fonts.regular },
  count: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  field: { gap: 8 },
  select: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  selectText: { flex: 1, fontSize: 14, fontFamily: fonts.medium },
  cards: { borderTopWidth: 1, paddingTop: 24, gap: 24 },
  cardTitle: { fontSize: 14, fontFamily: fonts.medium, marginBottom: 4 },
});
