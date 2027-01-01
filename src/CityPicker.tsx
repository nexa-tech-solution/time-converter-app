import { useState } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { Text, TextInput } from './Text';
import type { Messages } from './i18n';
import type { Colors } from './theme';
import { formatOffset } from './time';
import { TIMEZONES, matchesTimezone } from './timezone-data';
import { Sheet } from './ui';

type Props = {
  title: string;
  exclude: string[];
  now: number;
  t: Messages;
  colors: Colors;
  onSelect: (id: string) => void;
  onClose: () => void;
};

export function CityPicker({ title, exclude, now, t, colors, onSelect, onClose }: Props) {
  const [query, setQuery] = useState('');
  const data = TIMEZONES.filter(z => !exclude.includes(z.id) && matchesTimezone(z, query));

  return (
    <Sheet title={title} done={t.done} onClose={onClose} colors={colors}>
      <TextInput
        autoFocus
        autoCorrect={false}
        value={query}
        onChangeText={setQuery}
        placeholder={t.search}
        accessibilityLabel={t.search}
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.card },
        ]}
      />
      <FlatList
        data={data}
        showsVerticalScrollIndicator={false}
        keyExtractor={z => z.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.muted }]}>{t.noResult}</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => onSelect(item.id)}
            style={[styles.row, { borderColor: colors.border }]}
          >
            <Text style={styles.flag}>{item.flag}</Text>
            <Text style={[styles.city, { color: colors.text }]}>
              {item.city}
              <Text style={{ color: colors.muted }}>
                {' · '}
                {item.country}
                {item.also ? `\n${item.also}` : ''}
              </Text>
            </Text>
            <Text style={{ color: colors.muted }}>{formatOffset(item.id, now)}</Text>
          </Pressable>
        )}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  input: { height: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 16 },
  empty: { padding: 24, textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  flag: { fontSize: 22 },
  city: { flex: 1, fontSize: 15 },
});
