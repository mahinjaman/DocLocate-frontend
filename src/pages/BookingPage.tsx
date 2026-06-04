import { useEffect, useMemo, useRef, useState } from 'react';
import { Link as RouterLink, useParams, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { useTranslation } from 'react-i18next';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useClinic } from '../hooks/useClinics';
import { useLanguage } from '../hooks/useLanguage';
import { pickLocalized } from '../utils/localized';
import { formatDuration, formatPrice } from '../utils/format';
import { dateFromToday, generateTimeSlots, weekdayOf } from '../utils/scheduling';
import { groupServices } from '../utils/serviceGroups';
import { bookingsApi, type Booking } from '../api/bookings';
import type { AppLanguage } from '../i18n';
import type { ClinicService } from '../types/clinic';

const DAYS_AHEAD = 14;
const EMPTY_CUSTOMER = { name: '', phone: '', email: '', notes: '' };

/**
 * Dedicated full-page booking flow (Fresha-style "See all → booking" page):
 * service selection with a persistent cart sidebar, then date/time, details
 * and confirmation — all on one route: /clinics/:id/booking.
 */
export function BookingPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { data: clinic, isLoading, isError } = useClinic(id);

  const [activeStep, setActiveStep] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [date, setDate] = useState<string>(dateFromToday(0));
  const [time, setTime] = useState<string>('');
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Booking | null>(null);

  // Preselect a service passed via ?service=<index> (once, when clinic loads).
  const didInit = useRef(false);
  useEffect(() => {
    if (clinic && !didInit.current) {
      didInit.current = true;
      const raw = searchParams.get('service');
      const idx = raw !== null ? Number.parseInt(raw, 10) : NaN;
      if (Number.isInteger(idx) && idx >= 0 && idx < clinic.services.length) {
        setSelected([idx]);
      }
    }
  }, [clinic, searchParams]);

  const steps = [
    t('booking.stepServices'),
    t('booking.stepDateTime'),
    t('booking.stepDetails'),
    t('booking.stepConfirm'),
  ];

  const selectedServices = useMemo(
    () => (clinic ? selected.map((i) => clinic.services[i]).filter(Boolean) : []),
    [selected, clinic],
  );
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0);

  const slots = useMemo(
    () => (clinic ? generateTimeSlots(clinic.openingHours, date) : []),
    [clinic, date],
  );

  const dayOptions = useMemo(
    () =>
      Array.from({ length: DAYS_AHEAD }, (_, i) => {
        const iso = dateFromToday(i);
        return { iso, weekday: weekdayOf(iso), dayNum: iso.slice(8, 10) };
      }),
    [],
  );

  const toggle = (index: number): void =>
    setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]));

  const canProceed =
    (activeStep === 0 && selected.length > 0) ||
    (activeStep === 1 && Boolean(time)) ||
    (activeStep === 2 && customer.name.trim().length >= 2 && customer.phone.trim().length >= 5) ||
    activeStep === 3;

  const submit = async (): Promise<void> => {
    if (!clinic) {
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const booking = await bookingsApi.create({
        clinic: clinic.id,
        serviceIndexes: selected,
        customer: {
          name: customer.name.trim(),
          phone: customer.phone.trim(),
          email: customer.email.trim() || undefined,
        },
        date,
        time,
        notes: customer.notes.trim() || undefined,
      });
      setResult(booking);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  const primaryAction =
    activeStep < 3 ? (
      <Button
        variant="contained"
        size="large"
        fullWidth
        disabled={!canProceed}
        onClick={() => setActiveStep((s) => s + 1)}
      >
        {t('booking.continue')}
      </Button>
    ) : (
      <Button variant="contained" size="large" fullWidth disabled={submitting} onClick={() => void submit()}>
        {submitting ? t('booking.submitting') : t('booking.confirm')}
      </Button>
    );

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Button
          component={RouterLink}
          to={id ? `/clinics/${id}` : '/'}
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
        {isError && <Alert severity="error">{t('common.notFound')}</Alert>}

        {clinic && (
          <>
            <Typography variant="h3" sx={{ mb: 0.5 }}>
              {t('booking.title')}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {pickLocalized(clinic.name, language)}
            </Typography>

            {result ? (
              <SuccessView
                booking={result}
                clinicId={clinic.id}
                clinicName={pickLocalized(clinic.name, language)}
                language={language}
              />
            ) : (
              <>
                <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
                  {steps.map((label) => (
                    <Step key={label}>
                      <StepLabel>{label}</StepLabel>
                    </Step>
                  ))}
                </Stepper>

                {error && (
                  <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                  </Alert>
                )}

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 360px' }, gap: 4 }}>
                  {/* Main step content */}
                  <Box>
                    {activeStep === 0 && (
                      <ServiceSelectStep
                        services={clinic.services}
                        currency={clinic.currency}
                        selected={selected}
                        language={language}
                        onToggle={toggle}
                      />
                    )}

                    {activeStep === 1 && (
                      <Stack spacing={3}>
                        <Box>
                          <Typography variant="h6" sx={{ mb: 1.5 }}>
                            {t('booking.chooseDate')}
                          </Typography>
                          <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 1 }}>
                            {dayOptions.map((option) => (
                              <Button
                                key={option.iso}
                                onClick={() => {
                                  setDate(option.iso);
                                  setTime('');
                                }}
                                variant={option.iso === date ? 'contained' : 'outlined'}
                                sx={{ flexShrink: 0, flexDirection: 'column', minWidth: 68, py: 1, lineHeight: 1.2 }}
                              >
                                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                  {t(`days.${option.weekday}`).slice(0, 3)}
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                                  {option.dayNum}
                                </Typography>
                              </Button>
                            ))}
                          </Stack>
                        </Box>
                        <Box>
                          <Typography variant="h6" sx={{ mb: 1.5 }}>
                            {t('booking.chooseTime')}
                          </Typography>
                          {slots.length === 0 ? (
                            <Alert severity="info">{t('booking.noSlots')}</Alert>
                          ) : (
                            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))', gap: 1 }}>
                              {slots.map((slot) => (
                                <Button key={slot} onClick={() => setTime(slot)} variant={time === slot ? 'contained' : 'outlined'} sx={{ direction: 'ltr' }}>
                                  {slot}
                                </Button>
                              ))}
                            </Box>
                          )}
                        </Box>
                      </Stack>
                    )}

                    {activeStep === 2 && (
                      <Stack spacing={2} sx={{ maxWidth: 520 }}>
                        <Typography variant="h6">{t('booking.stepDetails')}</Typography>
                        <TextField label={t('booking.name')} value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} required fullWidth />
                        <TextField label={t('booking.phone')} value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} required fullWidth inputProps={{ dir: 'ltr' }} />
                        <TextField label={t('booking.email')} type="email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} fullWidth inputProps={{ dir: 'ltr' }} />
                        <TextField label={t('booking.notes')} placeholder={t('booking.notesPlaceholder')} value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} fullWidth multiline minRows={2} />
                      </Stack>
                    )}

                    {activeStep === 3 && (
                      <Card variant="outlined" sx={{ p: 3, maxWidth: 520 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                          {t('booking.summary')}
                        </Typography>
                        <Stack spacing={1}>
                          {selectedServices.map((service, index) => (
                            <Stack key={index} direction="row" justifyContent="space-between">
                              <Typography variant="body2">{pickLocalized(service.name, language)}</Typography>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {formatPrice(service.price, clinic.currency, language)}
                              </Typography>
                            </Stack>
                          ))}
                          <Divider sx={{ my: 1 }} />
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2" color="text.secondary">
                              {new Intl.DateTimeFormat(language === 'ar' ? 'ar' : 'en', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(`${date}T00:00:00`))}
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, direction: 'ltr' }}>
                              {time}
                            </Typography>
                          </Stack>
                        </Stack>
                      </Card>
                    )}

                    {activeStep > 0 && (
                      <Button onClick={() => setActiveStep((s) => Math.max(0, s - 1))} color="inherit" sx={{ mt: 3 }}>
                        {t('booking.back')}
                      </Button>
                    )}
                  </Box>

                  {/* Sticky cart sidebar */}
                  <Box>
                    <Card sx={{ position: { md: 'sticky' }, top: { md: 24 } }}>
                      <CardContent>
                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                          <Avatar variant="rounded" src={clinic.coverImage} sx={{ width: 48, height: 48 }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
                              {pickLocalized(clinic.name, language)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {pickLocalized(clinic.city, language)}
                            </Typography>
                          </Box>
                        </Stack>

                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                          {t('booking.yourBooking')}
                        </Typography>

                        {selectedServices.length === 0 ? (
                          <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                            {t('booking.emptyCart')}
                          </Typography>
                        ) : (
                          <Stack spacing={1} divider={<Divider />}>
                            {selected.map((serviceIndex) => {
                              const service = clinic.services[serviceIndex];
                              if (!service) {
                                return null;
                              }
                              return (
                                <Stack key={serviceIndex} direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                                  <Box sx={{ minWidth: 0 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                                      {pickLocalized(service.name, language)}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {formatDuration(service.durationMinutes)}
                                    </Typography>
                                  </Box>
                                  <Stack direction="row" spacing={0.5} alignItems="center">
                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                      {formatPrice(service.price, clinic.currency, language)}
                                    </Typography>
                                    {activeStep === 0 && (
                                      <IconButton size="small" onClick={() => toggle(serviceIndex)}>
                                        <CloseRoundedIcon sx={{ fontSize: 16 }} />
                                      </IconButton>
                                    )}
                                  </Stack>
                                </Stack>
                              );
                            })}
                          </Stack>
                        )}

                        <Divider sx={{ my: 2 }} />
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                          <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                            <AccessTimeRoundedIcon sx={{ fontSize: 16 }} />
                            <Typography variant="body2">{formatDuration(totalDuration)}</Typography>
                          </Stack>
                          <Typography variant="h6" sx={{ fontWeight: 800 }}>
                            {formatPrice(totalPrice, clinic.currency, language)}
                          </Typography>
                        </Stack>

                        {primaryAction}
                      </CardContent>
                    </Card>
                  </Box>
                </Box>
              </>
            )}
          </>
        )}
      </Container>

      <Footer />
    </Box>
  );
}

/** Service selection with category tabs (Fresha-style). */
function ServiceSelectStep({
  services,
  currency,
  selected,
  language,
  onToggle,
}: {
  services: ClinicService[];
  currency: string;
  selected: number[];
  language: AppLanguage;
  onToggle: (index: number) => void;
}): JSX.Element {
  const { t } = useTranslation();
  const [tab, setTab] = useState(0);
  const groups = useMemo(() => groupServices(services), [services]);
  const showTabs = groups.length > 1;
  const safeTab = Math.min(tab, groups.length - 1);
  const items = showTabs
    ? groups[safeTab].items
    : services.map((service, index) => ({ service, index }));

  return (
    <Stack spacing={1.5}>
      <Typography variant="h6">{t('booking.selectServices')}</Typography>

      {showTabs && (
        <Tabs
          value={safeTab}
          onChange={(_e, value) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ '& .MuiTab-root': { fontWeight: 700, textTransform: 'none' } }}
        >
          {groups.map((group) => (
            <Tab
              key={group.key}
              label={pickLocalized(group.category ?? undefined, language) || t('detail.otherGroup')}
            />
          ))}
        </Tabs>
      )}

      {items.map(({ service, index }) => {
        const checked = selected.includes(index);
        return (
          <Card
            key={index}
            variant="outlined"
            onClick={() => onToggle(index)}
            sx={{
              p: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              cursor: 'pointer',
              borderColor: checked ? 'primary.main' : 'divider',
              bgcolor: checked ? 'action.hover' : 'transparent',
              transition: 'all 120ms ease',
            }}
          >
            <Checkbox checked={checked} sx={{ p: 0 }} />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {pickLocalized(service.name, language)}
              </Typography>
              <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                <AccessTimeRoundedIcon sx={{ fontSize: 15 }} />
                <Typography variant="caption">{formatDuration(service.durationMinutes)}</Typography>
              </Stack>
            </Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {formatPrice(service.price, currency, language)}
            </Typography>
          </Card>
        );
      })}
    </Stack>
  );
}

function SuccessView({
  booking,
  clinicId,
  clinicName,
  language,
}: {
  booking: Booking;
  clinicId: string;
  clinicName: string;
  language: 'en' | 'ar';
}): JSX.Element {
  const { t } = useTranslation();
  return (
    <Card variant="outlined" sx={{ maxWidth: 520, mx: 'auto', p: { xs: 3, md: 4 } }}>
      <Stack spacing={2} alignItems="center" textAlign="center">
        <CheckCircleRoundedIcon sx={{ fontSize: 72, color: 'success.main' }} />
        <Typography variant="h4">{t('booking.successTitle')}</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 380 }}>
          {t('booking.successBody')}
        </Typography>
        <Box sx={{ width: '100%', p: 2, borderRadius: 2, bgcolor: 'action.hover', textAlign: 'start' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {clinicName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {new Intl.DateTimeFormat(language === 'ar' ? 'ar' : 'en', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${booking.date}T00:00:00`))}{' '}
            · <Box component="span" sx={{ direction: 'ltr' }}>{booking.time}</Box>
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('booking.reference')}: {booking.id.slice(-8).toUpperCase()}
          </Typography>
        </Box>
        <Button component={RouterLink} to={`/clinics/${clinicId}`} variant="contained" size="large" fullWidth>
          {t('booking.done')}
        </Button>
      </Stack>
    </Card>
  );
}
