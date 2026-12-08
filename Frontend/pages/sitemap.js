import React from 'react';
import NextLink from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Link from '@mui/material/Link';
import Divider from '@mui/material/Divider';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import AccountTreeIcon from '@mui/icons-material/AccountTree';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';
import { getMainNav, getFooterCollections } from '@/lib/navigation';

export default function SitemapPage() {
  const { t, i18n } = useTranslation('common');
  const locale = i18n.language || 'en';
  const mainNav = getMainNav(t);
  const footerCols = getFooterCollections(t, locale);

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('policyPage.sitemapTitle') },
  ];

  return (
    <AppLayout>
      <Seo
        title={t('policyPage.sitemapTitle')}
        description="Complete hierarchical sitemap of the C-MET official portal including R&D, laboratories, services, tenders, careers, RTI, and GIGW policies."
      />

      <PageHero
        title={t('policyPage.sitemapTitle')}
        subtitle={t('site.title')}
        breadcrumbs={breadcrumbs}
      />

      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        <Grid container spacing={3}>
          {mainNav.map((group) => (
            <Grid item xs={12} sm={6} md={4} key={group.key}>
              <Paper
                variant="outlined"
                sx={{ p: 3, height: '100%', borderRadius: 2, borderTop: 3, borderTopColor: 'primary.main' }}
              >
                <Typography
                  variant="h6"
                  component="h2"
                  sx={{ fontWeight: 700, color: 'secondary.main', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  <AccountTreeIcon fontSize="small" color="primary" />
                  <Link component={NextLink} href={group.href} underline="hover" color="inherit">
                    {group.title}
                  </Link>
                </Typography>
                <Divider sx={{ mb: 1.5 }} />
                {group.children ? (
                  <List dense disablePadding>
                    {group.children.map((child) => (
                      <ListItem key={child.href} disableGutters sx={{ py: 0.4 }}>
                        <ListItemIcon sx={{ minWidth: 24 }}>
                          <ArrowRightIcon fontSize="small" color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Link component={NextLink} href={child.href} underline="hover" color="text.primary">
                              {child.title}
                            </Link>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    <Link component={NextLink} href={group.href} underline="hover">
                      {group.title}
                    </Link>
                  </Typography>
                )}
              </Paper>
            </Grid>
          ))}

          {/* Laboratories Detail Pages */}
          <Grid item xs={12} sm={6} md={4}>
            <Paper variant="outlined" sx={{ p: 3, height: '100%', borderRadius: 2, borderTop: 3, borderTopColor: 'secondary.main' }}>
              <Typography variant="h6" component="h2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 1.5 }}>
                {t('nav.centres')}
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              <List dense disablePadding>
                {[
                  { title: t('nav.puneLab'), href: '/centres/pune' },
                  { title: t('nav.hydLab'), href: '/centres/hyderabad' },
                  { title: t('nav.thrissurLab'), href: '/centres/thrissur' },
                ].map((c) => (
                  <ListItem key={c.href} disableGutters sx={{ py: 0.4 }}>
                    <ListItemIcon sx={{ minWidth: 24 }}>
                      <ArrowRightIcon fontSize="small" color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link component={NextLink} href={c.href} underline="hover" color="text.primary">
                          {c.title}
                        </Link>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>

          {/* Policies & Utilities */}
          <Grid item xs={12} sm={6} md={4}>
            <Paper variant="outlined" sx={{ p: 3, height: '100%', borderRadius: 2, borderTop: 3, borderTopColor: 'secondary.main' }}>
              <Typography variant="h6" component="h2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 1.5 }}>
                {t('footer.policiesTitle')}
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              <List dense disablePadding>
                {footerCols.policies.map((item) => (
                  <ListItem key={item.href} disableGutters sx={{ py: 0.4 }}>
                    <ListItemIcon sx={{ minWidth: 24 }}>
                      <ArrowRightIcon fontSize="small" color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link component={NextLink} href={item.href} underline="hover" color="text.primary">
                          {item.title}
                        </Link>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </AppLayout>
  );
}

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}
