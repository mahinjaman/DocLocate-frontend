import { Box, Button, Card, Stack, Typography } from '@mui/material';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import DirectionsRoundedIcon from '@mui/icons-material/DirectionsRounded';
import { useTranslation } from 'react-i18next';
import type { Coordinates } from '../../types/clinic';

interface LocationMapProps {
  coordinates?: Coordinates;
  address: string;
  mapUrl?: string;
}

/**
 * Keyless embedded map (OpenStreetMap) centred on the clinic's coordinates,
 * with the address and a "Get directions" link. Falls back to an address-only
 * card when coordinates are missing.
 */
export function LocationMap({ coordinates, address, mapUrl }: LocationMapProps): JSX.Element {
  const { t } = useTranslation();

  const directionsHref =
    mapUrl ||
    (coordinates
      ? `https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}`
      : undefined);

  const embedSrc = coordinates
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${coordinates.lng - 0.008}%2C${
        coordinates.lat - 0.006
      }%2C${coordinates.lng + 0.008}%2C${coordinates.lat + 0.006}&layer=mapnik&marker=${
        coordinates.lat
      }%2C${coordinates.lng}`
    : null;

  return (
    <Card sx={{ overflow: 'hidden' }}>
      {embedSrc && (
        <Box
          component="iframe"
          title="map"
          src={embedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          sx={{ width: '100%', height: 280, border: 0, display: 'block' }}
        />
      )}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        sx={{ p: 2 }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <PlaceOutlinedIcon color="action" />
          <Typography variant="body2">{address}</Typography>
        </Stack>
        {directionsHref && (
          <Button
            component="a"
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            size="small"
            startIcon={<DirectionsRoundedIcon />}
            sx={{ alignSelf: { xs: 'flex-start', sm: 'auto' } }}
          >
            {t('detail.getDirections')}
          </Button>
        )}
      </Stack>
    </Card>
  );
}
