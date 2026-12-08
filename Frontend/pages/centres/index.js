import React from 'react';
import NextLink from 'next/link';
import Image from 'next/image';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DomainIcon from '@mui/icons-material/Domain';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';
import { getCentres } from '@/lib/api';

/**
 * C-MET Centres & Laboratories Listing Page
 * Mirrors legacy https://cmet.gov.in/index.php/node/3654
 */
export default function CentresPage({ centres = [] }) {
  const { t } = useTranslation('common');

  return (
    <AppLayout
      breadcrumbs={[{ label: t('nav.home'), href: '/' }, { label: t('centres.pageTitle') }]}
    >
      <Seo
        title={t('centres.pageTitle')}
        description="R&D Laboratories of C-MET located at Pune (Headquarters), Hyderabad, and Thrissur with specialized electronics materials facilities."
      />

      <PageHero title={t('centres.pageTitle')} subtitle={t('centres.pageSubtitle')} />

      <Container maxWidth="xl" sx={{ py: 6 }}>
        {/* Lead Narrative matching legacy introduction */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            mb: 6,
            borderRadius: 2,
            bgcolor: 'background.subtle',
            border: 1,
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" spacing={2} alignItems="flex-start">
            <DomainIcon sx={{ fontSize: '2rem', color: 'primary.main', mt: 0.5 }} />
            <Box>
              <Typography
                variant="h6"
                component="p"
                sx={{
                  color: 'text.primary',
                  lineHeight: 1.7,
                  fontSize: { xs: '1rem', md: '1.1rem' },
                }}
              >
                {t('centres.leadText')}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        {/* Individual Laboratory Sections matching legacy order (Pune, Hyderabad, Thrissur) */}
        <Stack spacing={6}>
          {centres.map((lab, index) => (
            <Paper
              key={lab.id}
              id={lab.id}
              elevation={2}
              sx={{
                p: { xs: 3, md: 5 },
                borderRadius: 2,
                border: 1,
                borderColor: 'divider',
                overflow: 'hidden',
                transition: 'box-shadow 0.2s',
                '&:hover': {
                  boxShadow: 4,
                },
              }}
            >
              <Grid container spacing={4} alignItems="center">
                {/* Laboratory Campus Image */}
                <Grid item xs={12} md={5}>
                  <Box
                    sx={{
                      position: 'relative',
                      width: '100%',
                      height: { xs: 220, sm: 280, md: 320 },
                      borderRadius: 2,
                      overflow: 'hidden',
                      boxShadow: 2,
                    }}
                  >
                    <Image
                      src={lab.imageUrl}
                      alt={lab.name}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 900px) 100vw, 40vw"
                      style={{ objectFit: 'cover' }}
                    />
                  </Box>
                </Grid>

                {/* Laboratory Details & Specialization */}
                <Grid item xs={12} md={7}>
                  <Stack spacing={2}>
                    <Box>
                      <Chip
                        label={lab.role}
                        color={index === 0 ? 'primary' : 'secondary'}
                        size="small"
                        sx={{ fontWeight: 700, mb: 1 }}
                      />
                      <Typography
                        variant="h3"
                        component="h2"
                        sx={{
                          fontWeight: 700,
                          color: 'secondary.main',
                          fontSize: { xs: '1.4rem', sm: '1.75rem', md: '2rem' },
                        }}
                      >
                        {lab.name}
                      </Typography>
                      <Typography
                        variant="subtitle2"
                        color="primary.main"
                        sx={{ fontWeight: 600, mt: 0.5 }}
                      >
                        {t('centres.head')}: {lab.centreHead}
                      </Typography>
                    </Box>

                    <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                      {lab.overview}
                    </Typography>

                    <Divider sx={{ my: 1 }} />

                    {/* Thrust Areas List */}
                    <Box>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 700, mb: 1, color: 'secondary.main' }}
                      >
                        {t('centres.thrustAreas')}:
                      </Typography>
                      <Grid container spacing={1}>
                        {lab.coreThrustAreas.map((area, idx) => (
                          <Grid item xs={12} sm={6} key={idx}>
                            <Typography variant="body2" color="text.secondary">
                              • {area}
                            </Typography>
                          </Grid>
                        ))}
                      </Grid>
                    </Box>

                    {/* Contact Quick Details */}
                    <Paper
                      variant="outlined"
                      sx={{ p: 2, bgcolor: 'background.subtle', borderRadius: 1.5 }}
                    >
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Stack direction="row" spacing={1} alignItems="flex-start">
                            <LocationOnIcon
                              fontSize="small"
                              sx={{ color: 'primary.main', mt: 0.2 }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {lab.contact.address}
                            </Typography>
                          </Stack>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Stack spacing={0.5}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <PhoneIcon fontSize="small" sx={{ color: 'primary.main' }} />
                              <Typography variant="caption" color="text.secondary">
                                {lab.contact.phones[0]}
                              </Typography>
                            </Stack>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <EmailIcon fontSize="small" sx={{ color: 'primary.main' }} />
                              <Typography variant="caption" color="text.secondary">
                                {lab.contact.email}
                              </Typography>
                            </Stack>
                          </Stack>
                        </Grid>
                      </Grid>
                    </Paper>

                    {/* Action Button */}
                    <Box sx={{ pt: 1 }}>
                      <NextLink href={`/centres/${lab.id}`} passHref legacyBehavior>
                        <Button
                          variant="contained"
                          color="primary"
                          endIcon={<ArrowForwardIcon />}
                          sx={{ fontWeight: 600 }}
                        >
                          {t('centres.viewProfile')} »
                        </Button>
                      </NextLink>
                    </Box>
                  </Stack>
                </Grid>
              </Grid>
            </Paper>
          ))}
        </Stack>
      </Container>
    </AppLayout>
  );
}

export async function getStaticProps({ locale }) {
  const centres = await getCentres();

  return {
    props: {
      centres,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 3600, // ISR revalidation every 1 hour
  };
}
