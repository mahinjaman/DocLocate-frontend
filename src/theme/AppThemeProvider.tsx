import { useEffect, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CacheProvider } from '@emotion/react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { LANGUAGE_DIRECTION, resolveLanguage } from '../i18n';
import { createAppTheme } from './createAppTheme';
import { getEmotionCache } from './emotionCache';

interface AppThemeProviderProps {
  children: ReactNode;
}

/**
 * Watches the active i18n language and, on every change:
 *   1. Rebuilds the MUI theme (direction + typography).
 *   2. Swaps the Emotion cache so RTL styles are applied.
 *   3. Syncs the document `dir` and `lang` attributes.
 */
export function AppThemeProvider({ children }: AppThemeProviderProps): JSX.Element {
  const { i18n } = useTranslation();
  const language = resolveLanguage(i18n.language);
  const direction = LANGUAGE_DIRECTION[language];

  const theme = useMemo(() => createAppTheme(language), [language]);
  const cache = useMemo(() => getEmotionCache(direction), [direction]);

  useEffect(() => {
    document.documentElement.setAttribute('dir', direction);
    document.documentElement.setAttribute('lang', language);
  }, [direction, language]);

  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </CacheProvider>
  );
}
