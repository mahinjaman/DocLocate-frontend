import { Box, Chip, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';
import { pickLocalized } from '../utils/localized';
import type { Category } from '../types/clinic';

interface CategoryStripProps {
  categories: Category[];
  activeSlug?: string;
  onSelect: (slug: string) => void;
}

/**
 * Horizontal, scrollable row of category filter pills (Fresha-style),
 * with an "All" pill that clears the active category.
 */
export function CategoryStrip({ categories, activeSlug, onSelect }: CategoryStripProps): JSX.Element {
  const { t } = useTranslation();
  const { language } = useLanguage();

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 1.5 }}>
        {t('categories.title')}
      </Typography>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          overflowX: 'auto',
          pb: 1,
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 3 },
        }}
      >
        <Chip
          label={t('hero.allCategories')}
          onClick={() => onSelect('')}
          color={!activeSlug ? 'primary' : 'default'}
          variant={!activeSlug ? 'filled' : 'outlined'}
          sx={{
            px: 1.5,
            py: 2.25,
            borderRadius: 999,
            fontSize: '0.9rem',
            flexShrink: 0,
            transition: 'transform 150ms ease',
            '&:hover': { transform: 'translateY(-2px)' },
          }}
        />
        {categories.map((category) => (
          <Chip
            key={category.id}
            label={pickLocalized(category.name, language)}
            onClick={() => onSelect(category.slug)}
            color={activeSlug === category.slug ? 'primary' : 'default'}
            variant={activeSlug === category.slug ? 'filled' : 'outlined'}
            sx={{
              px: 1.5,
              py: 2.25,
              borderRadius: 999,
              fontSize: '0.9rem',
              flexShrink: 0,
              transition: 'transform 150ms ease',
              '&:hover': { transform: 'translateY(-2px)' },
            }}
          />
        ))}
      </Stack>
    </Box>
  );
}
