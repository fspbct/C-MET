import React, { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import BiotechIcon from '@mui/icons-material/Biotech';
import AssignmentIcon from '@mui/icons-material/Assignment';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import CollectionsIcon from '@mui/icons-material/Collections';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import DownloadIcon from '@mui/icons-material/Download';

const QUICK_DOMAINS = [
  { label: 'Active Tenders', href: '/tenders', icon: <AssignmentIcon fontSize="small" /> },
  { label: 'Careers & Jobs', href: '/jobs', icon: <WorkOutlineIcon fontSize="small" /> },
  { label: 'R&D Projects', href: '/projects', icon: <RocketLaunchIcon fontSize="small" /> },
  { label: 'Patents & Pubs', href: '/publications', icon: <MenuBookIcon fontSize="small" /> },
  { label: 'RoHS Testing', href: '/services/rohs', icon: <VerifiedUserIcon fontSize="small" /> },
  { label: 'Products Catalog', href: '/products', icon: <BiotechIcon fontSize="small" /> },
  { label: 'Photo Gallery', href: '/gallery', icon: <CollectionsIcon fontSize="small" /> },
  { label: 'Downloads', href: '/downloads', icon: <DownloadIcon fontSize="small" /> },
];

/**
 * Vikaspedia-inspired Portal Smart Search & Knowledge Domain Gateway
 * Preserves C-MET's official theme palette while giving visitors single-click access
 * to search and key R&D, procurement, and institutional resources.
 */
export default function HomeQuickDiscoverBar() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push('/search');
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <Box
      component="section"
      aria-label="Quick portal search and domain explorer"
      sx={{
        py: { xs: 2.5, md: 3.5 },
        bgcolor: 'background.subtle',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="lg">
        <Paper
          elevation={2}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Stack spacing={2}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              alignItems={{ md: 'center' }}
              justifyContent="space-between"
            >
              <Box>
                <Typography
                  variant="h6"
                  component="h2"
                  sx={{ fontWeight: 800, color: 'secondary.main' }}
                >
                  Single-Window C-MET Knowledge & Service Explorer
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Search tenders, jobs, R&amp;D projects, patents, testing tariffs, and photo gallery
                </Typography>
              </Box>

              <Box
                component="form"
                onSubmit={handleSearch}
                sx={{ display: 'flex', gap: 1, width: { xs: '100%', md: 480 } }}
              >
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Search C-MET portal (e.g., LTCC, RoHS, JRF, Tender)..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="primary" fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button type="submit" variant="contained" color="primary" sx={{ fontWeight: 700, px: 2.5 }}>
                  Search
                </Button>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {QUICK_DOMAINS.map((dom) => (
                <NextLink key={dom.href} href={dom.href} passHref legacyBehavior>
                  <Button
                    component="a"
                    size="small"
                    variant="outlined"
                    color="secondary"
                    startIcon={dom.icon}
                    sx={{
                      borderRadius: 99,
                      fontWeight: 600,
                      px: 1.75,
                      py: 0.6,
                      '&:hover': {
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        borderColor: 'primary.main',
                      },
                    }}
                  >
                    {dom.label}
                  </Button>
                </NextLink>
              ))}
            </Stack>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
