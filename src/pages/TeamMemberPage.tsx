import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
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
  Rating,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import WorkHistoryRoundedIcon from '@mui/icons-material/WorkHistoryRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { useTranslation } from 'react-i18next';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useClinic } from '../hooks/useClinics';
import { useLanguage } from '../hooks/useLanguage';
import { pickLocalized } from '../utils/localized';

/**
 * Detail page for a single team member, addressed by their index within the
 * clinic's team array: /clinics/:clinicId/team/:index.
 */
export function TeamMemberPage(): JSX.Element {
  const { clinicId, index } = useParams<{ clinicId: string; index: string }>();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { data: clinic, isLoading, isError } = useClinic(clinicId);

  const memberIndex = Number.parseInt(index ?? '', 10);
  const member =
    clinic && Number.isInteger(memberIndex) ? clinic.team[memberIndex] : undefined;

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Navbar />

      <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
        <Button
          component={RouterLink}
          to={clinicId ? `/clinics/${clinicId}` : '/'}
          startIcon={<ArrowBackRoundedIcon />}
          color="inherit"
          sx={{ mb: 2 }}
        >
          {t('member.backToClinic')}
        </Button>

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress />
          </Box>
        )}

        {(isError || (clinic && !member)) && (
          <Alert severity="error">{t('member.notFound')}</Alert>
        )}

        {clinic && member && (
          <Stack spacing={3}>
            <Breadcrumbs>
              <Link component={RouterLink} to="/" underline="hover" color="text.secondary">
                {t('nav.home')}
              </Link>
              <Link
                component={RouterLink}
                to={`/clinics/${clinic.id}`}
                underline="hover"
                color="text.secondary"
              >
                {pickLocalized(clinic.name, language)}
              </Link>
              <Typography color="text.secondary">{member.name}</Typography>
            </Breadcrumbs>

            {/* Hero header */}
            <Card>
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="center">
                  <Avatar
                    src={member.avatar}
                    alt={member.name}
                    sx={{ width: 120, height: 120, boxShadow: '0 8px 24px rgba(17,20,26,0.12)' }}
                  />
                  <Box sx={{ textAlign: { xs: 'center', sm: 'start' } }}>
                    <Typography variant="h4">{member.name}</Typography>
                    <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 1 }}>
                      {pickLocalized(member.title, language)}
                    </Typography>
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      justifyContent={{ xs: 'center', sm: 'flex-start' }}
                    >
                      <StarRoundedIcon sx={{ color: 'secondary.main' }} />
                      <Typography variant="body1" sx={{ fontWeight: 700 }}>
                        {member.rating.toFixed(1)}
                      </Typography>
                      <Rating value={member.rating} precision={0.1} readOnly size="small" />
                    </Stack>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            <Grid container spacing={3}>
              {/* Left: about + specialties */}
              <Grid size={{ xs: 12, md: 8 }}>
                <Stack spacing={3}>
                  {member.bio && pickLocalized(member.bio, language) && (
                    <Box>
                      <Typography variant="h6" sx={{ mb: 1 }}>
                        {t('member.about')}
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                        {pickLocalized(member.bio, language)}
                      </Typography>
                    </Box>
                  )}

                  {member.specialties.length > 0 && (
                    <Box>
                      <Typography variant="h6" sx={{ mb: 1.5 }}>
                        {t('member.specialties')}
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {member.specialties.map((specialty) => (
                          <Chip key={specialty} label={specialty} variant="outlined" />
                        ))}
                      </Stack>
                    </Box>
                  )}
                </Stack>
              </Grid>

              {/* Right: facts + clinic + CTA */}
              <Grid size={{ xs: 12, md: 4 }}>
                <Card>
                  <CardContent>
                    <Stack spacing={2}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <WorkHistoryRoundedIcon color="action" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            {t('member.experience')}
                          </Typography>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            {t('member.years', { count: member.experienceYears })}
                          </Typography>
                        </Box>
                      </Stack>

                      <Divider />

                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {t('member.worksAt')}
                        </Typography>
                        <Link
                          component={RouterLink}
                          to={`/clinics/${clinic.id}`}
                          underline="hover"
                          sx={{ display: 'block', fontWeight: 700, color: 'text.primary' }}
                        >
                          {pickLocalized(clinic.name, language)}
                        </Link>
                        <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                          <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
                          <Typography variant="body2">
                            {pickLocalized(clinic.city, language)}
                          </Typography>
                        </Stack>
                      </Box>

                      <Button
                        component={RouterLink}
                        to={`/clinics/${clinic.id}`}
                        variant="contained"
                        size="large"
                        fullWidth
                      >
                        {t('member.bookWith')}
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Stack>
        )}
      </Container>

      <Footer />
    </Box>
  );
}
