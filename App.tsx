import { memo, useEffect, useState } from 'react';
import { Platform, ScrollView, StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { VietnameseContext } from './src/Text';
import { CityPicker } from './src/CityPicker';
import { Classic } from './src/Classic';
import { CLASSIC_TEXT } from './src/classic-text';
import { Header } from './src/Header';
import { messagesFor } from './src/i18n';
import { native } from './src/native';
import { Planner } from './src/Planner';
import { homeOf, langOf, loadPrefs, savePrefs, type Prefs } from './src/prefs';
import type { ScreenProps } from './src/screen';
import { themes } from './src/theme';
import { Button } from './src/ui';

const adUnitId = __DEV__
  ? TestIds.ADAPTIVE_BANNER
  : Platform.OS === 'android'
  ? 'ca-app-pub-3012411444875177/8300847790'
  : 'ca-app-pub-3012411444875177/4083959080';

function App() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);

  useEffect(() => {
    loadPrefs().then(saved => setPrefs({ ...saved, opens: saved.opens + 1 }));
  }, []);
  useEffect(() => {
    if (prefs) savePrefs(prefs);
  }, [prefs]);

  if (!prefs) return null;
  return (
    <SafeAreaProvider>
      <Main prefs={prefs} update={next => setPrefs(p => p && { ...p, ...next })} />
    </SafeAreaProvider>
  );
}

/** Memoized: dragging the slider must not render the ad again. */
const Banner = memo(() => (
  <View style={styles.ad}>
    <BannerAd
      unitId={adUnitId}
      size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      onAdFailedToLoad={error => console.warn('Ad failed:', error)}
    />
  </View>
));

function Main({ prefs, update }: { prefs: Prefs; update: (next: Partial<Prefs>) => void }) {
  const systemDark = useColorScheme() === 'dark';
  const [picked, setPicked] = useState<number | null>(null);
  const [choosing, setChoosing] = useState<'home' | 'add' | null>(null);
  const [dragging, setDragging] = useState(false);

  const colors = themes[prefs.theme ?? (systemDark ? 'dark' : 'light')];
  const lang = langOf(prefs);
  const t = messagesFor(lang);
  const c = CLASSIC_TEXT[lang];
  const home = homeOf(prefs);
  const zones = prefs.zones.filter(z => z !== home);

  const screen: ScreenProps = {
    home,
    zones,
    setZones: next => update({ zones: next }),
    chooseCity: setChoosing,
    picked,
    setPicked,
    onDragging: setDragging,
    h24: prefs.h24,
    lang,
    t,
    c,
    colors,
  };

  const onSuccess = () => {
    if (prefs.opens < 3 || prefs.askedReview) return;
    update({ askedReview: true });
    native.requestReview();
  };

  return (
    <VietnameseContext.Provider value={lang === 'vi'}>
      <SafeAreaView
        // The ad sits on the bottom edge; on Android the navigation buttons would cover it.
        edges={Platform.OS === 'ios' ? ['top'] : ['top', 'bottom']}
        style={[styles.screen, { backgroundColor: colors.bg }]}
      >
        <StatusBar
          barStyle={colors.dark ? 'light-content' : 'dark-content'}
          // Android 14 and older paint it grey by default.
          backgroundColor={colors.bg}
        />
        <ScrollView
          scrollEnabled={!dragging}
          showsVerticalScrollIndicator={false}
          // SafeAreaView already adds the inset.
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={styles.content}
        >
          <Header prefs={prefs} update={update} t={t} c={c} colors={colors} />
          <View style={styles.modes}>
            {(['classic', 'planner'] as const).map(mode => (
              <View key={mode} style={styles.mode}>
                <Button
                  title={t[mode]}
                  selected={prefs.mode === mode}
                  colors={colors}
                  onPress={() => update({ mode })}
                />
              </View>
            ))}
          </View>
          {prefs.mode === 'classic' ? (
            <Classic {...screen} />
          ) : (
            <Planner {...screen} onSuccess={onSuccess} />
          )}
        </ScrollView>
        <Banner />

        {choosing && (
          <CityPicker
            title={choosing === 'home' ? c.homeCountry : c.addCountry}
            exclude={choosing === 'home' ? [home] : [home, ...zones]}
            now={Date.now()}
            t={t}
            colors={colors}
            onClose={() => setChoosing(null)}
            onSelect={id => {
              update(
                choosing === 'home'
                  ? { home: id, zones: zones.filter(z => z !== id) }
                  : { zones: [...zones, id] },
              );
              setChoosing(null);
            }}
          />
        )}
      </SafeAreaView>
    </VietnameseContext.Provider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 16 },
  modes: { flexDirection: 'row', gap: 8 },
  mode: { flex: 1 },
  ad: { minHeight: 60, alignItems: 'center', justifyContent: 'flex-end' },
});

export default App;
