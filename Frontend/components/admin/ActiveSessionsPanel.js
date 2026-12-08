import React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import DevicesIcon from '@mui/icons-material/Devices';
import LogoutIcon from '@mui/icons-material/Logout';

function formatTimestamp(isoOrMs) {
  if (!isoOrMs) return '—';
  const d = new Date(isoOrMs);
  if (Number.isNaN(d.getTime())) return String(isoOrMs);
  return d.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });
}

function summarizeDevice(ua = '') {
  const s = String(ua);
  if (!s) return 'Unknown Device';
  const browser = /Edg\//.test(s)
    ? 'Edge'
    : /Chrome\//.test(s)
      ? 'Chrome'
      : /Firefox\//.test(s)
        ? 'Firefox'
        : /Safari\//.test(s)
          ? 'Safari'
          : 'Browser';
  const os = /Windows/.test(s)
    ? 'Windows'
    : /Android/.test(s)
      ? 'Android'
      : /iPhone|iPad/.test(s)
        ? 'iOS'
        : /Mac OS/.test(s)
          ? 'macOS'
          : /Linux/.test(s)
            ? 'Linux'
            : 'Device';
  return `${browser} on ${os}`;
}

export default function ActiveSessionsPanel({
  sessions = [],
  currentJti = null,
  loading = false,
  onRevokeSession,
  onRevokeAll,
}) {
  return (
    <Box>
      <Paper
        variant="outlined"
        sx={{
          p: 2.5,
          mb: 2,
          borderRadius: 2,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { sm: 'center' },
          gap: 2,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <DevicesIcon color="primary" />
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'secondary.main' }}>
              Active Login Sessions ({sessions.length})
            </Typography>
            <Typography variant="caption" color="text.secondary">
              View all devices and IP addresses currently signed into your account, and sign out
              individually or all at once.
            </Typography>
          </Box>
        </Stack>

        <Button
          variant="contained"
          color="error"
          size="small"
          startIcon={<LogoutIcon />}
          disabled={loading || sessions.length === 0}
          onClick={onRevokeAll}
          sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
        >
          Log Out All Sessions
        </Button>
      </Paper>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small" aria-label="Active login sessions">
          <TableHead sx={{ bgcolor: 'action.hover' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>IP Address</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Device / Browser</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Login Timestamp</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Expires</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">
                Action
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  {loading ? 'Loading active sessions...' : 'No active tracked sessions found.'}
                </TableCell>
              </TableRow>
            ) : (
              sessions.map((s) => {
                const isCurrent = currentJti && String(s.jti) === String(currentJti);
                return (
                  <TableRow key={s.jti} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          label={s.ip || 'unknown'}
                          size="small"
                          variant="outlined"
                          sx={{ fontFamily: 'monospace', fontWeight: 700 }}
                        />
                        {isCurrent && (
                          <Chip
                            label="Current Session"
                            size="small"
                            color="success"
                            sx={{ fontWeight: 700 }}
                          />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {summarizeDevice(s.userAgent)}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                      >
                        {s.userAgent}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{formatTimestamp(s.createdAt)}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                        {s.createdAt}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{formatTimestamp(s.expiresAt)}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        startIcon={<LogoutIcon fontSize="small" />}
                        onClick={() => onRevokeSession(s.jti)}
                      >
                        {isCurrent ? 'Log Out (This)' : 'Log Out Session'}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
