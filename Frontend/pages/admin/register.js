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
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import AuthPortalShell from '@/components/admin/AuthPortalShell';
import MathCaptchaField from '@/components/admin/MathCaptchaField';
import { getSessionFromRequest } from '@/lib/cms/auth';
import { validateRegisterInput } from '@/lib/validation';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    centre: 'Pune HQ',
    designation: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaRefresh, setCaptchaRefresh] = useState(0);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (!form.name.trim() || !form.username.trim() || !form.password) {
      setError('Full name, username, and password are required.');
      return;
    }

    const validation = validateRegisterInput(
      { ...form, captchaToken, captchaAnswer },
      { requireConfirm: true, requireCaptcha: false }
    );
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setError('Please correct the highlighted field error(s) below.');
      return;
    }

    if (!captchaToken || String(captchaAnswer).trim() === '') {
      setError('Please solve the math CAPTCHA before registering.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          username: form.username,
          email: form.email,
          centre: form.centre,
          designation: form.designation,
          password: form.password,
          captchaToken,
          captchaAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        setCaptchaRefresh((k) => k + 1);
        setLoading(false);
        return;
      }
      router.push('/admin');
    } catch {
      setError('Unable to reach registration service.');
      setCaptchaRefresh((k) => k + 1);
      setLoading(false);
    }
  };

  return (
    <AppLayout breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Login', href: '/admin/login' }, { label: 'Register' }]}>
      <Seo
        title="Register — C-MET"
        description="Create a new staff account for the C-MET portal."
      />

      <AuthPortalShell
        heading="Create Account"
        subheading="Register with your institutional profile to draft notices, tenders, jobs, and gallery uploads."
        panelTitle="Contributor Onboarding"
        panelDescription="New accounts are provisioned with the Admin author role and submitted drafts follow Reviewer approval before publishing."
        panelBadge="New Account Registration"
      >
        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.5}>
            {/* Group 1: Profile & Laboratory Identity */}
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.subtle' }}>
              <Typography
                variant="caption"
                color="primary.main"
                sx={{ fontWeight: 800, display: 'block', mb: 1.5, textTransform: 'uppercase', letterSpacing: '0.04em' }}
              >
                1. Institutional Profile
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Full Name"
                    id="reg-name"
                    required
                    fullWidth
                    size="small"
                    value={form.name}
                    onChange={handleChange('name')}
                    error={Boolean(fieldErrors.name)}
                    helperText={fieldErrors.name || ''}
                    inputProps={{ maxLength: 120 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <BadgeOutlinedIcon color="primary" fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Username"
                    id="reg-username"
                    required
                    fullWidth
                    size="small"
                    value={form.username}
                    onChange={handleChange('username')}
                    error={Boolean(fieldErrors.username)}
                    helperText={fieldErrors.username || '3-40 lowercase chars (a-z, 0-9, ., _, -)'}
                    inputProps={{ maxLength: 40 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineIcon color="primary" fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Official Email"
                    id="reg-email"
                    type="email"
                    fullWidth
                    size="small"
                    value={form.email}
                    onChange={handleChange('email')}
                    error={Boolean(fieldErrors.email)}
                    helperText={fieldErrors.email || ''}
                    inputProps={{ maxLength: 120 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlinedIcon color="primary" fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small" sx={{ bgcolor: 'background.paper', borderRadius: 1 }}>
                    <InputLabel id="reg-centre-label">Centre / Lab</InputLabel>
                    <Select
                      labelId="reg-centre-label"
                      id="reg-centre"
                      label="Centre / Lab"
                      value={form.centre}
                      onChange={handleChange('centre')}
                    >
                      <MenuItem value="Pune HQ">Pune HQ</MenuItem>
                      <MenuItem value="Hyderabad">Hyderabad</MenuItem>
                      <MenuItem value="Thrissur">Thrissur</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Designation"
                    id="reg-designation"
                    fullWidth
                    size="small"
                    value={form.designation}
                    onChange={handleChange('designation')}
                    error={Boolean(fieldErrors.designation)}
                    helperText={fieldErrors.designation || ''}
                    inputProps={{ maxLength: 120 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <WorkOutlineIcon color="primary" fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Group 2: Credentials & Verification */}
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.subtle' }}>
              <Typography
                variant="caption"
                color="primary.main"
                sx={{ fontWeight: 800, display: 'block', mb: 1.5, textTransform: 'uppercase', letterSpacing: '0.04em' }}
              >
                2. Account Security &amp; Verification
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Password"
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    fullWidth
                    size="small"
                    value={form.password}
                    onChange={handleChange('password')}
                    error={Boolean(fieldErrors.password)}
                    helperText={fieldErrors.password || '8+ chars: upper, lower, number & symbol'}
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
                    sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Confirm Password"
                    id="reg-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    required
                    fullWidth
                    size="small"
                    value={form.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    error={Boolean(fieldErrors.confirmPassword)}
                    helperText={fieldErrors.confirmPassword || ''}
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
                            aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                            onClick={() => setShowConfirm((prev) => !prev)}
                            edge="end"
                            size="small"
                          >
                            {showConfirm ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <MathCaptchaField
                    value={captchaAnswer}
                    onChange={setCaptchaAnswer}
                    onTokenChange={setCaptchaToken}
                    refreshKey={captchaRefresh}
                    size="small"
                  />
                </Grid>
              </Grid>
            </Paper>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              disabled={loading}
              startIcon={<PersonAddOutlinedIcon />}
              sx={{
                fontWeight: 800,
                py: 1.4,
                borderRadius: 2,
                boxShadow: 3,
                '&:hover': { boxShadow: 5 },
              }}
            >
              {loading ? 'Creating account...' : 'Register Account'}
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
            Already have a registered portal account?
          </Typography>
          <Link component={NextLink} href="/admin/login" underline="hover" sx={{ fontWeight: 800, color: 'primary.main' }}>
            Sign In to Login →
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
