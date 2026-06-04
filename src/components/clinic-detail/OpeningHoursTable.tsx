import { Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { sortOpeningHours } from '../../utils/format';
import type { OpeningHours } from '../../types/clinic';

interface OpeningHoursTableProps {
  hours: OpeningHours[];
}

/**
 * Weekly opening-hours list, ordered Monday→Sunday, with closed days dimmed.
 */
export function OpeningHoursTable({ hours }: OpeningHoursTableProps): JSX.Element {
  const { t } = useTranslation();
  const ordered = sortOpeningHours(hours);

  return (
    <Stack spacing={1.25}>
      {ordered.map((entry) => (
        <Stack
          key={entry.day}
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {t(`days.${entry.day}`)}
          </Typography>
          {entry.closed ? (
            <Typography variant="body2" color="text.secondary">
              {t('detail.closed')}
            </Typography>
          ) : (
            <Typography variant="body2" sx={{ direction: 'ltr' }}>
              {entry.open} – {entry.close}
            </Typography>
          )}
        </Stack>
      ))}
    </Stack>
  );
}
