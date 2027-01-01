const MINUTE = 60_000;
const DAY = 86_400_000;

const formatters = new Map<string, Intl.DateTimeFormat>();

// Building an Intl formatter is slow in Hermes, so keep one per zone.
function formatterOf(tz: string): Intl.DateTimeFormat {
  let f = formatters.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour12: false,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    });
    formatters.set(tz, f);
  }
  return f;
}

export function offsetMinutes(tz: string, ms: number): number {
  const p: Record<string, number> = {};
  for (const { type, value } of formatterOf(tz).formatToParts(new Date(ms))) {
    p[type] = Number(value);
  }
  // Midnight can come back as hour 24.
  const local = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute);
  return Math.round((local - Math.floor(ms / MINUTE) * MINUTE) / MINUTE);
}

/** A Date whose UTC fields hold the wall clock in `tz`. */
export function wallClock(tz: string, ms: number): Date {
  return new Date(ms + offsetMinutes(tz, ms) * MINUTE);
}

/** Epoch ms for a wall clock in `tz`, given as a Date.UTC value. */
export function fromWallClock(tz: string, wall: number): number {
  const guess = wall - offsetMinutes(tz, wall) * MINUTE;
  // Second pass: the first offset can be from the other side of a DST change.
  return wall - offsetMinutes(tz, guess) * MINUTE;
}

export function minutesOfDay(tz: string, ms: number): number {
  const w = wallClock(tz, ms);
  return w.getUTCHours() * 60 + w.getUTCMinutes();
}

/** Same calendar day in `tz` as `ms`, at the given minute of the day. */
export function atMinutes(tz: string, ms: number, minutes: number): number {
  const day = Math.floor(wallClock(tz, ms).getTime() / DAY) * DAY;
  return fromWallClock(tz, day + minutes * MINUTE);
}

export function dayDifference(tz: string, from: string, ms: number): number {
  const day = (z: string) => Math.floor(wallClock(z, ms).getTime() / DAY);
  return day(tz) - day(from);
}

export function formatTime(tz: string, ms: number, h24: boolean): string {
  const w = wallClock(tz, ms);
  const h = w.getUTCHours();
  const m = String(w.getUTCMinutes()).padStart(2, '0');
  return h24
    ? `${String(h).padStart(2, '0')}:${m}`
    : `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "17:25:29" or "05:25:29 PM", as on the website. */
export function formatClock(tz: string, ms: number, h24: boolean): string {
  const w = wallClock(tz, ms);
  const h = w.getUTCHours();
  const [hh, mm, ss] = [h24 ? h : h % 12 || 12, w.getUTCMinutes(), w.getUTCSeconds()].map(n =>
    String(n).padStart(2, '0'),
  );
  return `${hh}:${mm}:${ss}${h24 ? '' : h < 12 ? ' AM' : ' PM'}`;
}

function dateFormat(options: Intl.DateTimeFormatOptions) {
  const cache = new Map<string, Intl.DateTimeFormat>();
  return (tz: string, ms: number, lang: string): string => {
    let f = cache.get(lang);
    if (!f) {
      f = new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...options });
      cache.set(lang, f);
    }
    return f.format(wallClock(tz, ms));
  };
}

/** "1 thg 1" */
export const formatDay = dateFormat({ day: 'numeric', month: 'short' });
/** "Th 6, 1 thg 1" */
export const formatDate = dateFormat({ weekday: 'short', day: 'numeric', month: 'short' });
/** "Th 6, 1 thg 1, 2027" */
export const formatFullDate = dateFormat({
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function formatOffset(tz: string, ms: number): string {
  const o = offsetMinutes(tz, ms);
  const abs = Math.abs(o);
  const min = abs % 60 ? `:${String(abs % 60).padStart(2, '0')}` : '';
  return `UTC${o < 0 ? '-' : '+'}${Math.floor(abs / 60)}${min}`;
}

/** 0 asleep, 1 awake, 2 working. */
export type Level = 0 | 1 | 2;

// shortcut: same 9-18 workday everywhere, weekends ignored; add settings if users ask.
export function levelAt(tz: string, ms: number): Level {
  const h = Math.floor(minutesOfDay(tz, ms) / 60);
  if (h >= 9 && h < 18) return 2;
  return h >= 22 || h < 7 ? 0 : 1;
}

/** Comfort of the least lucky participant. */
export function groupLevel(zones: string[], ms: number): Level {
  return Math.min(...zones.map(z => levelAt(z, ms))) as Level;
}

/** Best start for a one-hour meeting in [from, to): first protects the worst-off zone, then the total. */
export function bestTime(zones: string[], from: number, to: number): number {
  const step = 30 * MINUTE;
  let best = Math.ceil(from / step) * step;
  let bestScore = -1;
  for (let t = best; t < to; t += step) {
    const levels = zones.map(z => Math.min(levelAt(z, t), levelAt(z, t + 59 * MINUTE)));
    const score = Math.min(...levels) * 1000 + levels.reduce((a, b) => a + b, 0);
    if (score > bestScore) {
      best = t;
      bestScore = score;
    }
  }
  return best;
}
