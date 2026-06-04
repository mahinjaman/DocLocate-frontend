import type { AppLanguage } from '../i18n';
import type { LocalizedString } from '../types/clinic';

/**
 * Resolves a bilingual value to the active language, gracefully
 * falling back to the other language if one side is empty.
 */
export function pickLocalized(
  value: LocalizedString | undefined,
  language: AppLanguage,
): string {
  if (!value) {
    return '';
  }
  const primary = value[language]?.trim();
  if (primary) {
    return primary;
  }
  const fallback = language === 'en' ? value.ar : value.en;
  return fallback?.trim() ?? '';
}
