import { useMemo, useState } from 'react';
import { Box, Container, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Navbar } from '../components/Navbar';
import { HeroSearch, type HeroSearchValues } from '../components/HeroSearch';
import { CategoryStrip } from '../components/CategoryStrip';
import { ClinicGrid } from '../components/ClinicGrid';
import { Footer } from '../components/Footer';
import { useCategories, useClinics, usePromotedClinics } from '../hooks/useClinics';
import type { ClinicQueryParams } from '../types/clinic';

/**
 * The public landing experience: hero search, category pills, a "Recommended"
 * (promoted) row, and the filtered clinic directory.
 */
export function HomePage(): JSX.Element {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<ClinicQueryParams>({ page: 1, limit: 12 });

  const categoriesQuery = useCategories();
  const promotedQuery = usePromotedClinics();
  const clinicsQuery = useClinics(filters);

  const handleSearch = (values: HeroSearchValues): void => {
    setFilters({
      page: 1,
      limit: 12,
      search: values.search || undefined,
      category: values.category || undefined,
    });
  };

  const handleCategorySelect = (slug: string): void => {
    setFilters((previous) => ({ ...previous, page: 1, category: slug || undefined }));
  };

  const resultCount = clinicsQuery.data?.meta?.total ?? clinicsQuery.data?.items.length ?? 0;
  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Navbar />
      <HeroSearch categories={categories} onSearch={handleSearch} />

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Stack spacing={6}>
          {/* Category pills */}
          <CategoryStrip
            categories={categories}
            activeSlug={filters.category}
            onSelect={handleCategorySelect}
          />

          {/* Recommended / promoted */}
          {(promotedQuery.data?.length ?? 0) > 0 && (
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h4">{t('offers.title')}</Typography>
                <Typography variant="body1" color="text.secondary">
                  {t('offers.subtitle')}
                </Typography>
              </Box>
              <ClinicGrid
                clinics={promotedQuery.data ?? []}
                isLoading={promotedQuery.isLoading}
                isError={promotedQuery.isError}
                onRetry={() => void promotedQuery.refetch()}
              />
            </Stack>
          )}

          {/* Directory */}
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ sm: 'baseline' }}
              spacing={1}
            >
              <Typography variant="h4">{t('clinics.title')}</Typography>
              <Typography variant="body2" color="text.secondary">
                {t('clinics.resultsCount', { count: resultCount })}
              </Typography>
            </Stack>

            <ClinicGrid
              clinics={clinicsQuery.data?.items ?? []}
              isLoading={clinicsQuery.isLoading}
              isError={clinicsQuery.isError}
              onRetry={() => void clinicsQuery.refetch()}
            />
          </Stack>
        </Stack>
      </Container>

      <Footer />
    </Box>
  );
}
