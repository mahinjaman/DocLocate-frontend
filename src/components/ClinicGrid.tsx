import { Alert, Box, Button, Card, Grid, Skeleton, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ClinicCard } from './ClinicCard';
import type { Clinic } from '../types/clinic';

interface ClinicGridProps {
  clinics: Clinic[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  skeletonCount?: number;
}

/** Placeholder card shown while clinics load. */
function ClinicCardSkeleton(): JSX.Element {
  return (
    <Card sx={{ height: '100%', overflow: 'hidden' }}>
      <Skeleton variant="rectangular" sx={{ width: '100%', aspectRatio: '4 / 3' }} />
      <Stack sx={{ p: 2 }} spacing={1}>
        <Skeleton width="70%" height={26} />
        <Skeleton width="45%" />
        <Stack direction="row" justifyContent="space-between" sx={{ pt: 0.5 }}>
          <Skeleton width={70} height={24} />
          <Skeleton width={60} />
        </Stack>
      </Stack>
    </Card>
  );
}

/**
 * Responsive grid wrapper handling the loading (skeletons), error and empty
 * states around the collection of clinic cards.
 */
export function ClinicGrid({
  clinics,
  isLoading,
  isError,
  onRetry,
  skeletonCount = 6,
}: ClinicGridProps): JSX.Element {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <Grid container spacing={3}>
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
            <ClinicCardSkeleton />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (isError) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={onRetry}>
            {t('common.retry')}
          </Button>
        }
      >
        {t('common.error')}
      </Alert>
    );
  }

  if (clinics.length === 0) {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          {t('clinics.empty')}
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={3}>
      {clinics.map((clinic) => (
        <Grid key={clinic.id} size={{ xs: 12, sm: 6, md: 4 }}>
          <ClinicCard clinic={clinic} />
        </Grid>
      ))}
    </Grid>
  );
}
