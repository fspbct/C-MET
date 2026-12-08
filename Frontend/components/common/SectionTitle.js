import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

/**
 * Standardized Section Heading with Brand Indicator
 * @param {{ title: string, subtitle?: string, align?: 'left'|'center'|'right', action?: React.ReactNode }} props
 */
export default function SectionTitle({ title, subtitle, align = 'left', action, sx = {} }) {
  const isCenter = align === 'center';

  return (
    <Box sx={{ mb: { xs: 3, md: 4 }, ...sx }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent={isCenter ? 'center' : 'space-between'}
        alignItems={isCenter ? 'center' : 'flex-end'}
        spacing={2}
      >
        <Box sx={{ textAlign: align }}>
          <Typography
            variant="h2"
            component="h2"
            sx={{
              fontWeight: 700,
              color: 'secondary.main',
              position: 'relative',
              display: 'inline-block',
              pb: 1,
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: 0,
                left: isCenter ? '25%' : 0,
                width: isCenter ? '50%' : 60,
                height: 3,
                bgcolor: 'primary.main',
                borderRadius: 2,
              },
            }}
          >
            {title}
          </Typography>

          {subtitle && (
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mt: 1.5, maxWidth: isCenter ? 700 : 'none', mx: isCenter ? 'auto' : 0 }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
      </Stack>
    </Box>
  );
}
