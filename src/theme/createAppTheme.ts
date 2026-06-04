import { createTheme, responsiveFontSizes, type Theme } from '@mui/material/styles';
import type { AppLanguage } from '../i18n';

/**
 * Fresha-inspired palette: near-black actions on a clean, near-white canvas,
 * with a warm amber accent reserved for ratings and promotions.
 */
const PALETTE = {
  ink: '#11141A',
  inkSoft: '#3A4047',
  accent: '#F5A623',
  background: '#FFFFFF',
  surface: '#F7F7F8',
  border: 'rgba(17, 20, 26, 0.10)',
  textPrimary: '#11141A',
  textSecondary: '#6B7280',
};

/**
 * Builds an MUI theme whose direction and typography align with the
 * active language. Arabic uses the Cairo typeface; English uses Inter.
 */
export function createAppTheme(language: AppLanguage): Theme {
  const direction = language === 'ar' ? 'rtl' : 'ltr';
  const fontFamily =
    language === 'ar'
      ? '"Cairo", "Segoe UI", system-ui, sans-serif'
      : '"Inter", "Segoe UI", system-ui, sans-serif';

  const theme = createTheme({
    direction,
    palette: {
      mode: 'light',
      primary: { main: PALETTE.ink, dark: '#000000', contrastText: '#FFFFFF' },
      secondary: { main: PALETTE.accent, contrastText: '#11141A' },
      background: { default: PALETTE.background, paper: PALETTE.background },
      text: { primary: PALETTE.textPrimary, secondary: PALETTE.textSecondary },
      divider: PALETTE.border,
    },
    shape: { borderRadius: 16 },
    typography: {
      fontFamily,
      h1: { fontWeight: 800, letterSpacing: '-0.03em' },
      h2: { fontWeight: 800, letterSpacing: '-0.02em' },
      h3: { fontWeight: 800, letterSpacing: '-0.02em' },
      h4: { fontWeight: 800, letterSpacing: '-0.01em' },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      subtitle1: { fontWeight: 600 },
      button: { fontWeight: 600, textTransform: 'none' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: PALETTE.background,
            textAlign: direction === 'rtl' ? 'right' : 'left',
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 10, paddingInline: 20, paddingBlock: 10 },
          containedPrimary: { '&:hover': { backgroundColor: '#000000' } },
          outlined: { borderColor: PALETTE.border },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            border: `1px solid ${PALETTE.border}`,
            borderRadius: 16,
            transition: 'box-shadow 160ms ease, transform 160ms ease',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600, borderRadius: 8 },
          outlined: { borderColor: PALETTE.border },
        },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiAppBar: {
        styleOverrides: {
          root: { backgroundColor: PALETTE.background },
        },
      },
    },
  });

  return responsiveFontSizes(theme);
}
