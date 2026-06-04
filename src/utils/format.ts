import type { AppLanguage } from '../i18n';
import type { OpeningHours, Weekday } from '../types/clinic';

/**
 * Formats a price with its currency code in a locale-aware way.
 * e.g. (250, 'SAR', 'en') -> "SAR 250".
 */
export function formatPrice(amount: number, currency: string, language: AppLanguage): string {
  try {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

/**
 * Formats a duration in minutes into a compact human label.
 * e.g. 90 -> "1h 30min", 45 -> "45min".
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}min`;
}

export const WEEKDAY_ORDER: Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

/**
 * Returns the lowest service price for a clinic, or null when there are none.
 */
export function minServicePrice(prices: number[]): number | null {
  if (prices.length === 0) {
    return null;
  }
  return Math.min(...prices);
}

/**
 * Sorts opening hours Monday→Sunday for stable display.
 */
export function sortOpeningHours(hours: OpeningHours[]): OpeningHours[] {
  return [...hours].sort(
    (a, b) => WEEKDAY_ORDER.indexOf(a.day) - WEEKDAY_ORDER.indexOf(b.day),
  );
}
