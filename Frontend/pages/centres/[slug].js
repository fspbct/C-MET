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
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import FaxIcon from '@mui/icons-material/Print';
import EmailIcon from '@mui/icons-material/Email';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';
import SectionTitle from '@/components/common/SectionTitle';
import { getCentres, getCentreById } from '@/lib/api';

/**
 * Detailed Campus Profile for Pune, Hyderabad, and Thrissur Laboratories
 */
export default function CentreDetailPage({ centre }) {
  const { t } = useTranslation('common');

  if (!centre) return null;

  return (
    <AppLayout
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('centres.pageTitle'), href: '/centres' },
        { label: centre.name },
      ]}
    >
      <Seo
        title={`${centre.name} | C-MET`}
        description={centre.overview}
        ogImage={centre.imageUrl}
      />

      <PageHero title={centre.name} subtitle={centre.role} />

      <Container maxWidth="xl" sx={{ py: 6 }}>
        <NextLink href="/centres" passHref legacyBehavior>
          <Button
            startIcon={<ArrowBackIcon />}
            variant="text"
            sx={{ mb: 4, fontWeight: 600, color: 'primary.main' }}
          >
            « Back to All Centres
          </Button>
        </NextLink>

        <Grid container spacing={5}>
          {/* Main Content Column */}
          <Grid item xs={12} md={8}>
            {/* Campus Image */}
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                height: { xs: 260, sm: 380, md: 440 },
                borderRadius: 2,
                overflow: 'hidden',
                mb: 4,
                boxShadow: 3,
              }}
            >
              <Image
                src={centre.imageUrl}
                alt={centre.name}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 65vw"
                style={{ objectFit: 'cover' }}
              />
            </Box>

            <SectionTitle title="Overview & Mandate" />
            <Typography
              variant="body1"
              paragraph
              sx={{ lineHeight: 1.8, fontSize: '1.05rem', color: 'text.secondary' }}
            >
              {centre.overview}
            </Typography>

            <Divider sx={{ my: 4 }} />

            {/* Core Thrust Areas */}
            <SectionTitle title={t('centres.thrustAreas')} />
            <List>
              {centre.coreThrustAreas?.map((area, i) => (
                <ListItem key={i} sx={{ px: 0, py: 1 }}>
                  <ListItemIcon sx={{ minWidth: 36, color: 'primary.main' }}>
                    <CheckCircleOutlineIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={area}
                    primaryTypographyProps={{
                      fontWeight: 600,
                      color: 'text.primary',
                    }}
                  />
                </ListItem>
              ))}
            </List>

            <Divider sx={{ my: 4 }} />

            {/* Major Facilities */}
            <SectionTitle title={t('centres.facilities')} />
            <List>
              {centre.majorFacilities?.map((fac, i) => (
                <ListItem key={i} sx={{ px: 0, py: 1 }}>
                  <ListItemIcon sx={{ minWidth: 36, color: 'success.main' }}>
                    <CheckCircleOutlineIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={fac}
                    primaryTypographyProps={{
                      fontWeight: 500,
                      color: 'text.secondary',
                    }}
                  />
                </ListItem>
              ))}
            </List>
          </Grid>

          {/* Right Sidebar: Leadership & Directory */}
          <Grid item xs={12} md={4}>
            <Stack spacing={4}>
              {/* Leadership Card */}
              <Paper
                elevation={1}
                sx={{
                  p: 3,
                  borderRadius: 2,
                  border: 1,
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                }}
              >
                <Chip
                  label={centre.role}
                  color="primary"
                  size="small"
                  sx={{ fontWeight: 700, mb: 1.5 }}
                />
                <Typography
                  variant="h6"
                  component="h3"
                  sx={{ fontWeight: 700, color: 'secondary.main' }}
                >
                  {centre.centreHead}
                </Typography>
                <Typography variant="body2" color="primary.main" sx={{ fontWeight: 600, mb: 1 }}>
                  Centre Head
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Responsible for executive administration, institutional planning, and research
                  coordination.
                </Typography>
              </Paper>

              {/* Contact Directory Card */}
              <Paper
                elevation={1}
                sx={{
                  p: 3,
                  borderRadius: 2,
                  border: 1,
                  borderColor: 'divider',
                  bgcolor: 'background.subtle',
                }}
              >
                <Typography
                  variant="h6"
                  component="h3"
                  sx={{ fontWeight: 700, mb: 2, color: 'secondary.main' }}
                >
                  {t('centres.contactDetails')}
                </Typography>

                <Stack spacing={2}>
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <LocationOnIcon sx={{ color: 'primary.main', mt: 0.3 }} />
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, display: 'block', color: 'text.secondary' }}
                      >
                        POSTAL ADDRESS:
                      </Typography>
                      <Typography variant="body2" color="text.primary">
                        {centre.contact.address}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        PIN: {centre.contact.pin}
                      </Typography>
                    </Box>
                  </Stack>

                  <Divider />

                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <PhoneIcon sx={{ color: 'primary.main', mt: 0.3 }} />
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, display: 'block', color: 'text.secondary' }}
                      >
                        TELEPHONE:
                      </Typography>
                      {centre.contact.phones?.map((phone, idx) => (
                        <Typography key={idx} variant="body2" color="text.primary">
                          {phone}
                        </Typography>
                      ))}
                    </Box>
                  </Stack>

                  <Divider />

                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <FaxIcon sx={{ color: 'primary.main', mt: 0.3 }} />
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, display: 'block', color: 'text.secondary' }}
                      >
                        FAX:
                      </Typography>
                      {centre.contact.faxes?.map((fax, idx) => (
                        <Typography key={idx} variant="body2" color="text.primary">
                          {fax}
                        </Typography>
                      ))}
                    </Box>
                  </Stack>

                  <Divider />

                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <EmailIcon sx={{ color: 'primary.main', mt: 0.3 }} />
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, display: 'block', color: 'text.secondary' }}
                      >
                        OFFICIAL EMAIL:
                      </Typography>
                      <Typography variant="body2" color="text.primary">
                        {centre.contact.email}
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </AppLayout>
  );
}

export async function getStaticPaths() {
  const centres = await getCentres();
  const paths = [];

  for (const c of centres) {
    paths.push({ params: { slug: c.id }, locale: 'en' });
    paths.push({ params: { slug: c.id }, locale: 'hi' });
  }

  return {
    paths,
    fallback: false,
  };
}

export async function getStaticProps({ params, locale }) {
  const centre = await getCentreById(params.slug);

  if (!centre) {
    return { notFound: true };
  }

  return {
    props: {
      centre,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 3600,
  };
}
