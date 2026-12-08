import React, { useState, useMemo } from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import CollectionsIcon from '@mui/icons-material/Collections';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';
import Gallery from '@/components/common/Gallery';
import { queryGalleryItems } from '@/lib/cms/gallery';

export default function PhotoGalleryPage({ initialItems = [], facets = {} }) {
  const { t } = useTranslation('common');
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [centreFilter, setCentreFilter] = useState('all');
  const [uploaderFilter, setUploaderFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const eventsList = facets.events || [];
  const centresList = facets.centres || ['Pune', 'Hyderabad', 'Thrissur', 'All Centres'];
  const uploadersList = facets.uploaders || [];

  const filteredPhotos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialItems.filter((item) => {
      if (eventFilter !== 'all' && String(item.event || '').toLowerCase() !== eventFilter.toLowerCase()) {
        return false;
      }
      if (centreFilter !== 'all' && String(item.centre || '').toLowerCase() !== centreFilter.toLowerCase()) {
        return false;
      }
      if (
        uploaderFilter !== 'all' &&
        String(item.uploadedBy || '').toLowerCase() !== uploaderFilter.toLowerCase()
      ) {
        return false;
      }
      const dt = String(item.eventDate || '').slice(0, 10);
      if (dateFrom && (!dt || dt < dateFrom)) return false;
      if (dateTo && (!dt || dt > dateTo)) return false;
      if (q) {
        const hay = `${item.titleText || ''} ${item.captionText || ''} ${item.event || ''} ${item.centre || ''} ${item.uploadedByName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialItems, search, eventFilter, centreFilter, uploaderFilter, dateFrom, dateTo]);

  const handleReset = () => {
    setSearch('');
    setEventFilter('all');
    setCentreFilter('all');
    setUploaderFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <AppLayout>
      <Seo
        title={t('nav.photoGallery')}
        description="Official C-MET Photo Gallery showcasing events, R&D facilities, workshops, and activities across Pune, Hyderabad, and Thrissur."
      />

      <PageHero
        title={t('nav.photoGallery')}
        subtitle="Events, Cleanroom Infrastructure, Workshops & Campus Highlights across C-MET"
        breadcrumbs={[
          { label: t('nav.home'), href: '/' },
          { label: t('nav.photoGallery') },
        ]}
      />

      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        {/* Filter Toolbar */}
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, mb: 4, borderRadius: 2.5 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ sm: 'center' }}
            sx={{ mb: 2 }}
            spacing={1}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <CollectionsIcon color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                Explore Event & Laboratory Photos
              </Typography>
            </Stack>
            <Chip
              label={`${filteredPhotos.length} of ${initialItems.length} photos`}
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 700, alignSelf: { xs: 'flex-start', sm: 'auto' } }}
            />
          </Stack>

          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search event, title, caption..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                label="Event"
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
              >
                <MenuItem value="all">All Events</MenuItem>
                {eventsList.map((ev) => (
                  <MenuItem key={ev} value={ev}>
                    {ev}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                label={t('common.centre')}
                value={centreFilter}
                onChange={(e) => setCentreFilter(e.target.value)}
              >
                <MenuItem value="all">All Centres</MenuItem>
                {centresList.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                label="Uploaded By"
                value={uploaderFilter}
                onChange={(e) => setUploaderFilter(e.target.value)}
              >
                <MenuItem value="all">All Contributors</MenuItem>
                {uploadersList.map((u) => (
                  <MenuItem key={u.username} value={u.username}>
                    {u.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={6} sm={3} md={1.25}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="From Date"
                InputLabelProps={{ shrink: true }}
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={1.25}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="To Date"
                InputLabelProps={{ shrink: true }}
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} md={0.5}>
              <Button
                variant="outlined"
                size="small"
                onClick={handleReset}
                aria-label="Reset gallery filters"
                sx={{ minWidth: 0, px: 1.25, py: 0.9 }}
              >
                <FilterAltOffIcon fontSize="small" />
              </Button>
            </Grid>
          </Grid>

          {/* Quick Event Filter Chips */}
          {eventsList.length > 0 && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
              <Chip
                label="All Events"
                clickable
                size="small"
                color={eventFilter === 'all' ? 'primary' : 'default'}
                variant={eventFilter === 'all' ? 'filled' : 'outlined'}
                onClick={() => setEventFilter('all')}
              />
              {eventsList.map((ev) => (
                <Chip
                  key={ev}
                  label={ev}
                  clickable
                  size="small"
                  color={eventFilter === ev ? 'primary' : 'default'}
                  variant={eventFilter === ev ? 'filled' : 'outlined'}
                  onClick={() => setEventFilter(ev)}
                />
              ))}
            </Stack>
          )}
        </Paper>

        {/* Responsive Photo Grid + Interactive Lightbox */}
        {filteredPhotos.length > 0 ? (
          <Gallery items={filteredPhotos} />
        ) : (
          <Box sx={{ py: 4 }}>
            <Alert severity="info">
              No public gallery photos match the selected event, centre, contributor, or date filters.
            </Alert>
          </Box>
        )}
      </Container>
    </AppLayout>
  );
}

export async function getServerSideProps({ locale }) {
  const { items, facets } = queryGalleryItems({
    scope: 'public',
    locale: locale || 'en',
  });
  return {
    props: {
      initialItems: items,
      facets,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
