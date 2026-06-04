import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGE_DIRECTION, resolveLanguage, type AppLanguage } from '../i18n';

interface UseLanguageResult {
  language: AppLanguage;
  direction: 'ltr' | 'rtl';
  isRtl: boolean;
  setLanguage: (next: AppLanguage) => void;
  toggleLanguage: () => void;
}

/**
 * Thin, typed wrapper over i18next for reading and switching language
 * with derived direction information.
 */
export function useLanguage(): UseLanguageResult {
  const { i18n } = useTranslation();
  const language = resolveLanguage(i18n.language);
  const direction = LANGUAGE_DIRECTION[language];

  const setLanguage = useCallback(
    (next: AppLanguage) => {
      void i18n.changeLanguage(next);
    },
    [i18n],
  );

  const toggleLanguage = useCallback(() => {
    void i18n.changeLanguage(language === 'en' ? 'ar' : 'en');
  }, [i18n, language]);

  return {
    language,
    direction,
    isRtl: direction === 'rtl',
    setLanguage,
    toggleLanguage,
  };
}
