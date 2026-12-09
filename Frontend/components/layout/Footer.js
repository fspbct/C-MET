import React from 'react';
import NextLink from 'next/link';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import footerData from '@/data/footer-links.json';
import { getFooterCollections } from '@/lib/navigation';
import SocialLinksRow from '@/components/common/SocialLinksRow';

/**
 * Standard 4-Column Government Portal Footer
 * Direct structural parity with legacy https://cmet.gov.in/
 */
export default function Footer() {
  const { t, i18n } = useTranslation('common');
  const locale = i18n.language === 'hi' ? 'hi' : 'en';
  const navCollections = getFooterCollections(t, locale);

  return (
    <Box
      component="footer"
      sx={{ bgcolor: 'secondary.main', color: 'secondary.contrastText', mt: 'auto' }}
    >
      {/* Upper 4-Column Section */}
      <Container maxWidth="xl" sx={{ py: 6 }}>
        <Grid container spacing={4}>
          {/* Column 1: Explore C-MET */}
          <Grid item xs={12} sm={6} md={3}>
            <Typography
              variant="h6"
              component="h2"
              sx={{
                fontWeight: 700,
                fontSize: '1.05rem',
                borderBottom: 2,
                borderColor: 'warning.light',
                pb: 1,
                mb: 2,
                color: 'secondary.contrastText',
              }}
            >
              {t('footer.exploreTitle')}
            </Typography>
            <Stack spacing={1}>
              {navCollections.explore.map((link) => (
                <NextLink key={link.href} href={link.href} passHref legacyBehavior>
                  <Link
                    target={link.external ? '_blank' : '_self'}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    sx={{
                      color: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '0.875rem',
                      textDecoration: 'none',
                      '&:hover': {
                        color: 'warning.light',
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    • {link.title}
                  </Link>
                </NextLink>
              ))}
            </Stack>
          </Grid>

          {/* Column 2: Website Policies */}
          <Grid item xs={12} sm={6} md={3}>
            <Typography
              variant="h6"
              component="h2"
              sx={{
                fontWeight: 700,
                fontSize: '1.05rem',
                borderBottom: 2,
                borderColor: 'warning.light',
                pb: 1,
                mb: 2,
                color: 'secondary.contrastText',
              }}
            >
              {t('footer.policiesTitle')}
            </Typography>
            <Stack spacing={1}>
              {navCollections.policies.map((link) => (
                <NextLink key={link.href} href={link.href} passHref legacyBehavior>
                  <Link
                    sx={{
                      color: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '0.875rem',
                      textDecoration: 'none',
                      '&:hover': {
                        color: 'warning.light',
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    • {link.title}
                  </Link>
                </NextLink>
              ))}
            </Stack>
          </Grid>

          {/* Column 3: Useful Links */}
          <Grid item xs={12} sm={6} md={3}>
            <Typography
              variant="h6"
              component="h2"
              sx={{
                fontWeight: 700,
                fontSize: '1.05rem',
                borderBottom: 2,
                borderColor: 'warning.light',
                pb: 1,
                mb: 2,
                color: 'secondary.contrastText',
              }}
            >
              {t('footer.usefulLinksTitle')}
            </Typography>
            <Stack spacing={1}>
              {navCollections.usefulLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.85)',
                    fontSize: '0.875rem',
                    textDecoration: 'none',
                    '&:hover': {
                      color: 'warning.light',
                      textDecoration: 'underline',
                    },
                  }}
                >
                  • {link.title}
                </Link>
              ))}
            </Stack>
          </Grid>

          {/* Column 4: Contact Us */}
          <Grid item xs={12} sm={6} md={3}>
            <Typography
              variant="h6"
              component="h2"
              sx={{
                fontWeight: 700,
                fontSize: '1.05rem',
                borderBottom: 2,
                borderColor: 'warning.light',
                pb: 1,
                mb: 2,
                color: 'secondary.contrastText',
              }}
            >
              {t('footer.contactTitle')}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: 'inherit' }}>
              {footerData.contact.org}
            </Typography>
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={1} alignItems="flex-start">
                <LocationOnIcon sx={{ fontSize: '1.1rem', color: 'warning.light', mt: 0.3 }} />
                <Typography
                  variant="body2"
                  sx={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.85rem' }}
                >
                  {footerData.contact.address}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <PhoneIcon sx={{ fontSize: '1.1rem', color: 'warning.light' }} />
                <Typography
                  variant="body2"
                  sx={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.85rem' }}
                >
                  {footerData.contact.phone}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <EmailIcon sx={{ fontSize: '1.1rem', color: 'warning.light' }} />
                <Typography
                  variant="body2"
                  sx={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.85rem' }}
                >
                  {footerData.contact.email}
                </Typography>
              </Stack>
              <Box sx={{ pt: 1 }}>
                <Chip
                  label={`Visitors: ${footerData.compliance.visitorsCount}`}
                  size="small"
                  variant="outlined"
                  sx={{ color: 'warning.light', borderColor: 'warning.light', fontWeight: 600 }}
                />
              </Box>
              <Box sx={{ pt: 1.5 }}>
                <Typography
                  variant="caption"
                  sx={{ display: 'block', color: 'rgba(255,255,255,0.85)', fontWeight: 700, mb: 1 }}
                >
                  Connect with C-MET
                </Typography>
                <SocialLinksRow darkSurface size="small" />
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.15)' }} />

      {/* Sub-Footer / Legal & GIGW Info */}
      <Box sx={{ bgcolor: 'secondary.dark', py: 2.5 }}>
        <Container maxWidth="xl">
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems="center"
            spacing={1.5}
            textAlign={{ xs: 'center', md: 'left' }}
          >
            <Box>
              <Typography
                variant="caption"
                sx={{ display: 'block', color: 'rgba(255,255,255,0.8)' }}
              >
                {t('footer.copyright')}
              </Typography>
              <Typography
                variant="caption"
                sx={{ display: 'block', color: 'rgba(255,255,255,0.6)' }}
              >
                {t('footer.hostedBy')} | {t('footer.gigwNote')}
              </Typography>
            </Box>

            <Box textAlign={{ xs: 'center', md: 'right' }}>
              <Typography
                variant="caption"
                sx={{ display: 'block', color: 'rgba(255,255,255,0.7)' }}
              >
                {t('footer.webInfoManager')}: {footerData.compliance.webInformationManager}
              </Typography>
              <Typography
                variant="caption"
                sx={{ display: 'block', color: 'rgba(255,255,255,0.6)' }}
              >
                {t('footer.lastUpdated')}: {footerData.compliance.lastUpdated}
              </Typography>
            </Box>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
