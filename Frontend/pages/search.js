import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import NextLink from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Alert from '@mui/material/Alert';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';
import { executeSearch } from '@/lib/search';
import VoiceInputButton from '@/components/ai/VoiceInputButton';

const SECTIONS = [
  'All',
  'Centres',
  'Research',
  'Tenders',
  'Careers',
  'Notices',
  'About',
  'Services',
  'Facilities',
];

const POPULAR_SEARCHES = [
  'LTCC',
  'RoHS',
  'Pune',
  'Hyderabad',
  'Thrissur',
  'E-Waste',
  'Tenders',
  'Careers',
];

export default function SearchPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation('common');
  const locale = router.locale || i18n.language || 'en';

  const [query, setQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState('All');
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);

  // Sync state with URL params on mount or route update
  useEffect(() => {
    if (router.isReady) {
      const qParam = typeof router.query.q === 'string' ? router.query.q : '';
      const sectionParam = typeof router.query.section === 'string' ? router.query.section : 'All';
      setQuery(qParam);
      setSelectedSection(sectionParam);
    }
  }, [router.isReady, router.query.q, router.query.section]);

  // Execute Search whenever query, selectedSection, or locale changes
  useEffect(() => {
    if (!router.isReady) return;

    if (!query.trim()) {
      setResults([]);
      setTotal(0);
      setSuggestion(null);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await executeSearch(query, {
          locale,
          section: selectedSection,
          limit: 30,
        });
        setResults(data.results);
        setTotal(data.total);
        setSuggestion(data.suggestion);
      } catch (err) {
        console.error('Search query execution error:', err);
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [router.isReady, query, selectedSection, locale]);

  const updateSearchUrl = (newQuery, newSection) => {
    const queryParams = {};
    if (newQuery && newQuery.trim()) queryParams.q = newQuery.trim();
    if (newSection && newSection !== 'All') queryParams.section = newSection;

    router.replace(
      {
        pathname: '/search',
        query: queryParams,
      },
      undefined,
      { shallow: true }
    );
  };

  const handleQueryChange = (val) => {
    setQuery(val);
    updateSearchUrl(val, selectedSection);
  };

  const handleSectionSelect = (section) => {
    setSelectedSection(section);
    updateSearchUrl(query, section);
  };

  const handleClear = () => {
    setQuery('');
    updateSearchUrl('', selectedSection);
  };

  const handleSuggestionClick = (suggestedText) => {
    setQuery(suggestedText);
    updateSearchUrl(suggestedText, selectedSection);
  };

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('common.search') || 'Search' },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Seo
        title={t('common.search') || 'Search'}
        description="Search C-MET official announcements, tenders, R&D projects, laboratory facilities, and technologies."
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Search', url: '/search' },
        ]}
      />

      <PageHero
        title={t('common.search') || 'Search C-MET Portal'}
        subtitle="Search official notices, laboratories, research publications, tenders, and services"
      />

      <Container maxWidth="xl" sx={{ py: 5 }}>
        {/* Search Input Box Card */}
        <Paper
          elevation={1}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            mb: 4,
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
          }}
        >
          <TextField
            fullWidth
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={
              t('common.searchPlaceholder') || 'Search notices, tenders, research, facilities...'
            }
            variant="outlined"
            size="medium"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="primary" sx={{ fontSize: 28 }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <VoiceInputButton
                    onResult={(transcript) => handleQueryChange(transcript)}
                    size="medium"
                  />
                  {query ? (
                    <IconButton aria-label="Clear search input" onClick={handleClear} edge="end">
                      <ClearIcon />
                    </IconButton>
                  ) : null}
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: { xs: '1rem', md: '1.15rem' },
                bgcolor: 'background.paper',
              },
            }}
          />

          {/* Section Filter Chips */}
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ mt: 2.5, overflowX: 'auto', pb: 0.5 }}
          >
            <Typography
              variant="caption"
              sx={{ fontWeight: 700, color: 'text.secondary', whiteSpace: 'nowrap', mr: 0.5 }}
            >
              Filter by:
            </Typography>
            {SECTIONS.map((sec) => {
              const isSelected = selectedSection === sec;
              return (
                <Chip
                  key={sec}
                  label={sec}
                  clickable
                  onClick={() => handleSectionSelect(sec)}
                  color={isSelected ? 'primary' : 'default'}
                  variant={isSelected ? 'filled' : 'outlined'}
                  sx={{
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: '0.825rem',
                  }}
                />
              );
            })}
          </Stack>
        </Paper>

        {/* Typo Correction / "Did you mean?" Alert */}
        {suggestion && (
          <Alert
            severity="info"
            sx={{
              mb: 3,
              alignItems: 'center',
              '& .MuiAlert-message': { display: 'flex', alignItems: 'center', gap: 1 },
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              Showing results for <strong>&quot;{query}&quot;</strong>. Did you mean:
            </Typography>
            <Button
              size="small"
              variant="text"
              onClick={() => handleSuggestionClick(suggestion)}
              sx={{
                p: 0,
                minWidth: 'auto',
                fontWeight: 700,
                textTransform: 'none',
                textDecoration: 'underline',
              }}
            >
              {suggestion}
            </Button>
            ?
          </Alert>
        )}

        {/* Results Header */}
        {query.trim() && (
          <Box
            sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.secondary' }}>
              Found <strong>{total}</strong> result{total === 1 ? '' : 's'} for &quot;
              <strong>{query}</strong>&quot;
              {selectedSection !== 'All' ? ` in ${selectedSection}` : ''}
            </Typography>
          </Box>
        )}

        {/* Search Results List */}
        {results.length > 0 ? (
          <Stack spacing={2.5}>
            {results.map((item) => (
              <Card
                key={item.id}
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
                  '&:hover': {
                    boxShadow: 2,
                    borderColor: 'primary.main',
                  },
                }}
              >
                <CardContent sx={{ pb: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Chip
                      label={item.section}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.725rem',
                        height: 22,
                      }}
                    />
                    <Typography variant="caption" sx={{ color: 'text.muted' }}>
                      {item.url}
                    </Typography>
                  </Stack>

                  <NextLink href={item.url} passHref legacyBehavior>
                    <Typography
                      component="a"
                      variant="h6"
                      sx={{
                        display: 'inline-block',
                        textDecoration: 'none',
                        color: 'primary.main',
                        fontWeight: 700,
                        fontSize: { xs: '1.05rem', md: '1.2rem' },
                        mb: 1,
                        '&:hover': { textDecoration: 'underline' },
                      }}
                      dangerouslySetInnerHTML={{ __html: item.highlightedTitle || item.title }}
                    />
                  </NextLink>

                  {item.snippet && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ lineHeight: 1.6 }}
                      dangerouslySetInnerHTML={{ __html: item.snippet }}
                    />
                  )}
                </CardContent>

                <CardActions sx={{ px: 2, pb: 1.5, pt: 0 }}>
                  <NextLink href={item.url} passHref legacyBehavior>
                    <Button
                      component="a"
                      size="small"
                      endIcon={<ArrowForwardIcon fontSize="small" />}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      Visit Page
                    </Button>
                  </NextLink>
                </CardActions>
              </Card>
            ))}
          </Stack>
        ) : query.trim() && !loading ? (
          /* Empty State for no search matches */
          <Paper
            elevation={0}
            sx={{
              p: { xs: 4, md: 6 },
              textAlign: 'center',
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <TravelExploreIcon
              sx={{ fontSize: 56, color: 'text.secondary', mb: 2, opacity: 0.7 }}
            />
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              No matches found for &quot;{query}&quot;
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ maxWidth: 500, mx: 'auto', mb: 3 }}
            >
              Please check your spelling, try fewer keywords, or explore one of the popular topics
              below:
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              justifyContent="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ gap: 1 }}
            >
              {POPULAR_SEARCHES.map((topic) => (
                <Chip
                  key={topic}
                  label={topic}
                  clickable
                  onClick={() => handleSuggestionClick(topic)}
                  variant="outlined"
                  color="primary"
                  sx={{ fontWeight: 600 }}
                />
              ))}
            </Stack>
          </Paper>
        ) : !query.trim() ? (
          /* Welcome State */
          <Paper
            elevation={0}
            sx={{
              p: { xs: 4, md: 6 },
              textAlign: 'center',
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <SearchIcon sx={{ fontSize: 56, color: 'primary.main', mb: 2, opacity: 0.8 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Explore C-MET Official Documentation & Records
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ maxWidth: 550, mx: 'auto', mb: 3 }}
            >
              Quickly find active tenders, job recruitments, laboratories at Pune, Hyderabad, and
              Thrissur, RoHS testing services, and published research.
            </Typography>

            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 700, mb: 1.5, color: 'text.secondary' }}
            >
              Popular Searches:
            </Typography>
            <Stack
              direction="row"
              spacing={1}
              justifyContent="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ gap: 1 }}
            >
              {POPULAR_SEARCHES.map((topic) => (
                <Chip
                  key={topic}
                  label={topic}
                  clickable
                  onClick={() => handleSuggestionClick(topic)}
                  variant="outlined"
                  color="primary"
                  sx={{ fontWeight: 600 }}
                />
              ))}
            </Stack>
          </Paper>
        ) : null}
      </Container>
    </AppLayout>
  );
}

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'])),
    },
    revalidate: 3600,
  };
}
