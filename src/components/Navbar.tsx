import { Link as RouterLink } from 'react-router-dom';
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';

/**
 * Sticky top navigation with the brand mark and a one-click language toggle.
 */
export function Navbar(): JSX.Element {
  const { t } = useTranslation();
  const { toggleLanguage } = useLanguage();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{ borderBottom: '1px solid rgba(26,43,51,0.08)', backdropFilter: 'blur(8px)' }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1.5, py: 1 }}>
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              flexGrow: 1,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
              }}
            >
              <LocalHospitalRoundedIcon />
            </Box>
            <Typography variant="h6" component="div" sx={{ fontWeight: 800 }}>
              {t('brand')}
            </Typography>
          </Box>
          <Button
            onClick={toggleLanguage}
            startIcon={<TranslateRoundedIcon />}
            variant="outlined"
            color="inherit"
            sx={{ borderColor: 'rgba(26,43,51,0.16)' }}
          >
            {t('nav.language')}
          </Button>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
