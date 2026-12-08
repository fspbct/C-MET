import React from 'react';
import NextLink from 'next/link';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';

/**
 * Reusable Static Content Page Template
 * Follows GIGW guidelines with sidebar navigation, structured content cards, attachments, and breadcrumbs.
 *
 * @param {object} props
 * @param {string} props.title - Main page title
 * @param {string} [props.subtitle] - Page subtitle
 * @param {string} [props.description] - SEO meta description
 * @param {Array<{label: string, href?: string}>} [props.breadcrumbs] - Breadcrumb navigation trail
 * @param {string} [props.lead] - Featured intro / executive summary paragraph
 * @param {Array<{
 *   id?: string,
 *   title?: string,
 *   content?: string | string[],
 *   listItems?: string[],
 *   image?: { url: string, alt: string, caption?: string },
 *   customContent?: React.ReactNode
 * }>} props.sections - Main article sections
 * @param {Array<{ label: string, href: string, active?: boolean }>} [props.sidebarNav] - Contextual section navigation
 * @param {Array<{ title: string, href: string, fileSize?: string, external?: boolean }>} [props.attachments] - Downloadable documents
 * @param {string} [props.lastUpdated] - GIGW mandatory last-updated timestamp
 */
export default function StaticContentTemplate({
  title,
  subtitle,
  description,
  breadcrumbs,
  lead,
  sections = [],
  sidebarNav = [],
  attachments = [],
  lastUpdated,
}) {
  const { t } = useTranslation('common');

  return (
    <AppLayout>
      <Seo title={title} description={description || subtitle || title} />

      <PageHero title={title} subtitle={subtitle} breadcrumbs={breadcrumbs} />

      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        <Grid container spacing={4}>
          {/* Main Content Column */}
          <Grid item xs={12} md={sidebarNav.length > 0 ? 8 : 12}>
            {/* Lead paragraph */}
            {lead && (
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3.5 },
                  mb: 4,
                  bgcolor: 'background.subtle',
                  borderLeft: 4,
                  borderColor: 'primary.main',
                  borderRadius: 1,
                }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    fontSize: { xs: '1.05rem', md: '1.2rem' },
                    lineHeight: 1.8,
                    color: 'text.primary',
                    fontWeight: 500,
                  }}
                >
                  {lead}
                </Typography>
              </Paper>
            )}

            {/* Structured Sections */}
            <Stack spacing={4}>
              {sections.map((sec, idx) => (
                <Paper
                  key={sec.id || idx}
                  id={sec.id}
                  elevation={1}
                  sx={{
                    p: { xs: 3, md: 4 },
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  {sec.title && (
                    <>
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
                    </>
                  )}

                  {/* Section text content */}
                  {Array.isArray(sec.content) ? (
                    sec.content.map((p, pIdx) => (
                      <Typography
                        key={pIdx}
                        variant="body1"
                        paragraph
                        sx={{ lineHeight: 1.8, color: 'text.secondary' }}
                      >
                        {p}
                      </Typography>
                    ))
                  ) : sec.content ? (
                    <Typography
                      variant="body1"
                      paragraph
                      sx={{ lineHeight: 1.8, color: 'text.secondary' }}
                    >
                      {sec.content}
                    </Typography>
                  ) : null}

                  {/* Section bullet list */}
                  {sec.listItems && sec.listItems.length > 0 && (
                    <List disablePadding sx={{ my: 1.5 }}>
                      {sec.listItems.map((item, itemIdx) => (
                        <ListItem key={itemIdx} disableGutters sx={{ alignItems: 'flex-start', py: 0.5 }}>
                          <ListItemIcon sx={{ minWidth: 32, mt: 0.5, color: 'primary.main' }}>
                            <CheckCircleOutlineIcon fontSize="small" />
                          </ListItemIcon>
                          <ListItemText
                            primary={item}
                            primaryTypographyProps={{
                              variant: 'body1',
                              color: 'text.secondary',
                              sx: { lineHeight: 1.7 },
                            }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}

                  {/* Optional section image */}
                  {sec.image && (
                    <Box sx={{ my: 2, textAlign: 'center' }}>
                      <Box
                        component="img"
                        src={sec.image.url}
                        alt={sec.image.alt}
                        sx={{
                          maxWidth: '100%',
                          height: 'auto',
                          borderRadius: 2,
                          border: 1,
                          borderColor: 'divider',
                          boxShadow: 2,
                        }}
                      />
                      {sec.image.caption && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                          {sec.image.caption}
                        </Typography>
                      )}
                    </Box>
                  )}

                  {/* Custom render slot if needed */}
                  {sec.customContent}
                </Paper>
              ))}
            </Stack>

            {/* GIGW Last Updated Stamp */}
            {lastUpdated && (
              <Box sx={{ mt: 4, pt: 2, borderTop: 1, borderColor: 'divider', textAlign: 'right' }}>
                <Typography variant="caption" color="text.secondary">
                  {t('footer.lastUpdated')}: {lastUpdated}
                </Typography>
              </Box>
            )}
          </Grid>

          {/* Contextual Sidebar Column */}
          {sidebarNav.length > 0 && (
            <Grid item xs={12} md={4}>
              <Stack spacing={3} sx={{ position: { md: 'sticky' }, top: { md: 100 } }}>
                {/* Related Pages in this Section */}
                <Paper
                  elevation={2}
                  sx={{
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'divider',
                    overflow: 'hidden',
                  }}
                >
                  <Box sx={{ p: 2.5, bgcolor: 'secondary.main', color: 'common.white' }}>
                    <Typography variant="h6" component="h3" sx={{ fontWeight: 700, fontSize: '1rem' }}>
                      In This Section
                    </Typography>
                  </Box>
                  <List disablePadding>
                    {sidebarNav.map((item, idx) => (
                      <React.Fragment key={item.href}>
                        {idx > 0 && <Divider />}
                        <NextLink href={item.href} passHref legacyBehavior>
                          <ListItemButton
                            selected={item.active}
                            sx={{
                              py: 1.5,
                              px: 2.5,
                              '&.Mui-selected': {
                                bgcolor: 'primary.lighter',
                                borderLeft: 4,
                                borderColor: 'primary.main',
                                fontWeight: 700,
                              },
                            }}
                          >
                            <ListItemText
                              primary={item.label}
                              primaryTypographyProps={{
                                variant: 'body2',
                                fontWeight: item.active ? 700 : 500,
                                color: item.active ? 'primary.main' : 'text.primary',
                              }}
                            />
                            <ArrowForwardIosIcon
                              sx={{
                                fontSize: '0.75rem',
                                color: item.active ? 'primary.main' : 'text.disabled',
                              }}
                            />
                          </ListItemButton>
                        </NextLink>
                      </React.Fragment>
                    ))}
                  </List>
                </Paper>

                {/* Attachments Card */}
                {attachments.length > 0 && (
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
                    <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 2, fontSize: '1rem' }}>
                      Related Documents
                    </Typography>
                    <Stack spacing={1.5}>
                      {attachments.map((att, attIdx) => (
                        <Box
                          key={attIdx}
                          sx={{
                            p: 1.5,
                            borderRadius: 1,
                            bgcolor: 'background.paper',
                            border: 1,
                            borderColor: 'divider',
                          }}
                        >
                          <Stack direction="row" spacing={1} alignItems="flex-start">
                            <PictureAsPdfIcon color="error" fontSize="small" sx={{ mt: 0.25 }} />
                            <Box sx={{ flexGrow: 1 }}>
                              <Link
                                href={att.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={{
                                  fontWeight: 600,
                                  fontSize: '0.85rem',
                                  color: 'primary.main',
                                  textDecoration: 'none',
                                  '&:hover': { textDecoration: 'underline' },
                                }}
                              >
                                {att.title}
                              </Link>
                              {att.fileSize && (
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                  PDF • {att.fileSize}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  </Paper>
                )}
              </Stack>
            </Grid>
          )}
        </Grid>
      </Container>
    </AppLayout>
  );
}

