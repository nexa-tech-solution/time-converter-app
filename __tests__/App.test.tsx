import { Alert, NativeModules, StyleSheet, Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { SHARE_ENABLED, meetingMessage } from '../src/share';

jest.mock('react-native-google-mobile-ads', () => ({
  BannerAd: () => null,
  BannerAdSize: {},
  TestIds: {},
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: 'SafeAreaProvider',
  SafeAreaView: 'SafeAreaView',
}));

const VN = 'Asia/Ho_Chi_Minh';
const save = jest.fn();
const requestReview = jest.fn();
const scheduleReminder = jest.fn().mockResolvedValue(true);
const readOldData = jest.fn();
let state: string | null;
NativeModules.TimeConverterNative = {
  getConstants: () => ({ state, locale: 'vi-VN' }),
  readOldData,
  save,
  scheduleReminder,
  requestReview,
};
// After the mock: App reads the native module when it loads.
const App = require('../App').default;

let app: ReactTestRenderer.ReactTestRenderer;
const press = (label: string) =>
  act(async () => {
    app.root
      .findAll(n => n.props.accessibilityLabel === label && n.props.onPress)[0]
      .props.onPress();
  });
const texts = () => app.root.findAllByType(Text).map(n => [n.props.children].flat(5).join(''));
const lastSaved = () => JSON.parse(save.mock.lastCall![0]);

const open = (saved: object | null) => {
  state = saved && JSON.stringify(saved);
  return act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
};
const SAVED = { home: VN, zones: ['Europe/Paris', 'Asia/Tokyo'], lang: 'en' };

beforeEach(() => {
  jest.useFakeTimers({ now: Date.parse('2027-01-04T01:00:00Z') });
});
afterEach(async () => {
  await act(async () => app.unmount());
  jest.useRealTimers();
});

test('opens in the classic look, with saved cities that the widgets also get', async () => {
  await open(SAVED);
  expect(texts()).toEqual(
    expect.arrayContaining(['08:00:00', '02:00:00', 'Time compare', '3 zones']),
  );
  expect(texts()).not.toContain('Share');
  expect(lastSaved().widget.map((w: { id: string }) => w.id)).toEqual([VN, ...SAVED.zones]);
});

test('keeps the settings of people who used the WebView version', async () => {
  readOldData.mockResolvedValueOnce(
    JSON.stringify({
      store: JSON.stringify({
        state: { targetTzs: ['Asia/Seoul', 'not/a-zone'], timeFormat: '12h', theme: 'dark' },
      }),
      language: null,
    }),
  );
  await open(null);
  expect(lastSaved()).toMatchObject({
    mode: 'classic',
    zones: ['Asia/Seoul'],
    h24: false,
    theme: 'dark',
    lang: 'en',
  });
});

test('a new user starts in the device language, even if the old data cannot be read', async () => {
  readOldData.mockRejectedValueOnce(new Error('no WebView'));
  await open(null);
  expect(texts()).toContain('So sánh thời gian');
});

test('planner: best time, then the reminder uses the picked time', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await open({ ...SAVED, zones: ['Europe/Paris'], opens: 2 });
  await press('Meeting planner');
  expect(lastSaved().mode).toBe('planner');
  await press('✨ Best time');
  expect(texts()).toEqual(expect.arrayContaining(['15:00', '09:00']));
  expect(texts().includes('Share')).toBe(SHARE_ENABLED);

  await press('Remind me');
  const t = Date.parse('2027-01-04T08:00:00Z');
  expect(scheduleReminder.mock.calls[0][0]).toBe(t - 15 * 60000);

  // The review prompt waits until the confirmation is closed, and shows once.
  expect(requestReview).not.toHaveBeenCalled();
  await act(async () => alert.mock.lastCall![2]![0].onPress!());
  expect(requestReview).toHaveBeenCalledTimes(1);
  expect(lastSaved().askedReview).toBe(true);
});

test('share message has every city and a link to the same moment', () => {
  const t = Date.parse('2027-01-04T08:00:00Z');
  const message = meetingMessage([VN, 'Europe/Paris'], t, true, 'en');
  expect(message).toContain('15:00 🇻🇳 Ho Chi Minh City = 09:00 🇫🇷 Paris');
  expect(message).toContain(`/meet?t=${t / 60000}&z=Asia%2FHo_Chi_Minh%2CEurope%2FParis`);
});

test('classic: drag reorders and remove saves', async () => {
  await open(SAVED);
  const handle = () =>
    app.root.findAll(
      n => n.props.accessibilityLabel === 'Drag country: Paris' && n.props.onResponderGrant,
    )[0].props;
  const at = (pageY: number) => ({ nativeEvent: { pageY } });
  await act(async () => handle().onResponderGrant(at(100)));
  await act(async () => handle().onResponderMove(at(170)));
  await act(async () => handle().onResponderRelease());
  expect(lastSaved().zones).toEqual(['Asia/Tokyo', 'Europe/Paris']);
  await press('Remove country: Paris');
  expect(lastSaved().zones).toEqual(['Asia/Tokyo']);
});

test('calendar: picks a day in another month and keeps the time', async () => {
  await open({ ...SAVED, zones: [] });
  await press('Calendar');
  await press('February');
  await press('Saturday, February 20, 2027');
  await press('+1 min');
  expect(texts()).toEqual(expect.arrayContaining(['Sat, Feb 20, 2027', '08:01:00']));
});

test('Vietnamese text uses a font that has its letters', async () => {
  const familyOf = (text: string) => {
    const node = app.root.findAllByType(Text).find(n => n.props.children === text)!;
    return StyleSheet.flatten(node.props.style).fontFamily;
  };
  await open({ ...SAVED, lang: 'vi' });
  expect(familyOf('Tìm giờ họp')).toMatch(/^BeVietnamPro/);
  await act(async () => app.unmount());
  await open({ ...SAVED, lang: 'en' });
  expect(familyOf('Meeting planner')).toMatch(/^DMSans/);
});
