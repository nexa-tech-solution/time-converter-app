import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import type { ClassicText } from './classic-text';
import { LANGUAGES, type Lang, type Messages } from './i18n';
import { langOf, type Prefs } from './prefs';
import { fonts, type Colors } from './theme';
import { Button, Icon, Sheet, icons } from './ui';

type Props = {
  prefs: Prefs;
  update: (next: Partial<Prefs>) => void;
  t: Messages;
  c: ClassicText;
  colors: Colors;
};

export function Header({ prefs, update, t, c, colors }: Props) {
  const [choosing, setChoosing] = useState(false);
  const lang = langOf(prefs);

  return (
    <View style={[styles.card, { backgroundColor: colors.panel, borderColor: colors.border }]}>
      <View style={styles.brand}>
        <Image source={require('./assets/logo.png')} style={styles.logo} />
        <Text style={[styles.name, { color: colors.text }]}>Time Converter</Text>
      </View>
      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${c.language}: ${LANGUAGES[lang]}`}
          onPress={() => setChoosing(true)}
          style={[styles.select, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.selectText, { color: colors.text }]}>{LANGUAGES[lang]}</Text>
          <Icon source={icons.select} color={colors.label} />
        </Pressable>
        <Button
          icon={icons.clock}
          title={prefs.h24 ? '24h' : '12h'}
          colors={colors}
          onPress={() => update({ h24: !prefs.h24 })}
        />
        <Button
          icon={colors.dark ? icons.sun : icons.moon}
          label={c.toggleTheme}
          colors={colors}
          onPress={() => update({ theme: colors.dark ? 'light' : 'dark' })}
        />
      </View>

      {choosing && (
        <Sheet title={c.language} done={t.done} colors={colors} onClose={() => setChoosing(false)}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.languages}>
            {(Object.keys(LANGUAGES) as Lang[]).map(code => (
              <Button
                key={code}
                title={LANGUAGES[code]}
                selected={code === lang}
                colors={colors}
                onPress={() => {
                  update({ lang: code });
                  setChoosing(false);
                }}
              />
            ))}
          </ScrollView>
        </Sheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 24, padding: 12, gap: 12 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 36, height: 36, borderRadius: 12 },
  name: { fontSize: 16, fontFamily: fonts.medium },
  controls: { flexDirection: 'row', gap: 8 },
  select: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: { fontSize: 13, fontFamily: fonts.medium },
  languages: { gap: 8 },
});
