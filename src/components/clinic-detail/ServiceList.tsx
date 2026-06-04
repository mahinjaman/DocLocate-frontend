import { useMemo, useState } from 'react';
import { Box, Button, Divider, Stack, Tab, Tabs, Typography } from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../hooks/useLanguage';
import { pickLocalized } from '../../utils/localized';
import { formatDuration, formatPrice } from '../../utils/format';
import { groupServices, type ServiceWithIndex } from '../../utils/serviceGroups';
import type { ClinicService } from '../../types/clinic';

interface ServiceListProps {
  services: ClinicService[];
  currency: string;
  onBook: (serviceIndex: number) => void;
}

/**
 * Price list with category tabs. When services span multiple categories, a
 * tab bar lets visitors filter by group; the active group's services render
 * below. Each row keeps its original index so booking stays accurate.
 */
export function ServiceList({ services, currency, onBook }: ServiceListProps): JSX.Element {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [tab, setTab] = useState(0);

  const groups = useMemo(() => groupServices(services), [services]);
  const showTabs = groups.length > 1;
  const safeTab = Math.min(tab, groups.length - 1);

  const items: ServiceWithIndex[] = showTabs
    ? groups[safeTab].items
    : services.map((service, index) => ({ service, index }));

  return (
    <Box>
      {showTabs && (
        <Tabs
          value={safeTab}
          onChange={(_e, value) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ mb: 1, '& .MuiTab-root': { fontWeight: 700, textTransform: 'none' } }}
        >
          {groups.map((group) => (
            <Tab
              key={group.key}
              label={pickLocalized(group.category ?? undefined, language) || t('detail.otherGroup')}
            />
          ))}
        </Tabs>
      )}

      <Stack divider={<Divider />} spacing={0}>
        {items.map(({ service, index }) => (
          <Stack
            key={index}
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
            sx={{ py: 2 }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {pickLocalized(service.name, language)}
              </Typography>
              <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                <AccessTimeRoundedIcon sx={{ fontSize: 16 }} />
                <Typography variant="body2">{formatDuration(service.durationMinutes)}</Typography>
              </Stack>
            </Box>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ flexShrink: 0 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {formatPrice(service.price, currency, language)}
              </Typography>
              <Button variant="outlined" color="primary" onClick={() => onBook(index)}>
                {t('detail.bookService')}
              </Button>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
