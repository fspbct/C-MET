import React, { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import TranslateIcon from '@mui/icons-material/Translate';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { validateCmsRecordInput } from '@/lib/validation';

const EMPTY_FORM = {
  titleEn: '',
  titleHi: '',
  summaryEn: '',
  summaryHi: '',
  refNo: '',
  centre: 'Pune',
  type: 'tender',
  kind: 'publication',
  status: 'open',
  publishedOn: new Date().toISOString().slice(0, 10),
  closingOn: '',
  authors: '',
  journalOrAgency: '',
  year: String(new Date().getFullYear()),
  category: 'Application Forms',
  trl: 'TRL 7',
  reviewNote: '',
  files: [],
};

export default function CmsRecordDialog({
  open,
  onClose,
  onSave,
  collection,
  initialItem,
  canPublish,
  canCreate = true,
  fixedTypeOptions,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setFieldErrors({});
    if (initialItem) {
      setForm({
        ...EMPTY_FORM,
        id: initialItem.id,
        titleEn: typeof initialItem.title === 'object' ? initialItem.title.en || '' : initialItem.title || '',
        titleHi: typeof initialItem.title === 'object' ? initialItem.title.hi || '' : '',
        summaryEn:
          typeof initialItem.summary === 'object'
            ? initialItem.summary.en || ''
            : initialItem.summary || '',
        summaryHi: typeof initialItem.summary === 'object' ? initialItem.summary.hi || '' : '',
        refNo: initialItem.refNo || '',
        centre: initialItem.centre || 'Pune',
        type: initialItem.type || (fixedTypeOptions?.[0]?.value ?? 'tender'),
        kind: initialItem.kind || 'publication',
        status: initialItem.status || (collection === 'projects' ? 'ongoing' : 'open'),
        publishedOn: initialItem.publishedOn || new Date().toISOString().slice(0, 10),
        closingOn: initialItem.closingOn || '',
        authors: initialItem.authors || initialItem.pi || '',
        journalOrAgency: initialItem.journalOrAgency || initialItem.sponsor || '',
        year: String(initialItem.year || new Date().getFullYear()),
        category: initialItem.category || 'Application Forms',
        trl: initialItem.trl || 'TRL 7',
        reviewNote: initialItem.reviewNote || '',
        files: Array.isArray(initialItem.files) ? initialItem.files : [],
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        type: fixedTypeOptions?.[0]?.value ?? 'tender',
        status: collection === 'projects' ? 'ongoing' : 'open',
      });
    }
  }, [open, initialItem, collection, fixedTypeOptions]);

  const handleField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleAutoHindi = async () => {
    if (!form.titleEn && !form.summaryEn) return;
    setTranslating(true);
    try {
      const updates = {};
      if (form.titleEn && !form.titleHi) {
        const res = await fetch('/api/translate-draft', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: form.titleEn }),
        });
        const data = await res.json();
        if (res.ok && data.translated) updates.titleHi = data.translated;
      }
      if (form.summaryEn && !form.summaryHi) {
        const res = await fetch('/api/translate-draft', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: form.summaryEn }),
        });
        const data = await res.json();
        if (res.ok && data.translated) updates.summaryHi = data.translated;
      }
      setForm((prev) => ({ ...prev, ...updates }));
    } catch {
      setError('Hindi auto-draft service unavailable.');
    } finally {
      setTranslating(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.includes('.') ? `.${file.name.split('.').pop().toLowerCase()}` : '';
    if (!['.pdf', '.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
      setError('Unsupported file format. Allowed: PDF, JPG, PNG, WEBP.');
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File exceeds maximum allowed size of 10 MB.');
      e.target.value = '';
      return;
    }
    setUploading(true);
    setError('');

    try {
      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const noticeCategoryMap = {
        tender: 'tenders',
        job: 'jobs',
        internship: 'jobs',
        selected: 'jobs',
        eoi: 'eoi',
        rfp: 'rfp',
        circular: 'circulars',
        deputation: 'circulars',
      };
      const categoryMap = {
        notices: noticeCategoryMap[form.type] || 'circulars',
        publications: 'publications',
        projects: 'projects',
        products: 'products',
        downloads: 'downloads',
        staff: 'staff',
        hero: 'hero',
      };

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          base64Data,
          category: categoryMap[collection] || 'general',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'File upload failed.');
      } else if (data.file) {
        setForm((prev) => ({ ...prev, files: [...prev.files, data.file] }));
      }
    } catch {
      setError('Failed to upload file to local storage.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeFile = (idx) => {
    setForm((prev) => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== idx),
    }));
  };

  const submitWithWorkflow = async (workflowStatus) => {
    setError('');
    setFieldErrors({});
    const candidatePayload = {
      ...(form.id ? { id: form.id } : {}),
      title: { en: form.titleEn.trim(), hi: form.titleHi.trim() || form.titleEn.trim() },
      summary: { en: form.summaryEn.trim(), hi: form.summaryHi.trim() || form.summaryEn.trim() },
      refNo: form.refNo.trim(),
      centre: form.centre,
      publishedOn: form.publishedOn,
      closingOn: form.closingOn || undefined,
      status: form.status,
      workflowStatus,
      reviewNote: form.reviewNote.trim() || undefined,
      files: form.files,
    };

    if (collection === 'notices') candidatePayload.type = form.type;
    if (collection === 'publications') {
      candidatePayload.kind = form.kind;
      candidatePayload.authors = form.authors;
      candidatePayload.journalOrAgency = form.journalOrAgency;
      candidatePayload.year = Number(form.year) || new Date().getFullYear();
    }
    if (collection === 'projects') {
      candidatePayload.pi = form.authors;
      candidatePayload.sponsor = form.journalOrAgency;
    }
    if (collection === 'downloads' || collection === 'products') {
      candidatePayload.category = form.category;
      candidatePayload.trl = form.trl;
    }

    const validation = validateCmsRecordInput(collection, candidatePayload, { isPatch: Boolean(form.id) });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setError('Please correct the highlighted field error(s) below.');
      return;
    }

    setSaving(true);
    try {
      await onSave(collection, candidatePayload, Boolean(form.id));
      onClose();
    } catch (err) {
      setError(err.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {form.id ? 'Edit & Review Record' : `Create New Entry (${collection})`}
      </DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2}>
          {collection === 'notices' && fixedTypeOptions && (
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Notice Type</InputLabel>
                <Select value={form.type} label="Notice Type" onChange={handleField('type')}>
                  {fixedTypeOptions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}

          {collection === 'publications' && (
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Kind</InputLabel>
                <Select value={form.kind} label="Kind" onChange={handleField('kind')}>
                  <MenuItem value="publication">Journal Article / Paper</MenuItem>
                  <MenuItem value="patent">Patent</MenuItem>
                  <MenuItem value="annual_report">Annual Report</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          )}

          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Centre / Lab</InputLabel>
              <Select value={form.centre} label="Centre / Lab" onChange={handleField('centre')}>
                <MenuItem value="Pune">Pune (HQ)</MenuItem>
                <MenuItem value="Hyderabad">Hyderabad</MenuItem>
                <MenuItem value="Thrissur">Thrissur</MenuItem>
                <MenuItem value="All Centres">All Centres</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              label="Ref / Advt / Patent No."
              size="small"
              fullWidth
              value={form.refNo}
              onChange={handleField('refNo')}
              error={Boolean(fieldErrors.refNo)}
              helperText={fieldErrors.refNo || ''}
              inputProps={{ maxLength: 120 }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="English Title *"
              size="small"
              fullWidth
              required
              value={form.titleEn}
              onChange={handleField('titleEn')}
              error={Boolean(fieldErrors.titleEn)}
              helperText={fieldErrors.titleEn || 'Minimum 3 characters'}
              inputProps={{ maxLength: 300 }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Hindi Title (हिंदी शीर्षक)"
              size="small"
              fullWidth
              value={form.titleHi}
              onChange={handleField('titleHi')}
              error={Boolean(fieldErrors.titleHi)}
              helperText={fieldErrors.titleHi || ''}
              inputProps={{ maxLength: 400 }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="English Summary / Details"
              size="small"
              fullWidth
              multiline
              rows={3}
              value={form.summaryEn}
              onChange={handleField('summaryEn')}
              error={Boolean(fieldErrors.summaryEn)}
              helperText={fieldErrors.summaryEn || ''}
              inputProps={{ maxLength: 4000 }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Hindi Summary (हिंदी विवरण)"
              size="small"
              fullWidth
              multiline
              rows={3}
              value={form.summaryHi}
              onChange={handleField('summaryHi')}
              error={Boolean(fieldErrors.summaryHi)}
              helperText={fieldErrors.summaryHi || ''}
              inputProps={{ maxLength: 4000 }}
            />
          </Grid>

          <Grid item xs={12}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<TranslateIcon />}
              onClick={handleAutoHindi}
              disabled={translating || (!form.titleEn && !form.summaryEn)}
            >
              {translating ? 'Generating Hindi Draft...' : 'Auto-Draft Hindi from English'}
            </Button>
          </Grid>

          <Grid item xs={6} sm={3}>
            <TextField
              label="Publish Date"
              type="date"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={form.publishedOn}
              onChange={handleField('publishedOn')}
              error={Boolean(fieldErrors.publishedOn)}
              helperText={fieldErrors.publishedOn || ''}
            />
          </Grid>

          <Grid item xs={6} sm={3}>
            <TextField
              label="Closing Date"
              type="date"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={form.closingOn}
              onChange={handleField('closingOn')}
              error={Boolean(fieldErrors.closingOn)}
              helperText={fieldErrors.closingOn || ''}
            />
          </Grid>

          {(collection === 'publications' || collection === 'projects') && (
            <>
              <Grid item xs={12} sm={3}>
                <TextField
                  label={collection === 'projects' ? 'Principal Investigator' : 'Authors / Inventors'}
                  size="small"
                  fullWidth
                  value={form.authors}
                  onChange={handleField('authors')}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label={collection === 'projects' ? 'Funding Agency' : 'Journal / Patent Office'}
                  size="small"
                  fullWidth
                  value={form.journalOrAgency}
                  onChange={handleField('journalOrAgency')}
                />
              </Grid>
            </>
          )}

          {collection === 'projects' && (
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Project Status</InputLabel>
                <Select value={form.status} label="Project Status" onChange={handleField('status')}>
                  <MenuItem value="ongoing">Ongoing</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          )}

          {/* Local PDF / Attachment Upload */}
          <Grid item xs={12}>
            <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
              <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                <Button
                  component="label"
                  variant="contained"
                  color="secondary"
                  size="small"
                  startIcon={<UploadFileIcon />}
                  disabled={uploading}
                >
                  {uploading ? 'Uploading PDF...' : 'Upload PDF / Document'}
                  <input
                    type="file"
                    hidden
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={handleFileChange}
                  />
                </Button>
                <Typography variant="caption" color="text.secondary">
                  Files are saved locally under <code>/public/uploads/</code> with auto-detected file size.
                </Typography>
              </Stack>

              {form.files.length > 0 && (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
                  {form.files.map((f, idx) => (
                    <Chip
                      key={idx}
                      icon={<PictureAsPdfIcon />}
                      label={`${f.name} (${f.sizeKb || '?'} KB)`}
                      onDelete={() => removeFile(idx)}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              )}
            </Box>
          </Grid>

          {canPublish && (
            <Grid item xs={12}>
              <TextField
                label="Reviewer Remarks (Optional)"
                size="small"
                fullWidth
                value={form.reviewNote}
                onChange={handleField('reviewNote')}
              />
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={onClose} color="inherit" disabled={saving}>
          Cancel
        </Button>
        {canCreate ? (
          <>
            <Button
              variant="outlined"
              color="secondary"
              disabled={saving}
              onClick={() => submitWithWorkflow('draft')}
            >
              Save Draft
            </Button>
            <Button
              variant="contained"
              color="warning"
              disabled={saving}
              onClick={() => submitWithWorkflow('in_review')}
            >
              Submit for Review
            </Button>
          </>
        ) : (
          <Button
            variant="outlined"
            color="warning"
            disabled={saving}
            onClick={() => submitWithWorkflow('draft')}
          >
            Return to Draft
          </Button>
        )}
        {canPublish && (
          <Button
            variant="contained"
            color="success"
            disabled={saving}
            onClick={() => submitWithWorkflow('published')}
          >
            Approve & Publish Live
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
