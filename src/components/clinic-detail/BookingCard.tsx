import { Button, Card, CardContent, Divider, Stack, Typography } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import CallRoundedIcon from '@mui/icons-material/CallRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../hooks/useLanguage';
import { formatPrice, minServicePrice } from '../../utils/format';
import { buildTelLink, buildWhatsAppLink } from '../../utils/links';
import type { Clinic } from '../../types/clinic';

interface BookingCardProps {
  clinic: Clinic;
  onBook: () => void;
}

/**
 * Sticky booking summary shown alongside the clinic detail content.
 * Surfaces rating, the "from" price, and the available booking channels.
 */
export function BookingCard({ clinic, onBook }: BookingCardProps): JSX.Element {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const fromPrice = minServicePrice(clinic.services.map((service) => service.price));
  const hasServices = clinic.services.length > 0;

  return (
    <Card sx={{ position: { md: 'sticky' }, top: { md: 24 } }}>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <StarRoundedIcon sx={{ fontSize: 20, color: 'secondary.main' }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {clinic.rating.toFixed(1)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ({clinic.reviewsCount.toLocaleString()})
            </Typography>
          </Stack>

          {fromPrice !== null && (
            <Typography variant="body2" color="text.secondary">
              {t('clinics.from')}{' '}
              <Typography component="span" variant="h6" sx={{ fontWeight: 800 }}>
                {formatPrice(fromPrice, clinic.currency, language)}
              </Typography>
            </Typography>
          )}

          {hasServices && (
            <Button
              variant="contained"
              size="large"
              fullWidth
              startIcon={<EventAvailableRoundedIcon />}
              onClick={onBook}
            >
              {t('detail.book')}
            </Button>
          )}

          <Divider />

          <Stack spacing={1.25}>
            {clinic.links.whatsapp && (
              <Button
                component="a"
                href={buildWhatsAppLink(clinic.links.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                size="large"
                fullWidth
                color="success"
                startIcon={<WhatsAppIcon />}
              >
                {t('card.whatsapp')}
              </Button>
            )}
            {clinic.links.phone && (
              <Button
                component="a"
                href={buildTelLink(clinic.links.phone)}
                variant="outlined"
                size="large"
                fullWidth
                startIcon={<CallRoundedIcon />}
              >
                {t('card.call')}
              </Button>
            )}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
