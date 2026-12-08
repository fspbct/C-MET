import React from 'react';
import NextLink from 'next/link';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Button from '@mui/material/Button';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';

/**
 * Reusable Detail Page Template
 * Powers R&D thrust areas, special facilities (LTCC, RoHS, CoE E-Waste), and program details.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {string} [props.description]
 * @param {Array<{label: string, href?: string}>} [props.breadcrumbs]
 * @param {string} [props.badge] - Category or accreditation badge
 * @param {string} [props.imageUrl] - Featured facility / hero photo
 * @param {string} [props.lead] - Executive summary
 * @param {Array<{title: string, content?: string | string[], bullets?: string[]}>} [props.sections]
 * @param {Array<{label: string, value: string}>} [props.specifications] - Key specs / parameters table
 * @param {{name?: string, role?: string, email?: string, phone?: string, address?: string}} [props.contactCard]
 * @param {Array<{label: string, href: string, external?: boolean}>} [props.relatedLinks]
 * @param {React.ReactNode} [props.extraContent]
 */
export default function DetailPageTemplate({
  title,
  subtitle,
  description,
  breadcrumbs,
  badge,
  imageUrl,
  lead,
  sections = [],
  specifications = [],
  contactCard,
  relatedLinks = [],
  extraContent,
}) {
  const { t } = useTranslation('common');

  return (
    <AppLayout>
      <Seo title={title} description={description || subtitle || title} />

      <PageHero title={title} subtitle={subtitle} breadcrumbs={breadcrumbs} />

      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        <Grid container spacing={4}>
          {/* Main Detail Body */}
          <Grid item xs={12} md={8}>
            {/* Featured Image & Badge */}
            {imageUrl && (
              <Box sx={{ position: 'relative', mb: 4, borderRadius: 2, overflow: 'hidden', boxShadow: 2 }}>
                <Box
                  component="img"
                  src={imageUrl}
                  alt={title}
                  sx={{
                    width: '100%',
                    height: { xs: 240, sm: 340, md: 400 },
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                {badge && (
                  <Chip
                    label={badge}
                    color="primary"
                    sx={{
                      position: 'absolute',
                      top: 16,
                      left: 16,
                      fontWeight: 700,
                      boxShadow: 2,
                    }}
                  />
                )}
              </Box>
            )}

            {/* Executive Summary */}
            {lead && (
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3 },
                  mb: 4,
                  bgcolor: 'background.subtle',
                  borderLeft: 4,
                  borderColor: 'primary.main',
                  borderRadius: 1,
                }}
              >
                <Typography variant="body1" sx={{ fontSize: '1.1rem', lineHeight: 1.8, fontWeight: 500 }}>
                  {lead}
                </Typography>
              </Paper>
            )}

            {/* Structured Sections */}
            <Stack spacing={4}>
              {sections.map((sec, idx) => (
                <Paper
                  key={idx}
                  elevation={1}
                  sx={{
                    p: { xs: 3, md: 4 },
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Typography
                    variant="h5"
                    component="h2"
                    sx={{
                      fontWeight: 700,
                      color: 'secondary.main',
                      mb: 2,
                      pb: 1,
                      borderBottom: 2,
                      borderColor: 'primary.light',
                      display: 'inline-block',
                    }}
                  >
                    {sec.title}
                  </Typography>

                  {Array.isArray(sec.content) ? (
                    sec.content.map((p, pIdx) => (
                      <Typography key={pIdx} variant="body1" paragraph sx={{ lineHeight: 1.8, color: 'text.secondary' }}>
                        {p}
                      </Typography>
                    ))
                  ) : sec.content ? (
                    <Typography variant="body1" paragraph sx={{ lineHeight: 1.8, color: 'text.secondary' }}>
                      {sec.content}
                    </Typography>
                  ) : null}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <List disablePadding sx={{ mt: 1 }}>
                      {sec.bullets.map((b, bIdx) => (
                        <ListItem key={bIdx} disableGutters sx={{ alignItems: 'flex-start', py: 0.5 }}>
                          <ListItemIcon sx={{ minWidth: 32, mt: 0.5, color: 'primary.main' }}>
                            <CheckCircleIcon fontSize="small" />
                          </ListItemIcon>
                          <ListItemText
                            primary={b}
                            primaryTypographyProps={{ variant: 'body1', color: 'text.secondary', sx: { lineHeight: 1.7 } }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Paper>
              ))}
            </Stack>

            {extraContent}
          </Grid>

          {/* Right Sidebar: Key Specs, Contact & Related Links */}
          <Grid item xs={12} md={4}>
            <Stack spacing={3} sx={{ position: { md: 'sticky' }, top: { md: 100 } }}>
              {/* Technical Specifications */}
              {specifications.length > 0 && (
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 2, color: 'primary.main' }}>
                    Specifications & Capabilities
                  </Typography>
                  <Stack spacing={1.5} divider={<Divider />}>
                    {specifications.map((spec, sIdx) => (
                      <Box key={sIdx}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                          {spec.label}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {spec.value}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Paper>
              )}

              {/* In-Charge / Contact Card */}
              {contactCard && (
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'divider',
                    bgcolor: 'background.subtle',
                  }}
                >
                  <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 2, color: 'secondary.main' }}>
                    Contact & Inquiries
                  </Typography>
                  {contactCard.name && (
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {contactCard.name}
                    </Typography>
                  )}
                  {contactCard.role && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                      {contactCard.role}
                    </Typography>
                  )}
                  <Stack spacing={1} sx={{ mt: 1 }}>
                    {contactCard.email && (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <EmailIcon fontSize="small" color="primary" />
                        <Typography variant="body2">{contactCard.email}</Typography>
                      </Stack>
                    )}
                    {contactCard.phone && (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <PhoneIcon fontSize="small" color="primary" />
                        <Typography variant="body2">{contactCard.phone}</Typography>
                      </Stack>
                    )}
                    {contactCard.address && (
                      <Stack direction="row" spacing={1} alignItems="flex-start">
                        <LocationOnIcon fontSize="small" color="primary" sx={{ mt: 0.25 }} />
                        <Typography variant="caption" color="text.secondary">
                          {contactCard.address}
                        </Typography>
                      </Stack>
                    )}
                  </Stack>
                </Paper>
              )}

              {/* Related Links */}
              {relatedLinks.length > 0 && (
                <Paper
                  elevation={1}
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 2 }}>
                    Related Links
                  </Typography>
                  <Stack spacing={1}>
                    {relatedLinks.map((link, lIdx) => (
                      <NextLink key={lIdx} href={link.href} passHref legacyBehavior>
                        <Button
                          variant="text"
                          color="primary"
                          endIcon={<ArrowForwardIcon fontSize="small" />}
                          sx={{ justifyContent: 'space-between', textTransform: 'none', fontWeight: 600 }}
                        >
                          {link.label}
                        </Button>
                      </NextLink>
                    ))}
                  </Stack>
                </Paper>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </AppLayout>
  );
}

