import React, { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import PublicIcon from '@mui/icons-material/Public';
import LockIcon from '@mui/icons-material/Lock';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import EventIcon from '@mui/icons-material/Event';
import PersonIcon from '@mui/icons-material/Person';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import CollectionsIcon from '@mui/icons-material/Collections';

import { validateGalleryPhotoInput } from '@/lib/validation';

const MAX_GALLERY_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

const EMPTY_PHOTO_FORM = {
  titleEn: '',
  titleHi: '',
  captionEn: '',
  event: '',
  eventDate: new Date().toISOString().slice(0, 10),
  centre: 'Pune',
  visibility: 'public',
  imageUrl: '',
  sizeKb: 0,
  fileName: '',
};

/**
 * Authenticated Photo Gallery Manager Panel for Admin, Reviewer, and Super Admin.
 */
export default function GalleryManagerPanel({
  items = [],
  facets = {},
  sessionUser = {},
  loading = false,
  onReload,
}) {
  const [scopeFilter, setScopeFilter] = useState('all'); // all | mine | private | public
  const [eventFilter, setEventFilter] = useState('all');
  const [centreFilter, setCentreFilter] = useState('all');
  const [uploaderFilter, setUploaderFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');

  const [uploadOpen, setUploadOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PHOTO_FORM);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [actionMsg, setActionMsg] = useState({ type: '', text: '' });
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const currentUsername = String(sessionUser.username || '').toLowerCase();
  const isSuperAdmin = sessionUser.role === 'super_admin';

  const eventsList = facets.events || [];
  const centresList = facets.centres || ['Pune', 'Hyderabad', 'Thrissur', 'All Centres'];
  const uploadersList = facets.uploaders || [];

  const filteredItems = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return items.filter((item) => {
      const vis = item.visibility === 'private' ? 'private' : 'public';
      const isMine = String(item.uploadedBy || '').toLowerCase() === currentUsername;

      if (scopeFilter === 'mine' && !isMine) return false;
      if (scopeFilter === 'private' && !(vis === 'private' && isMine)) return false;
      if (scopeFilter === 'public' && vis !== 'public') return false;
      if (eventFilter !== 'all' && String(item.event || '').toLowerCase() !== eventFilter.toLowerCase()) {
        return false;
      }
      if (centreFilter !== 'all' && String(item.centre || '').toLowerCase() !== centreFilter.toLowerCase()) {
        return false;
      }
      if (uploaderFilter !== 'all' && String(item.uploadedBy || '').toLowerCase() !== uploaderFilter.toLowerCase()) {
        return false;
      }
      const dt = String(item.eventDate || '').slice(0, 10);
      if (dateFrom && (!dt || dt < dateFrom)) return false;
      if (dateTo && (!dt || dt > dateTo)) return false;

      if (needle) {
        const hay = `${item.titleText || ''} ${item.captionText || ''} ${item.event || ''} ${item.centre || ''} ${item.uploadedByName || ''}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [items, scopeFilter, eventFilter, centreFilter, uploaderFilter, dateFrom, dateTo, search, currentUsername]);

  const handleOpenUpload = () => {
    setForm({ ...EMPTY_PHOTO_FORM, eventDate: new Date().toISOString().slice(0, 10) });
    setFormError('');
    setFieldErrors({});
    setUploadOpen(true);
  };

  const handleFieldChange = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.includes('.') ? `.${file.name.split('.').pop().toLowerCase()}` : '';
    if (!ALLOWED_IMAGE_EXT.includes(ext)) {
      setFormError('Images only: please select a JPG, JPEG, PNG, or WEBP file.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_GALLERY_BYTES) {
      setFormError('Photo size must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    setUploadingFile(true);
    setFormError('');
    try {
      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          base64Data,
          category: 'gallery',
          imageOnly: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Image upload failed.');
      } else if (data.file?.url) {
        setForm((prev) => ({
          ...prev,
          imageUrl: data.file.url,
          sizeKb: data.file.sizeKb || Math.round(file.size / 1024),
          fileName: data.file.name || file.name,
        }));
        setFieldErrors((prev) => ({ ...prev, imageUrl: '' }));
      }
    } catch {
      setFormError('Failed to upload image file.');
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleSavePhoto = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    const payload = {
      title: { en: form.titleEn.trim(), hi: form.titleHi.trim() || form.titleEn.trim() },
      caption: { en: form.captionEn.trim(), hi: form.captionEn.trim() },
      event: form.event.trim(),
      eventDate: form.eventDate,
      centre: form.centre,
      visibility: form.visibility,
      imageUrl: form.imageUrl,
      sizeKb: form.sizeKb,
    };

    const validation = validateGalleryPhotoInput(payload, { isPatch: false });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setFormError(validation.errors.imageUrl || 'Please complete the highlighted fields.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Failed to save photo.');
        setSaving(false);
        return;
      }
      setUploadOpen(false);
      setActionMsg({
        type: 'success',
        text: `Photo uploaded (${form.visibility === 'private' ? 'Private — visible only to you' : 'Public — visible on Photo Gallery'}).`,
      });
      if (onReload) await onReload();
    } catch {
      setFormError('Unable to reach Photo Gallery API.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (item) => {
    const nextVis = item.visibility === 'private' ? 'public' : 'private';
    setActionMsg({ type: '', text: '' });
    try {
      const res = await fetch('/api/gallery', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, visibility: nextVis }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update visibility');
      setActionMsg({
        type: 'success',
        text: `Photo visibility changed to ${nextVis.toUpperCase()}.`,
      });
      if (onReload) await onReload();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message });
    }
  };

  const handleDeletePhoto = async (item) => {
    setActionMsg({ type: '', text: '' });
    try {
      const res = await fetch(`/api/gallery?id=${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete photo');
      setActionMsg({ type: 'success', text: 'Photo removed from gallery.' });
      if (onReload) await onReload();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message });
    }
  };

  const resetFilters = () => {
    setScopeFilter('all');
    setEventFilter('all');
    setCentreFilter('all');
    setUploaderFilter('all');
    setDateFrom('');
    setDateTo('');
    setSearch('');
  };

  return (
    <Stack spacing={3}>
      {/* Header & Upload CTA */}
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ sm: 'center' }}
          spacing={2}
          sx={{ mb: 2 }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center">
            <CollectionsIcon color="primary" />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                Photo Gallery Manager
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Upload JPG/PNG/WEBP images (max 5 MB), tag event/date/centre, and set Public or Private visibility.
              </Typography>
            </Box>
          </Stack>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddPhotoAlternateIcon />}
            onClick={handleOpenUpload}
            sx={{ fontWeight: 700, alignSelf: { xs: 'flex-start', sm: 'auto' } }}
          >
            Upload Photo
          </Button>
        </Stack>

        {/* Visibility / Ownership Scope Pills */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
          {[
            { key: 'all', label: 'All Accessible' },
            { key: 'mine', label: 'My Uploads' },
            { key: 'private', label: 'My Private Only' },
            { key: 'public', label: 'Public Gallery' },
          ].map((pill) => (
            <Chip
              key={pill.key}
              label={pill.label}
              clickable
              color={scopeFilter === pill.key ? 'primary' : 'default'}
              variant={scopeFilter === pill.key ? 'filled' : 'outlined'}
              onClick={() => setScopeFilter(pill.key)}
              sx={{ fontWeight: 700 }}
            />
          ))}
        </Stack>

        {/* Event, Centre, Uploader & Date Filters */}
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search title, event, caption..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Event"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
            >
              <MenuItem value="all">All Events</MenuItem>
              {eventsList.map((ev) => (
                <MenuItem key={ev} value={ev}>
                  {ev}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Centre"
              value={centreFilter}
              onChange={(e) => setCentreFilter(e.target.value)}
            >
              <MenuItem value="all">All Centres</MenuItem>
              {centresList.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Uploaded By"
              value={uploaderFilter}
              onChange={(e) => setUploaderFilter(e.target.value)}
            >
              <MenuItem value="all">All Uploaders</MenuItem>
              {uploadersList.map((u) => (
                <MenuItem key={u.username} value={u.username}>
                  {u.name} ({u.username})
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={6} sm={5} md={1.25}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="From"
              InputLabelProps={{ shrink: true }}
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </Grid>
          <Grid item xs={6} sm={5} md={1.25}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="To"
              InputLabelProps={{ shrink: true }}
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={2} md={0.5}>
            <Tooltip title="Reset Filters">
              <IconButton onClick={resetFilters} size="small" aria-label="Reset gallery filters">
                <FilterAltOffIcon />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      </Paper>

      {actionMsg.text && (
        <Alert severity={actionMsg.type || 'info'} onClose={() => setActionMsg({ type: '', text: '' })}>
          {actionMsg.text}
        </Alert>
      )}

      {loading && <LinearProgress aria-label="Loading gallery items" />}

      {/* Photos Grid */}
      <Grid container spacing={2.5}>
        {filteredItems.map((item) => {
          const isOwner = String(item.uploadedBy || '').toLowerCase() === currentUsername;
          const canModify = isOwner || (isSuperAdmin && item.visibility !== 'private');
          const title = item.titleText || (typeof item.title === 'object' ? item.title.en : item.title);
          const isPrivate = item.visibility === 'private';

          return (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <Card
                variant="outlined"
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 2.5,
                  borderColor: isPrivate ? 'warning.main' : 'divider',
                }}
              >
                <Box
                  sx={{ position: 'relative', cursor: 'pointer', overflow: 'hidden' }}
                  onClick={() => setPreviewPhoto(item)}
                >
                  <CardMedia
                    component="img"
                    height="190"
                    image={item.imageUrl}
                    alt={title}
                    sx={{ objectFit: 'cover' }}
                  />
                  <Chip
                    size="small"
                    icon={isPrivate ? <LockIcon fontSize="small" /> : <PublicIcon fontSize="small" />}
                    label={isPrivate ? 'Private (Only Me)' : 'Public'}
                    color={isPrivate ? 'warning' : 'success'}
                    sx={{ position: 'absolute', top: 10, left: 10, fontWeight: 700 }}
                  />
                  {item.centre && (
                    <Chip
                      size="small"
                      label={item.centre}
                      sx={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        bgcolor: 'rgba(13, 43, 69, 0.85)',
                        color: '#ffffff',
                        fontWeight: 600,
                      }}
                    />
                  )}
                </Box>

                <CardContent sx={{ flexGrow: 1, p: 2 }}>
                  {item.event && (
                    <Chip label={item.event} size="small" color="primary" variant="outlined" sx={{ mb: 1 }} />
                  )}
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {title}
                  </Typography>
                  <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                    {item.eventDate && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <EventIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          {item.eventDate}
                        </Typography>
                      </Stack>
                    )}
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <PersonIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {item.uploadedByName || item.uploadedBy}
                      </Typography>
                    </Stack>
                  </Stack>
                </CardContent>

                <CardActions sx={{ px: 2, pb: 2, justifyContent: 'space-between' }}>
                  {canModify ? (
                    <>
                      <Button
                        size="small"
                        variant="outlined"
                        color={isPrivate ? 'success' : 'warning'}
                        startIcon={isPrivate ? <PublicIcon /> : <LockIcon />}
                        onClick={() => handleToggleVisibility(item)}
                      >
                        {isPrivate ? 'Make Public' : 'Make Private'}
                      </Button>
                      <Tooltip title="Delete Photo">
                        <IconButton
                          size="small"
                          color="error"
                          aria-label={`Delete ${title}`}
                          onClick={() => handleDeletePhoto(item)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </>
                  ) : (
                    <Typography variant="caption" color="text.secondary">
                      Uploaded by {item.uploadedByName || item.uploadedBy}
                    </Typography>
                  )}
                </CardActions>
              </Card>
            </Grid>
          );
        })}

        {!loading && filteredItems.length === 0 && (
          <Grid item xs={12}>
            <Alert severity="info">
              No gallery photos match your filters. Click &ldquo;Upload Photo&rdquo; to add a new photo.
            </Alert>
          </Grid>
        )}
      </Grid>

      {/* Upload Photo Dialog */}
      <Dialog open={uploadOpen} onClose={() => setUploadOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Upload Photo to C-MET Gallery</DialogTitle>
        <Box component="form" onSubmit={handleSavePhoto} noValidate>
          <DialogContent dividers>
            {formError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {formError}
              </Alert>
            )}

            <Stack spacing={2}>
              {/* Image Drop / Upload Box */}
              <Box
                sx={{
                  p: 2,
                  border: '2px dashed',
                  borderColor: fieldErrors.imageUrl ? 'error.main' : 'primary.light',
                  borderRadius: 2,
                  textAlign: 'center',
                  bgcolor: 'background.subtle',
                }}
              >
                {form.imageUrl ? (
                  <Stack spacing={1} alignItems="center">
                    <Box
                      component="img"
                      src={form.imageUrl}
                      alt="Uploaded preview"
                      sx={{ maxHeight: 170, maxWidth: '100%', borderRadius: 1.5, objectFit: 'contain' }}
                    />
                    <Typography variant="caption" color="success.main" sx={{ fontWeight: 700 }}>
                      {form.fileName} ({form.sizeKb} KB) uploaded cleanly
                    </Typography>
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Allowed image formats only: JPG, JPEG, PNG, WEBP · Max size: <strong>5 MB</strong>
                  </Typography>
                )}

                <Button
                  component="label"
                  variant="contained"
                  color="secondary"
                  size="small"
                  startIcon={<CloudUploadIcon />}
                  disabled={uploadingFile}
                  sx={{ mt: 1 }}
                >
                  {uploadingFile ? 'Uploading Image...' : form.imageUrl ? 'Change Image' : 'Select Image (Max 5 MB)'}
                  <input
                    type="file"
                    hidden
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    onChange={handleImagePick}
                  />
                </Button>
              </Box>

              <TextField
                label="Photo Title (English) *"
                size="small"
                fullWidth
                required
                value={form.titleEn}
                onChange={handleFieldChange('titleEn')}
                error={Boolean(fieldErrors.titleEn)}
                helperText={fieldErrors.titleEn || ''}
                inputProps={{ maxLength: 200 }}
              />

              <TextField
                label="Hindi Title (Optional)"
                size="small"
                fullWidth
                value={form.titleHi}
                onChange={handleFieldChange('titleHi')}
                inputProps={{ maxLength: 260 }}
              />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Event / Occasion Name *"
                    size="small"
                    fullWidth
                    required
                    placeholder="e.g., Foundation Day 2026"
                    value={form.event}
                    onChange={handleFieldChange('event')}
                    error={Boolean(fieldErrors.event)}
                    helperText={fieldErrors.event || ''}
                    inputProps={{ maxLength: 150 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Event Date *"
                    type="date"
                    size="small"
                    fullWidth
                    required
                    InputLabelProps={{ shrink: true }}
                    value={form.eventDate}
                    onChange={handleFieldChange('eventDate')}
                    error={Boolean(fieldErrors.eventDate)}
                    helperText={fieldErrors.eventDate || ''}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Centre / Lab *</InputLabel>
                    <Select value={form.centre} label="Centre / Lab *" onChange={handleFieldChange('centre')}>
                      <MenuItem value="Pune">Pune (HQ)</MenuItem>
                      <MenuItem value="Hyderabad">Hyderabad</MenuItem>
                      <MenuItem value="Thrissur">Thrissur</MenuItem>
                      <MenuItem value="All Centres">All Centres</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Privacy / Visibility *</InputLabel>
                    <Select
                      value={form.visibility}
                      label="Privacy / Visibility *"
                      onChange={handleFieldChange('visibility')}
                    >
                      <MenuItem value="public">Public (Visible to everyone)</MenuItem>
                      <MenuItem value="private">Private (Visible only to me)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <TextField
                label="Caption / Description"
                size="small"
                fullWidth
                multiline
                rows={2}
                value={form.captionEn}
                onChange={handleFieldChange('captionEn')}
                error={Boolean(fieldErrors.captionEn)}
                helperText={fieldErrors.captionEn || ''}
                inputProps={{ maxLength: 1000 }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setUploadOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving || uploadingFile}>
              {saving ? 'Saving Photo...' : 'Save to Gallery'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Enlarged Lightbox Preview */}
      <Dialog open={Boolean(previewPhoto)} onClose={() => setPreviewPhoto(null)} maxWidth="md" fullWidth>
        {previewPhoto && (
          <DialogContent sx={{ p: 0 }}>
            <Box
              component="img"
              src={previewPhoto.imageUrl}
              alt={previewPhoto.titleText || ''}
              sx={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', bgcolor: '#0a0f18', display: 'block' }}
            />
            <Box sx={{ p: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {previewPhoto.titleText ||
                  (typeof previewPhoto.title === 'object' ? previewPhoto.title.en : previewPhoto.title)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {previewPhoto.event} · {previewPhoto.centre} · {previewPhoto.eventDate} · Uploaded by{' '}
                {previewPhoto.uploadedByName || previewPhoto.uploadedBy}
              </Typography>
            </Box>
          </DialogContent>
        )}
      </Dialog>
    </Stack>
  );
}
