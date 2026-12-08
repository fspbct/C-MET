import React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Breadcrumbs from '@/components/layout/Breadcrumbs';

/**
 * Common Hero Banner for Interior Pages
 * @param {{ title: string, subtitle?: string, breadcrumbs?: Array<{label: string, href?: string}>, bgImage?: string }} props
 */
export default function PageHero({ title, subtitle, breadcrumbs }) {
  return (
    <Box
      sx={{
        bgcolor: 'secondary.main',
        color: 'secondary.contrastText',
        py: { xs: 4, md: 5 },
        position: 'relative',
        borderBottom: 3,
        borderColor: 'primary.main',
      }}
    >
      <Container maxWidth="xl">
        <Typography
          variant="h1"
          component="h1"
          sx={{
            fontSize: { xs: '1.75rem', md: '2.5rem' },
            fontWeight: 700,
            color: 'inherit',
            mb: subtitle ? 1 : 0,
          }}
        >
          {title}
        </Typography>

        {subtitle && (
          <Typography
            variant="h6"
            component="p"
            sx={{
              color: 'rgba(255, 255, 255, 0.85)',
              fontWeight: 400,
              maxWidth: 800,
              fontSize: { xs: '1rem', md: '1.15rem' },
            }}
          >
            {subtitle}
          </Typography>
        )}

        {breadcrumbs && (
          <Box sx={{ mt: 2, '& a': { color: 'rgba(255,255,255,0.85) !important' } }}>
            <Breadcrumbs items={breadcrumbs} />
          </Box>
        )}
      </Container>
    </Box>
  );
}
