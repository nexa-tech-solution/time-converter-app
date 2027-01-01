import { NativeModules, PermissionsAndroid, Platform } from 'react-native';

type TimeConverterNative = {
  /** locale comes from here because Hermes on iOS does not report the device language. */
  getConstants(): { state: string | null; locale: string };
  /** What the WebView version of the app kept in localStorage, as JSON. */
  readOldData(): Promise<string>;
  save(state: string): void;
  requestReview(): void;
  /** Resolves false when the user has notifications turned off. */
  scheduleReminder(at: number, title: string, body: string): Promise<boolean>;
};

export const native: TimeConverterNative = NativeModules.TimeConverterNative;

export async function scheduleReminder(at: number, title: string, body: string): Promise<boolean> {
  // iOS asks from the native side.
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  }
  return native.scheduleReminder(at, title, body);
}
