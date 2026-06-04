import { Box, Container, Divider, Link, Stack, Typography } from '@mui/material';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import { useTranslation } from 'react-i18next';

/**
 * Site footer: brand blurb, a couple of link columns, and a legal bar.
 * Links are non-navigational placeholders for this directory MVP.
 */
export function Footer(): JSX.Element {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  const columns: { heading: string; links: string[] }[] = [
    { heading: t('footer.explore'), links: [t('nav.clinics'), t('offers.title'), t('categories.title')] },
    { heading: t('footer.company'), links: [t('footer.about'), t('footer.careers'), t('footer.contact')] },
    { heading: t('footer.help'), links: [t('footer.forClinics'), t('footer.terms'), t('footer.privacy')] },
  ];

  return (
    <Box component="footer" sx={{ mt: 8, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={{ xs: 4, md: 8 }}
          justifyContent="space-between"
        >
          {/* Brand */}
          <Box sx={{ maxWidth: 320 }}>
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 2,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <LocalHospitalRoundedIcon fontSize="small" />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {t('brand')}
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {t('footer.tagline')}
            </Typography>
          </Box>

          {/* Link columns */}
          <Stack direction="row" spacing={{ xs: 4, sm: 8 }} flexWrap="wrap" useFlexGap>
            {columns.map((column) => (
              <Stack key={column.heading} spacing={1.25}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {column.heading}
                </Typography>
                {column.links.map((label) => (
                  <Link
                    key={label}
                    href="#"
                    underline="none"
                    color="text.secondary"
                    variant="body2"
                    sx={{ '&:hover': { color: 'text.primary' } }}
                  >
                    {label}
                  </Link>
                ))}
              </Stack>
            ))}
          </Stack>
        </Stack>

        <Divider sx={{ my: 4 }} />

        <Typography variant="caption" color="text.secondary">
          © {year} {t('brand')}. {t('footer.rights')}
        </Typography>
      </Container>
    </Box>
  );
}
