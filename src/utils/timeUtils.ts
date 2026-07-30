import { LocalTimeDetails } from '../types';

/**
 * Parses a timezone string like "UTC+09:00", "UTC-05:00", "UTC+05:30", "UTC"
 * and returns the offset in minutes.
 */
export function parseUtcOffsetMinutes(timezoneStr: string): number {
  if (!timezoneStr || timezoneStr === 'UTC') return 0;
  
  // Match patterns like UTC+09:00, UTC-05:00, +09:00, -05:00, GMT+1
  const match = timezoneStr.match(/(?:UTC|GMT)?([+-])(\d{1,2})(?::?(\d{2}))?/i);
  if (!match) return 0;

  const sign = match[1] === '-' ? -1 : 1;
  const hours = parseInt(match[2], 10) || 0;
  const minutes = parseInt(match[3] || '0', 10) || 0;

  return sign * (hours * 60 + minutes);
}

/**
 * Calculates local time details given a timezone string or array of timezones.
 */
export function getLocalTimeForTimezone(timezones: string[] = ['UTC']): LocalTimeDetails {
  const primaryTimezone = timezones[0] || 'UTC';
  const offsetMinutes = parseUtcOffsetMinutes(primaryTimezone);

  const now = new Date();
  // UTC time in milliseconds
  const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
  // Target local time in milliseconds
  const targetMs = utcMs + (offsetMinutes * 60000);
  const targetDate = new Date(targetMs);

  const hours = targetDate.getHours();
  const isDaytime = hours >= 6 && hours < 19;

  // Format time (e.g. 02:45:12 PM)
  const timeString = targetDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  // Format date (e.g. Thursday, Jul 30, 2026)
  const dateString = targetDate.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const offsetHours = Math.floor(Math.abs(offsetMinutes) / 60);
  const remMinutes = Math.abs(offsetMinutes) % 60;
  const signStr = offsetMinutes >= 0 ? '+' : '-';
  const formattedOffset = `UTC${signStr}${String(offsetHours).padStart(2, '0')}:${String(remMinutes).padStart(2, '0')}`;

  return {
    timeString,
    dateString,
    timezoneLabel: `${primaryTimezone} (${formattedOffset})`,
    offsetHours,
    offsetMinutes: remMinutes,
    isDaytime,
  };
}

/**
 * Normalizes dial code string (e.g. idd.root = "+1", idd.suffixes = ["246", "268"])
 */
export function extractDialCode(idd?: { root?: string; suffixes?: string[] }): { dialCode: string; dialCodes: string[] } {
  if (!idd || !idd.root) {
    return { dialCode: 'N/A', dialCodes: [] };
  }
  const root = idd.root.trim();
  const suffixes = idd.suffixes || [];

  if (suffixes.length === 0) {
    return { dialCode: root, dialCodes: [root] };
  }

  if (suffixes.length === 1) {
    const full = `${root}${suffixes[0]}`;
    return { dialCode: full, dialCodes: [full] };
  }

  // If there are many suffixes (like +1 for US/Canada/Caribbean)
  const allCodes = suffixes.slice(0, 5).map(s => `${root}${s}`);
  return {
    dialCode: root,
    dialCodes: allCodes,
  };
}
