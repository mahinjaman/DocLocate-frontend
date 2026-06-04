import { useCallback } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Link,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import { useTranslation } from 'react-i18next';
import { Navbar } from '../components/Navbar';
import { Gallery } from '../components/clinic-detail/Gallery';
import { ServiceList } from '../components/clinic-detail/ServiceList';
import { OpeningHoursTable } from '../components/clinic-detail/OpeningHoursTable';
import { TeamSection } from '../components/clinic-detail/TeamSection';
import { ReviewsSection } from '../components/clinic-detail/ReviewsSection';
import { LocationMap } from '../components/clinic-detail/LocationMap';
import { BookingCard } from '../components/clinic-detail/BookingCard';
import { Footer } from '../components/Footer';
import { useClinic } from '../hooks/useClinics';
import { useLanguage } from '../hooks/useLanguage';
import { pickLocalized } from '../utils/localized';
import { openStatusToday } from '../utils/scheduling';

/**
 * Single clinic ("venue") page, modelled on Fresha's detail layout:
 * a photo gallery and content column on the left, with a sticky booking
 * card on the right and a full multi-step booking flow.
 */
export function ClinicDetailPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { data: clinic, isLoading, isError, refetch } = useClinic(id);

  // Booking happens on a dedicated page; an optional ?service= preselects one.
  const goToBooking = useCallback(
    (serviceIndex: number | null = null) => {
      const query = serviceIndex !== null ? `?service=${serviceIndex}` : '';
      navigate(`/clinics/${id}/booking${query}`);
    },
    [navigate, id],
  );

  const status = clinic ? openStatusToday(clinic.openingHours) : null;

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Button
          component={RouterLink}
          to="/"
          startIcon={<ArrowBackRoundedIcon />}
          color="inherit"
          sx={{ mb: 2 }}
        >
          {t('detail.back')}
        </Button>

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress />
          </Box>
        )}

        {isError && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => void refetch()}>
                {t('common.retry')}
              </Button>
            }
          >
            {t('common.notFound')}
          </Alert>
        )}

        {clinic && (
          <>
            <Stack spacing={3}>
              <Gallery
                coverImage={clinic.coverImage}
                gallery={clinic.gallery}
                alt={pickLocalized(clinic.name, language)}
              />

              <Grid container spacing={4}>
                {/* Main content */}
                <Grid size={{ xs: 12, md: 8 }}>
                  <Stack spacing={3}>
                    <Box>
                      <Breadcrumbs sx={{ mb: 1 }}>
                        <Link component={RouterLink} to="/" underline="hover" color="text.secondary">
                          {t('nav.home')}
                        </Link>
                        <Typography color="text.secondary">
                          {pickLocalized(clinic.category?.name, language)}
                        </Typography>
                      </Breadcrumbs>

                      <Typography variant="h3" sx={{ mb: 1.5 }}>
                        {pickLocalized(clinic.name, language)}
                      </Typography>

                      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <StarRoundedIcon sx={{ fontSize: 20, color: 'secondary.main' }} />
                          <Typography variant="body1" sx={{ fontWeight: 700 }}>
                            {clinic.rating.toFixed(1)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            ({clinic.reviewsCount.toLocaleString()}{' '}
                            {t('clinics.reviews', { count: clinic.reviewsCount })})
                          </Typography>
                        </Stack>

                        {status && (
                          <Chip
                            size="small"
                            icon={<ScheduleRoundedIcon />}
                            color={status.open ? 'success' : 'default'}
                            variant={status.open ? 'filled' : 'outlined'}
                            label={
                              status.open
                                ? t('status.openUntil', { time: status.until })
                                : t('status.closedToday')
                            }
                          />
                        )}

                        <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                          <PlaceOutlinedIcon sx={{ fontSize: 18 }} />
                          <Typography variant="body2">
                            {pickLocalized(clinic.address, language)}
                          </Typography>
                        </Stack>
                      </Stack>
                    </Box>

                    {/* Services */}
                    {clinic.services.length > 0 && (
                      <Box>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ mb: 1 }}
                        >
                          <Typography variant="h5">{t('detail.services')}</Typography>
                          <Button
                            onClick={() => goToBooking(null)}
                            endIcon={<ArrowForwardRoundedIcon />}
                            sx={{ fontWeight: 700 }}
                          >
                            {t('detail.seeAllServices')}
                          </Button>
                        </Stack>
                        <ServiceList
                          services={clinic.services}
                          currency={clinic.currency}
                          onBook={(index) => goToBooking(index)}
                        />
                      </Box>
                    )}

                    <Divider />

                    {/* About */}
                    <Box>
                      <Typography variant="h5" sx={{ mb: 1 }}>
                        {t('detail.about')}
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                        {pickLocalized(clinic.description, language)}
                      </Typography>
                    </Box>

                    {/* Team */}
                    {clinic.team.length > 0 && (
                      <Box>
                        <Typography variant="h5" sx={{ mb: 1.5 }}>
                          {t('detail.team')}
                        </Typography>
                        <TeamSection clinicId={clinic.id} team={clinic.team} />
                      </Box>
                    )}

                    {/* Opening hours */}
                    {clinic.openingHours.length > 0 && (
                      <Box>
                        <Typography variant="h5" sx={{ mb: 1.5 }}>
                          {t('detail.openingHours')}
                        </Typography>
                        <Card>
                          <CardContent>
                            <OpeningHoursTable hours={clinic.openingHours} />
                          </CardContent>
                        </Card>
                      </Box>
                    )}

                    {/* Reviews */}
                    <ReviewsSection
                      clinicId={clinic.id}
                      rating={clinic.rating}
                      reviewsCount={clinic.reviewsCount}
                    />

                    {/* Location map */}
                    <Box>
                      <Typography variant="h5" sx={{ mb: 1.5 }}>
                        {t('detail.location')}
                      </Typography>
                      <LocationMap
                        coordinates={clinic.coordinates}
                        address={`${pickLocalized(clinic.address, language)}, ${pickLocalized(
                          clinic.city,
                          language,
                        )}`}
                        mapUrl={clinic.links.mapUrl}
                      />
                    </Box>
                  </Stack>
                </Grid>

                {/* Sticky booking sidebar */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <Box id="booking-card">
                    <BookingCard clinic={clinic} onBook={() => goToBooking(null)} />
                  </Box>
                </Grid>
              </Grid>
            </Stack>

            {/* Mobile sticky "Book now" bar */}
            {clinic.services.length > 0 && (
              <Box
                sx={{
                  position: 'fixed',
                  bottom: 0,
                  insetInline: 0,
                  p: 2,
                  bgcolor: 'background.paper',
                  borderTop: '1px solid',
                  borderColor: 'divider',
                  display: { xs: 'block', md: 'none' },
                  zIndex: (theme) => theme.zIndex.appBar,
                }}
              >
                <Button variant="contained" size="large" fullWidth onClick={() => goToBooking(null)}>
                  {t('detail.book')}
                </Button>
              </Box>
            )}
          </>
        )}
      </Container>

      <Footer />
      {/* Spacer so the mobile sticky Book bar never covers the footer */}
      <Box sx={{ height: 72, display: { xs: 'block', md: 'none' } }} />
    </Box>
  );
}
