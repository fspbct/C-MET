import React, { useState } from 'react';
import NextLink from 'next/link';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ContrastIcon from '@mui/icons-material/Contrast';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useAccessibility } from '@/pages/_app';
import ReadAloudButton from '@/components/ai/ReadAloudButton';

/**
 * Unified Accessibility Tools Dropdown Component
 * Consolidates text sizing (A-/A/A+), High Contrast toggle, Read Aloud, and Screen Reader Access.
 */
export default function AccessibilityToolsMenu() {
  const { t } = useTranslation('common');
  const { contrastMode, toggleContrast, fontScale, increaseFont, decreaseFont, resetFont } =
    useAccessibility();
  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);
  const handleOpen = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        onClick={handleOpen}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? 'accessibility-tools-popover' : undefined}
        startIcon={<AccessibilityNewIcon sx={{ fontSize: '0.95rem !important' }} />}
        endIcon={<KeyboardArrowDownIcon sx={{ fontSize: '0.9rem !important' }} />}
        sx={{
          color: 'inherit',
          borderColor: 'rgba(255, 255, 255, 0.35)',
          height: 26,
          px: 1.25,
          fontSize: '0.74rem',
          fontWeight: 600,
          textTransform: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {t('accessibility.tools')}
      </Button>

      <Popover
        id="accessibility-tools-popover"
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            p: 2,
            width: 280,
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
          },
        }}
      >
        <Stack spacing={1.75}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main' }}>
            {t('accessibility.tools')}
          </Typography>

          {/* Text Size Controls */}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75, fontWeight: 600 }}>
              {t('accessibility.fontSize')}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                fullWidth
                onClick={decreaseFont}
                variant={fontScale < 1.0 ? 'contained' : 'outlined'}
                aria-label={t('accessibility.decreaseFont')}
              >
                A-
              </Button>
              <Button
                size="small"
                fullWidth
                onClick={resetFont}
                variant={fontScale === 1.0 ? 'contained' : 'outlined'}
                aria-label={t('accessibility.normalFont')}
              >
                A
              </Button>
              <Button
                size="small"
                fullWidth
                onClick={increaseFont}
                variant={fontScale > 1.0 ? 'contained' : 'outlined'}
                aria-label={t('accessibility.increaseFont')}
              >
                A+
              </Button>
            </Stack>
          </Box>

          <Divider />

          {/* Contrast Mode Toggle */}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75, fontWeight: 600 }}>
              {t('accessibility.contrastLabel')}
            </Typography>
            <Button
              size="small"
              fullWidth
              onClick={toggleContrast}
              variant={contrastMode === 'high-contrast' ? 'contained' : 'outlined'}
              startIcon={<ContrastIcon fontSize="small" />}
            >
              {contrastMode === 'light'
                ? t('accessibility.highContrast')
                : t('accessibility.normalContrast')}
            </Button>
          </Box>

          <Divider />

          {/* Read Aloud & Screen Reader */}
          <Stack spacing={1}>
            <Box sx={{ '& button': { width: '100%', justifyContent: 'center' } }}>
              <ReadAloudButton />
            </Box>
            <NextLink href="/accessibility" passHref legacyBehavior>
              <Button
                size="small"
                fullWidth
                variant="text"
                onClick={handleClose}
                startIcon={<VisibilityIcon fontSize="small" />}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {t('accessibility.screenReader')}
              </Button>
            </NextLink>
          </Stack>
        </Stack>
      </Popover>
    </>
  );
}
