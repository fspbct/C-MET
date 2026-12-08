import React, { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import PersonIcon from '@mui/icons-material/Person';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import RateReviewIcon from '@mui/icons-material/RateReview';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import LoginIcon from '@mui/icons-material/Login';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import AuthPortalShell from '@/components/admin/AuthPortalShell';
import MathCaptchaField from '@/components/admin/MathCaptchaField';
import { getSessionFromRequest } from '@/lib/cms/auth';
import { validateLoginInput } from '@/lib/validation';

const ROLE_TABS = [
  {
    value: 'admin',
    label: 'Admin',
    icon: <PersonIcon fontSize="small" />,
    description: 'Draft and submit tenders, jobs, projects, gallery photos, and PDFs for approval.',
  },
  {
    value: 'reviewer',
    label: 'Reviewer',
    icon: <RateReviewIcon fontSize="small" />,
    description: 'Verify submitted drafts, review bilingual content, and publish approved records.',
  },
  {
    value: 'super_admin',
    label: 'Super Admin',
    icon: <VerifiedUserIcon fontSize="small" />,
    description: 'Full institutional governance, role management, analytics, and archival control.',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [roleTab, setRoleTab] = useState('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaRefresh, setCaptchaRefresh] = useState(0);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const activeRole = ROLE_TABS.find((r) => r.value === roleTab) || ROLE_TABS[0];

  const handleRoleChange = (_e, nextRole) => {
    setRoleTab(nextRole);
    setError('');
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    const validation = validateLoginInput({
      username,
      password,
      role: roleTab,
      captchaToken: captchaToken || 'pending',
      captchaAnswer: captchaAnswer || '0',
    });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setError(validation.errors.captcha || 'Please correct the highlighted field error(s) below.');
      return;
    }
    if (!captchaToken || String(captchaAnswer).trim() === '') {
      setError('Please solve the math CAPTCHA before signing in.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          role: roleTab,
          captchaToken,
          captchaAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed. Please check your credentials.');
        setCaptchaRefresh((k) => k + 1);
        setLoading(false);
        return;
      }
      router.push('/admin');
    } catch {
      setError('Unable to reach authentication service.');
      setCaptchaRefresh((k) => k + 1);
      setLoading(false);
    }
  };

  return (
    <AppLayout breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Login' }]}>
      <Seo
        title="Login — C-MET"
        description="Sign in to the Centre for Materials for Electronics Technology (C-MET) portal."
      />

      <AuthPortalShell
        heading="Sign In"
        subheading="Select your institutional role tab and verify your credentials to access the workspace."
        panelTitle="Unified Portal Access"
        panelDescription="Sign in to manage C-MET notices, procurement tenders, research portfolios, photo galleries, and analytics."
        panelBadge="Authorized Staff Portal"
      >
        {/* Role Switcher Tabs (Vikaspedia-inspired segmented selector) */}
        <Box sx={{ mb: 2.5 }}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontWeight: 700, display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: '0.04em' }}
          >
            Select Access Role
          </Typography>
          <Paper
            elevation={0}
            sx={{
              p: 0.6,
              bgcolor: 'background.subtle',
              borderRadius: 2.5,
              border: 1,
              borderColor: 'divider',
            }}
          >
            <Tabs
              value={roleTab}
              onChange={handleRoleChange}
              variant="fullWidth"
              aria-label="Login role tabs"
              TabIndicatorProps={{ style: { display: 'none' } }}
              sx={{
                minHeight: 44,
                '& .MuiTab-root': {
                  minHeight: 42,
                  borderRadius: 2,
                  fontWeight: 700,
                  fontSize: { xs: '0.78rem', sm: '0.88rem' },
                  color: 'text.secondary',
                  transition: 'all 0.2s ease',
                },
                '& .MuiTab-root.Mui-selected': {
                  bgcolor: 'background.paper',
                  color: 'primary.main',
                  boxShadow: 2,
                },
              }}
            >
              {ROLE_TABS.map((tab) => (
                <Tab
                  key={tab.value}
                  value={tab.value}
                  icon={tab.icon}
                  iconPosition="start"
                  label={tab.label}
                />
              ))}
            </Tabs>
          </Paper>
        </Box>

        <Alert
          severity="info"
          icon={activeRole.icon}
          sx={{ mb: 2.5, py: 0.75, borderRadius: 2, border: 1, borderColor: 'info.light' }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700 }}>
            {activeRole.label} Privileges:
          </Typography>{' '}
          <Typography variant="caption" color="text.secondary">
            {activeRole.description}
          </Typography>
        </Alert>

        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.25}>
            <TextField
              label="Username"
              id="login-username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (fieldErrors.username) setFieldErrors((p) => ({ ...p, username: '' }));
              }}
              error={Boolean(fieldErrors.username)}
              helperText={fieldErrors.username || '3-40 letters, numbers, ., _, or -'}
              inputProps={{ maxLength: 40 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon color="primary" fontSize="small" />
                  </InputAdornment>
                ),
              }}
              required
              fullWidth
              autoComplete="username"
            />
            <TextField
              label="Password"
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
              }}
              error={Boolean(fieldErrors.password)}
              helperText={fieldErrors.password || ''}
              inputProps={{ maxLength: 100 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon color="primary" fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              required
              fullWidth
              autoComplete="current-password"
            />

            <MathCaptchaField
              value={captchaAnswer}
              onChange={setCaptchaAnswer}
              onTokenChange={setCaptchaToken}
              refreshKey={captchaRefresh}
              size="small"
            />

            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              disabled={loading}
              startIcon={<LoginIcon />}
              sx={{
                fontWeight: 800,
                py: 1.4,
                borderRadius: 2,
                boxShadow: 3,
                '&:hover': { boxShadow: 5 },
              }}
            >
              {loading ? 'Signing in...' : `Sign In as ${activeRole.label}`}
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, px: 1 }}>
            OR
          </Typography>
        </Divider>

        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 2,
            bgcolor: 'background.subtle',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { sm: 'center' },
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
            New staff member or contributor?
          </Typography>
          <Link component={NextLink} href="/admin/register" underline="hover" sx={{ fontWeight: 800, color: 'primary.main' }}>
            Create an Account →
          </Link>
        </Paper>
      </AuthPortalShell>
    </AppLayout>
  );
}

export async function getServerSideProps({ req, locale }) {
  const session = getSessionFromRequest(req);
  if (session) {
    return {
      redirect: {
        destination: '/admin',
        permanent: false,
      },
    };
  }
  return {
    props: {
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
