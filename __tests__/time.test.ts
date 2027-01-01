import {
  atMinutes,
  bestTime,
  dayDifference,
  formatOffset,
  formatTime,
  fromWallClock,
  groupLevel,
  minutesOfDay,
} from '../src/time';
import { toLang } from '../src/i18n';
import { TIMEZONES, findTimezone, matchesTimezone } from '../src/timezone-data';

const VN = 'Asia/Ho_Chi_Minh';
const NY = 'America/New_York';
const at = (iso: string) => Date.parse(iso);

test('every listed zone is valid, unique and has a flag', () => {
  for (const z of TIMEZONES) {
    expect(formatOffset(z.id, 0)).toMatch(/^UTC[+-]\d+(:\d\d)?$/);
    expect(z.country).toBeTruthy();
    expect(Array.from(z.flag)).toHaveLength(2);
  }
  expect(new Set(TIMEZONES.map(z => z.id)).size).toBe(TIMEZONES.length);
});

test('formats times, midnight and fractional offsets', () => {
  const t = at('2027-01-04T17:00:00Z');
  expect(formatTime(VN, t, true)).toBe('00:00');
  expect(formatTime(VN, t, false)).toBe('12:00 AM');
  expect(formatTime(NY, t, false)).toBe('12:00 PM');
  expect(formatOffset('Asia/Kathmandu', t)).toBe('UTC+5:45');
  expect(formatOffset('America/St_Johns', t)).toBe('UTC-3:30');
  expect(dayDifference(VN, NY, t)).toBe(1);
  expect(dayDifference(NY, VN, t)).toBe(-1);
});

test('wall clock conversion is right on both sides of a DST change', () => {
  // New York springs forward 2027-03-14 at 02:00 (07:00Z).
  expect(fromWallClock(NY, Date.UTC(2027, 2, 14, 1, 30))).toBe(at('2027-03-14T06:30:00Z'));
  expect(fromWallClock(NY, Date.UTC(2027, 2, 14, 3, 30))).toBe(at('2027-03-14T07:30:00Z'));
  const t = atMinutes(NY, at('2027-03-14T18:00:00Z'), 9 * 60);
  expect(t).toBe(at('2027-03-14T13:00:00Z'));
  expect(minutesOfDay(NY, t)).toBe(540);
});

test('bestTime finds shared working hours, and avoids sleep when it can', () => {
  const from = at('2027-01-04T00:00:00Z');
  const to = from + 86_400_000;
  // Paris opens at 09:00 = 15:00 in Vietnam.
  expect(bestTime([VN, 'Europe/Paris'], from, to)).toBe(at('2027-01-04T08:00:00Z'));
  expect(groupLevel([VN, NY], bestTime([VN, NY], from, to))).toBe(1);
  // Never returns a time that has already passed.
  const late = at('2027-01-04T10:10:00Z');
  expect(bestTime([VN, 'Europe/Paris'], late, to)).toBeGreaterThanOrEqual(late);
});

test('finds zones by alias, by other city, and names unknown ones', () => {
  expect(findTimezone('Asia/Saigon').city).toBe('Ho Chi Minh City');
  expect(findTimezone('America/Boise').city).toBe('Boise');
  const hit = (q: string) => TIMEZONES.filter(z => matchesTimezone(z, q)).map(z => z.id);
  expect(hit('hanoi')).toEqual([VN]);
  expect(hit('san francisco')).toEqual(['America/Los_Angeles']);
});

test('maps device locales to a supported language', () => {
  expect(['vi-VN', 'zh-Hans-CN', 'in-ID', 'pt-BR'].map(toLang)).toEqual(['vi', 'zh', 'id', 'en']);
});
