import type { OpeningHours, Weekday } from '../types/clinic';

const WEEKDAY_BY_INDEX: Weekday[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

/** Returns the Weekday key for a YYYY-MM-DD date string. */
export function weekdayOf(dateIso: string): Weekday {
  const date = new Date(`${dateIso}T00:00:00`);
  return WEEKDAY_BY_INDEX[date.getDay()];
}

/** Today's date as YYYY-MM-DD (local). */
export function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

/** A date N days from today as YYYY-MM-DD (local). */
export function dateFromToday(daysAhead: number): string {
  const now = new Date();
  now.setDate(now.getDate() + daysAhead);
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function toTimeLabel(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Generates bookable time slots for a given date from the clinic's opening
 * hours, at a fixed interval. Returns an empty array when the venue is closed.
 */
export function generateTimeSlots(
  hours: OpeningHours[],
  dateIso: string,
  intervalMinutes = 30,
): string[] {
  const day = weekdayOf(dateIso);
  const entry = hours.find((h) => h.day === day);
  if (!entry || entry.closed) {
    return [];
  }

  let start = toMinutes(entry.open);
  // A close time of "00:00" means midnight (end of day).
  const end = entry.close === '00:00' ? 24 * 60 : toMinutes(entry.close);
  if (end <= start) {
    return [];
  }

  const slots: string[] = [];
  // Leave room for at least one interval before close.
  for (; start + intervalMinutes <= end; start += intervalMinutes) {
    slots.push(toTimeLabel(start));
  }
  return slots;
}

/**
 * Returns the human "Open until HH:mm" / closed status for today,
 * or null when no hours are configured.
 */
export function openStatusToday(hours: OpeningHours[]): { open: boolean; until?: string } | null {
  if (hours.length === 0) {
    return null;
  }
  const day = weekdayOf(todayIso());
  const entry = hours.find((h) => h.day === day);
  if (!entry || entry.closed) {
    return { open: false };
  }
  return { open: true, until: entry.close === '00:00' ? '00:00' : entry.close };
}
