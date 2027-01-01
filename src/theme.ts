const light = {
  dark: false,
  bg: '#f7fbfc',
  card: '#ffffff',
  border: '#d8e5ef',
  text: '#10324a',
  muted: '#557287',
  accent: '#0f766e',
  accentSoft: '#e8f7f5',
  onAccent: '#ffffff',
  // Indexed by Level: asleep, awake, working.
  levels: ['#d5e0ea', '#9bd8cf', '#129384'],
  // Classic screen, same values as the website.
  panel: '#fdfefe',
  list: '#fbfcff',
  sub: '#668197',
  label: '#6b8799',
  activeRow: '#eef8f7',
  activeBorder: '#bfe6df',
  dayBg: '#e8f9f0',
  day: '#14985a',
  nightBg: '#eaf1f9',
  night: '#557287',
};

export type Colors = typeof light;

const dark: Colors = {
  dark: true,
  bg: '#0a1b2b',
  card: '#0f2438',
  border: '#2e4f66',
  text: '#ecf9fd',
  muted: '#9ec1d2',
  accent: '#5eead4',
  accentSoft: '#14374d',
  onAccent: '#0a1b2b',
  levels: ['#29435a', '#2f7f7c', '#4fd8c6'],
  panel: '#0d2133',
  list: '#0a1b2b',
  sub: '#9ec1d2',
  label: '#7f9fb2',
  activeRow: '#14374d',
  activeBorder: '#3e6883',
  dayBg: '#103727',
  day: '#67e8a8',
  nightBg: '#17324a',
  night: '#9ec1d2',
};

export const themes = { light, dark };

export const fonts = { regular: 'DMSans-Regular', medium: 'DMSans-Medium' };
