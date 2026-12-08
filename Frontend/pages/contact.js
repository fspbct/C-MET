import React, { useState } from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import PrintIcon from '@mui/icons-material/Print';
import EmailIcon from '@mui/icons-material/Email';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SendIcon from '@mui/icons-material/Send';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';
import SectionTitle from '@/components/common/SectionTitle';
import { getCentres, getFooterData } from '@/lib/api';
import { validateContactInput } from '@/lib/validation';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  organisation: '',
  centre: 'Pune HQ',
  subject: '',
  message: '',
  honeypot: '',
};

export default function ContactPage({ centres = [], footerData = {} }) {
  const { t } = useTranslation('common');
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [ticketId, setTicketId] = useState('');

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.contact') },
  ];

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setError(t('contactPage.validationRequired'));
      return;
    }

    const validation = validateContactInput(form);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setError('Please correct the highlighted field error(s) below.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t('contactPage.validationRequired'));
      } else {
        setTicketId(data.ticketId || 'CMET-INQ');
        setForm(INITIAL_FORM);
      }
    } catch {
      setError('Unable to submit inquiry at the moment. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <Seo
        title={t('contactPage.title')}
        description="Contact addresses, telephone, email, campus coordinates, and citizen inquiry form for C-MET Pune HQ, Hyderabad, and Thrissur laboratories."
      />

      <PageHero
        title={t('contactPage.title')}
        subtitle={t('contactPage.subtitle')}
        breadcrumbs={breadcrumbs}
      />

      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            mb: 5,
            bgcolor: 'background.subtle',
            borderLeft: 4,
            borderColor: 'primary.main',
            borderRadius: 1,
          }}
        >
          <Typography variant="body1" sx={{ fontSize: '1.05rem', lineHeight: 1.7 }}>
            {t('contactPage.lead')}
          </Typography>
          {footerData?.contact?.workingHours && (
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
              <AccessTimeIcon fontSize="small" color="primary" />
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                {t('footer.workingHours')}: {footerData.contact.workingHours}
              </Typography>
            </Stack>
          )}
        </Paper>

        {/* Laboratory Contact Cards */}
        <SectionTitle title={t('contactPage.centresTitle')} />
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {centres.map((lab) => {
            const coords = lab.contact?.coordinates
              ? lab.contact.coordinates.replace(/\s+/g, '')
              : '';
            const mapHref = coords
              ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coords)}`
              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  lab.contact?.address || lab.name
                )}`;

            return (
              <Grid item xs={12} md={4} key={lab.id}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 3,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 2,
                    borderTop: 4,
                    borderTopColor: 'primary.main',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="h6" component="h3" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                      {lab.name}
                    </Typography>
                    <Chip label={lab.shortName} size="small" color="primary" variant="outlined" />
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 2, fontWeight: 600 }}>
                    {lab.centreHead} — {lab.role}
                  </Typography>

                  <Stack spacing={1.5} sx={{ flexGrow: 1 }}>
                    <Stack direction="row" spacing={1.2} alignItems="flex-start">
                      <LocationOnIcon fontSize="small" color="primary" sx={{ mt: 0.3 }} />
                      <Typography variant="body2" color="text.secondary">
                        {lab.contact?.address}
                      </Typography>
                    </Stack>

                    {Array.isArray(lab.contact?.phones) && lab.contact.phones.length > 0 && (
                      <Stack direction="row" spacing={1.2} alignItems="flex-start">
                        <PhoneIcon fontSize="small" color="primary" sx={{ mt: 0.3 }} />
                        <Typography variant="body2">{lab.contact.phones.join(', ')}</Typography>
                      </Stack>
                    )}

                    {Array.isArray(lab.contact?.faxes) && lab.contact.faxes.length > 0 && (
                      <Stack direction="row" spacing={1.2} alignItems="flex-start">
                        <PrintIcon fontSize="small" color="action" sx={{ mt: 0.3 }} />
                        <Typography variant="body2" color="text.secondary">
                          Fax: {lab.contact.faxes.join(', ')}
                        </Typography>
                      </Stack>
                    )}

                    {lab.contact?.email && (
                      <Stack direction="row" spacing={1.2} alignItems="center">
                        <EmailIcon fontSize="small" color="primary" />
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {lab.contact.email}
                        </Typography>
                      </Stack>
                    )}
                  </Stack>

                  <Divider sx={{ my: 2 }} />
                  <Button
                    variant="outlined"
                    size="small"
                    href={mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    endIcon={<OpenInNewIcon />}
                    fullWidth
                  >
                    {t('contactPage.viewMap')}
                  </Button>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        {/* Citizen & Industry Inquiry Form */}
        <Paper
          id="inquiry-form"
          variant="outlined"
          sx={{ p: { xs: 3, md: 4 }, borderRadius: 2, maxWidth: 900, mx: 'auto' }}
        >
          <Typography variant="h5" component="h2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 0.5 }}>
            {t('contactPage.formTitle')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {t('contactPage.formSubtitle')}
          </Typography>

          {ticketId ? (
            <Alert
              severity="success"
              action={
                <Button color="inherit" size="small" onClick={() => setTicketId('')}>
                  {t('contactPage.resetButton')}
                </Button>
              }
            >
              {t('contactPage.successPrefix')} <strong>{ticketId}</strong>
            </Alert>
          ) : (
            <Box component="form" onSubmit={handleSubmit} noValidate>
              {error && (
                <Alert severity="error" sx={{ mb: 2.5 }}>
                  {error}
                </Alert>
              )}

              {/* Honeypot field hidden from human users */}
              <Box sx={{ display: 'none' }} aria-hidden="true">
                <TextField
                  label="Leave blank"
                  value={form.honeypot}
                  onChange={handleChange('honeypot')}
                  tabIndex={-1}
                />
              </Box>

              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label={t('contactPage.nameLabel')}
                    id="contact-name"
                    required
                    fullWidth
                    value={form.name}
                    onChange={handleChange('name')}
                    error={Boolean(fieldErrors.name)}
                    helperText={fieldErrors.name || ''}
                    inputProps={{ maxLength: 120 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label={t('contactPage.emailLabel')}
                    id="contact-email"
                    type="email"
                    required
                    fullWidth
                    value={form.email}
                    onChange={handleChange('email')}
                    error={Boolean(fieldErrors.email)}
                    helperText={fieldErrors.email || ''}
                    inputProps={{ maxLength: 120 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label={t('contactPage.phoneLabel')}
                    id="contact-phone"
                    fullWidth
                    value={form.phone}
                    onChange={handleChange('phone')}
                    error={Boolean(fieldErrors.phone)}
                    helperText={fieldErrors.phone || 'Optional (7-15 digits)'}
                    inputProps={{ maxLength: 20 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label={t('contactPage.orgLabel')}
                    id="contact-org"
                    fullWidth
                    value={form.organisation}
                    onChange={handleChange('organisation')}
                    error={Boolean(fieldErrors.organisation)}
                    helperText={fieldErrors.organisation || ''}
                    inputProps={{ maxLength: 160 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel id="contact-centre-label">{t('contactPage.centreLabel')}</InputLabel>
                    <Select
                      labelId="contact-centre-label"
                      id="contact-centre"
                      label={t('contactPage.centreLabel')}
                      value={form.centre}
                      onChange={handleChange('centre')}
                    >
                      <MenuItem value="Pune HQ">HQ cum Pune Laboratory</MenuItem>
                      <MenuItem value="Hyderabad">Hyderabad Laboratory</MenuItem>
                      <MenuItem value="Thrissur">Thrissur Laboratory</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label={t('contactPage.subjectLabel')}
                    id="contact-subject"
                    required
                    fullWidth
                    value={form.subject}
                    onChange={handleChange('subject')}
                    error={Boolean(fieldErrors.subject)}
                    helperText={fieldErrors.subject || ''}
                    inputProps={{ maxLength: 200 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label={t('contactPage.messageLabel')}
                    id="contact-message"
                    required
                    fullWidth
                    multiline
                    rows={4}
                    value={form.message}
                    onChange={handleChange('message')}
                    error={Boolean(fieldErrors.message)}
                    helperText={fieldErrors.message || 'Minimum 10 characters'}
                    inputProps={{ maxLength: 2000 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={submitting}
                    endIcon={<SendIcon />}
                    sx={{ fontWeight: 700, px: 4 }}
                  >
                    {submitting ? t('contactPage.submittingButton') : t('contactPage.submitButton')}
                  </Button>
                </Grid>
              </Grid>
            </Box>
          )}
        </Paper>
      </Container>
    </AppLayout>
  );
}

export async function getStaticProps({ locale }) {
  const [centres, footerData] = await Promise.all([
    getCentres(locale || 'en'),
    getFooterData(locale || 'en'),
  ]);

  return {
    props: {
      centres,
      footerData,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}
