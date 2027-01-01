import { dayDifference, formatDate, formatTime } from './time';
import { findTimezone } from './timezone-data';

/** Off until the website's /meet page is live: shared links would be 404. */
export const SHARE_ENABLED: boolean = false;

const SITE_URL = 'https://time-converter-woad-iota.vercel.app';

export function meetingText(zones: string[], ms: number, h24: boolean): string {
  return zones
    .map(z => {
      const { city, flag } = findTimezone(z);
      const diff = dayDifference(z, zones[0], ms);
      const day = diff ? ` (${diff > 0 ? '+' : ''}${diff})` : '';
      return `${formatTime(z, ms, h24)}${day} ${flag} ${city}`;
    })
    .join(zones.length === 2 ? ' = ' : '\n');
}

export function meetingMessage(zones: string[], ms: number, h24: boolean, lang: string): string {
  const z = encodeURIComponent(zones.join(','));
  const language = lang === 'en' ? '' : `&lang=${lang}`;
  return [
    formatDate(zones[0], ms, lang),
    meetingText(zones, ms, h24),
    `${SITE_URL}/meet?t=${Math.floor(ms / 60000)}&z=${z}${language}`,
  ].join('\n');
}
