import React from 'react';
import NextLink from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import HomeIcon from '@mui/icons-material/Home';
import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';

export default function Custom404() {
  const { t } = useTranslation('common');

  return (
    <AppLayout>
      <Seo title="404 - Page Not Found" description="The requested page could not be found." />
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 4, md: 6 },
            textAlign: 'center',
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <Typography
            variant="h1"
            component="div"
            sx={{
              fontSize: { xs: '4rem', md: '6rem' },
              fontWeight: 800,
              color: 'primary.main',
              lineHeight: 1,
              mb: 2,
            }}
          >
            404
          </Typography>

          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
            Page Not Found / पृष्ठ नहीं मिला
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 500, mx: 'auto', mb: 4 }}
          >
            The page you are looking for might have been removed, had its name changed, or is
            temporarily unavailable.
          </Typography>

          <NextLink href="/" passHref legacyBehavior>
            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={<HomeIcon />}
              sx={{ fontWeight: 600 }}
            >
              {t('nav.home')}
            </Button>
          </NextLink>
        </Paper>
      </Container>
    </AppLayout>
  );
}

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
