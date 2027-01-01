import { toLang, type Lang } from './i18n';
import { native } from './native';
import { TIMEZONES, findTimezone } from './timezone-data';

export type Prefs = {
  mode: 'classic' | 'planner';
  /** null follows the device time zone, so it stays right while travelling. */
  home: string | null;
  zones: string[];
  h24: boolean;
  lang: Lang | null;
  theme: 'light' | 'dark' | null;
  opens: number;
  askedReview: boolean;
};

const DEFAULTS: Prefs = {
  mode: 'classic',
  home: null,
  zones: ['America/New_York', 'Europe/London', 'Asia/Tokyo'],
  h24: true,
  lang: null,
  theme: null,
  opens: 0,
  askedReview: false,
};

export function homeOf(prefs: Prefs): string {
  return prefs.home ?? findTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone).id;
}

export function langOf(prefs: Prefs): Lang {
  return prefs.lang ?? toLang(native.getConstants().locale);
}

/** Settings of someone who used the WebView version, or null for a new user. */
export function fromOldData(json: string): Partial<Prefs> | null {
  const old = JSON.parse(json);
  if (!old.store) return null;
  const { targetTzs, timeFormat, theme } = JSON.parse(old.store).state;
  const ids = (Array.isArray(targetTzs) ? targetTzs : DEFAULTS.zones).map(z => findTimezone(z).id);
  return {
    zones: ids.filter(id => TIMEZONES.some(z => z.id === id)),
    h24: timeFormat !== '12h',
    theme: theme === 'dark' ? 'dark' : 'light',
    // The old app was in English until another language was chosen.
    lang: toLang(old.language ?? 'en'),
  };
}

export async function loadPrefs(): Promise<Prefs> {
  const { state } = native.getConstants();
  try {
    const saved = state
      ? JSON.parse(state)
      : fromOldData(
          await Promise.race([
            native.readOldData(),
            new Promise<string>(resolve => setTimeout(() => resolve('{}'), 4000)),
          ]),
        );
    return { ...DEFAULTS, ...saved };
  } catch {
    return DEFAULTS;
  }
}

export function savePrefs(prefs: Prefs): void {
  const home = homeOf(prefs);
  // Read by the home screen widgets, which cannot run this code.
  const widget = [home, ...prefs.zones.filter(z => z !== home)].map(z => {
    const { id, city, flag } = findTimezone(z);
    return { id, city, flag };
  });
  native.save(JSON.stringify({ ...prefs, widget }));
}
