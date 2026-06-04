import { useState, type FormEvent } from 'react';
import {
  Box,
  Button,
  Chip,
  Container,
  Divider,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';
import { pickLocalized } from '../utils/localized';
import type { Category } from '../types/clinic';

export interface HeroSearchValues {
  search: string;
  category: string;
}

interface HeroSearchProps {
  categories: Category[];
  onSearch: (values: HeroSearchValues) => void;
}

const STATS = [
  { value: '500+', key: 'hero.statClinics' },
  { value: '20k+', key: 'hero.statBookings' },
  { value: '4.8★', key: 'hero.statRating' },
];

/**
 * Premium hero banner: a soft tinted canvas with decorative blurred orbs,
 * a bold headline, an elevated search bar, and a trust-stats row.
 */
export function HeroSearch({ categories, onSearch }: HeroSearchProps): JSX.Element {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSearch({ search: search.trim(), category });
  };

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        background:
          'radial-gradient(120% 120% at 0% 0%, #F2FBFA 0%, #FFFFFF 45%, #FFF8EC 100%)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Decorative blurred orbs */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          insetInlineEnd: '-8%',
          top: '-30%',
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14,124,123,0.16), transparent 70%)',
          filter: 'blur(8px)',
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          insetInlineStart: '-6%',
          bottom: '-40%',
          width: 360,
          height: 360,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245,166,35,0.16), transparent 70%)',
          filter: 'blur(8px)',
        }}
      />

      <Container maxWidth="md" sx={{ position: 'relative', py: { xs: 7, md: 11 } }}>
        <Stack spacing={3} alignItems="center" textAlign="center">
          <Chip
            icon={<AutoAwesomeRoundedIcon sx={{ fontSize: 16 }} />}
            label={t('hero.badge')}
            sx={{
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              fontWeight: 600,
              px: 0.5,
            }}
          />

          <Typography
            variant="h1"
            sx={{ fontSize: { xs: '2.25rem', sm: '3rem', md: '3.75rem' }, maxWidth: 760 }}
          >
            {t('hero.title')}
          </Typography>

          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ fontWeight: 400, maxWidth: 600 }}
          >
            {t('hero.subtitle')}
          </Typography>

          {/* Elevated search bar */}
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              mt: 1,
              width: '100%',
              maxWidth: 720,
              bgcolor: 'background.paper',
              borderRadius: { xs: 4, sm: 999 },
              p: { xs: 1.5, sm: 0.75 },
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 24px 60px rgba(17,20,26,0.10)',
            }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="stretch">
              <TextField
                fullWidth
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('hero.searchPlaceholder')}
                variant="standard"
                InputProps={{
                  disableUnderline: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ px: 1.5, py: { xs: 0.5, sm: 0 }, '& input': { py: 1 } }}
              />
              <Divider
                orientation="vertical"
                flexItem
                sx={{ display: { xs: 'none', sm: 'block' }, my: 1 }}
              />
              <TextField
                select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                variant="standard"
                InputProps={{
                  disableUnderline: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <PlaceOutlinedIcon color="action" fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: { sm: 190 }, px: 1.5, '& .MuiSelect-select': { py: 1 } }}
              >
                <MenuItem value="">{t('hero.allCategories')}</MenuItem>
                {categories.map((item) => (
                  <MenuItem key={item.id} value={item.slug}>
                    {pickLocalized(item.name, language)}
                  </MenuItem>
                ))}
              </TextField>
              <Button type="submit" variant="contained" size="large" sx={{ px: 4, borderRadius: 999 }}>
                {t('hero.searchButton')}
              </Button>
            </Stack>
          </Box>

          {/* Trust stats */}
          <Stack
            direction="row"
            spacing={{ xs: 3, sm: 5 }}
            divider={<Divider orientation="vertical" flexItem />}
            sx={{ mt: 2 }}
          >
            {STATS.map((stat) => (
              <Box key={stat.key} sx={{ textAlign: 'center' }}>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {stat.value}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {t(stat.key)}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
