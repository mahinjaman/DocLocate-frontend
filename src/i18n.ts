import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './locales/en.json';
import ar from './locales/ar.json';

export const SUPPORTED_LANGUAGES = ['en', 'ar'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_DIRECTION: Record<AppLanguage, 'ltr' | 'rtl'> = {
  en: 'ltr',
  ar: 'rtl',
};

export const resources = {
  en: { translation: en },
  ar: { translation: ar },
} as const;

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LANGUAGES,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'app.language',
    },
  });

/**
 * Narrows i18next's loose language string to a supported app language,
 * falling back to English for anything unrecognized.
 */
export function resolveLanguage(raw: string): AppLanguage {
  const base = raw.split('-')[0] as AppLanguage;
  return SUPPORTED_LANGUAGES.includes(base) ? base : 'en';
}

export default i18n;
