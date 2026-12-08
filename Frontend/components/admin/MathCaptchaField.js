import React, { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import RefreshIcon from '@mui/icons-material/Refresh';
import SecurityIcon from '@mui/icons-material/Security';

/**
 * Reusable Math CAPTCHA Widget backed by GET /api/auth/captcha
 */
export default function MathCaptchaField({
  value = '',
  onChange,
  onTokenChange,
  refreshKey = 0,
  size = 'medium',
}) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const loadChallenge = useCallback(async () => {
    setLoading(true);
    setFetchError(false);
    try {
      if (typeof window === 'undefined' || typeof window.fetch !== 'function') {
        setLoading(false);
        return;
      }
      const res = await window.fetch('/api/auth/captcha', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data?.captchaToken || !data?.question) {
        setFetchError(true);
        onTokenChange?.('');
      } else {
        setQuestion(data.question);
        onTokenChange?.(data.captchaToken);
        onChange?.('');
      }
    } catch {
      setFetchError(true);
      onTokenChange?.('');
    } finally {
      setLoading(false);
    }
  }, [onChange, onTokenChange]);

  useEffect(() => {
    loadChallenge();
  }, [loadChallenge, refreshKey]);

  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.subtle',
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <SecurityIcon fontSize="small" color="primary" />
          <Typography variant="caption" sx={{ fontWeight: 700, color: 'secondary.main' }}>
            Security Verification (Math CAPTCHA)
          </Typography>
        </Stack>
        <Tooltip title="Refresh math question">
          <IconButton
            size="small"
            onClick={loadChallenge}
            disabled={loading}
            aria-label="Refresh CAPTCHA"
          >
            <RefreshIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
        <Box
          sx={{
            px: 2,
            py: 1,
            borderRadius: 1.5,
            bgcolor: 'background.paper',
            border: 1,
            borderColor: 'primary.light',
            minWidth: 135,
            textAlign: 'center',
            userSelect: 'none',
          }}
        >
          {loading ? (
            <Skeleton variant="text" width={90} sx={{ mx: 'auto' }} />
          ) : fetchError ? (
            <Typography variant="caption" color="error.main" sx={{ fontWeight: 600 }}>
              Unavailable
            </Typography>
          ) : (
            <Typography
              variant="subtitle1"
              component="span"
              sx={{ fontWeight: 800, fontFamily: 'monospace', color: 'primary.dark', letterSpacing: 1 }}
            >
              {question}
            </Typography>
          )}
        </Box>

        <TextField
          label="CAPTCHA Answer"
          id="captcha-answer"
          placeholder="Enter result"
          type="number"
          required
          fullWidth
          size={size}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          inputProps={{ inputMode: 'numeric', 'aria-label': 'CAPTCHA Answer' }}
        />
      </Stack>
    </Box>
  );
}
