import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardActionArea, Chip, Stack, Typography } from '@mui/material';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';
import { pickLocalized } from '../utils/localized';
import { formatPrice, minServicePrice } from '../utils/format';
import type { Clinic } from '../types/clinic';

interface ClinicCardProps {
  clinic: Clinic;
}

/**
 * Fresha-style venue card: cover image with a rating pill and hover zoom,
 * name, location, category and a "from {price}" line. The whole card links
 * to the clinic detail page.
 */
export function ClinicCard({ clinic }: ClinicCardProps): JSX.Element {
  const { t } = useTranslation();
  const { language } = useLanguage();

  const name = pickLocalized(clinic.name, language);
  const city = pickLocalized(clinic.city, language);
  const address = pickLocalized(clinic.address, language);
  const categoryName = pickLocalized(clinic.category?.name, language);
  const promotionLabel = pickLocalized(clinic.promotionLabel, language);
  const fromPrice = minServicePrice(clinic.services.map((service) => service.price));

  return (
    <Card
      sx={{
        height: '100%',
        overflow: 'hidden',
        transition: 'box-shadow 200ms ease, transform 200ms ease',
        '&:hover': { boxShadow: '0 16px 40px rgba(17,20,26,0.12)', transform: 'translateY(-4px)' },
        '&:hover .clinic-cover': { transform: 'scale(1.07)' },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/clinics/${clinic.id}`}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      >
        {/* Cover */}
        <Box sx={{ position: 'relative', overflow: 'hidden', aspectRatio: '4 / 3' }}>
          <Box
            className="clinic-cover"
            component="img"
            src={clinic.coverImage}
            alt={name}
            loading="lazy"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 400ms ease',
            }}
          />
          {/* legibility gradient */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.18), transparent 38%)',
            }}
          />
          {clinic.isPromoted && (
            <Chip
              label={promotionLabel || t('clinics.promoted')}
              color="secondary"
              size="small"
              sx={{ position: 'absolute', top: 12, insetInlineStart: 12, fontWeight: 700 }}
            />
          )}
          {/* rating pill */}
          <Stack
            direction="row"
            spacing={0.4}
            alignItems="center"
            sx={{
              position: 'absolute',
              bottom: 12,
              insetInlineEnd: 12,
              bgcolor: 'background.paper',
              borderRadius: 999,
              px: 1,
              py: 0.4,
              boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
            }}
          >
            <StarRoundedIcon sx={{ fontSize: 16, color: 'secondary.main' }} />
            <Typography variant="caption" sx={{ fontWeight: 800 }}>
              {clinic.rating.toFixed(1)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              ({clinic.reviewsCount.toLocaleString()})
            </Typography>
          </Stack>
        </Box>

        {/* Body */}
        <Stack sx={{ p: 2, width: '100%', flexGrow: 1 }} spacing={0.75}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }} noWrap>
            {name}
          </Typography>

          <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
            <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
            <Typography variant="body2" noWrap>
              {address || city}
            </Typography>
          </Stack>

          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mt: 'auto', pt: 1 }}
          >
            {categoryName && <Chip label={categoryName} size="small" variant="outlined" />}
            {fromPrice !== null && (
              <Typography variant="body2" color="text.secondary">
                {t('clinics.from')}{' '}
                <Box component="span" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {formatPrice(fromPrice, clinic.currency, language)}
                </Box>
              </Typography>
            )}
          </Stack>
        </Stack>
      </CardActionArea>
    </Card>
  );
}
