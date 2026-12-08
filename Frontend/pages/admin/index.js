import React, { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import UndoIcon from '@mui/icons-material/Undo';
import LogoutIcon from '@mui/icons-material/Logout';
import SearchIcon from '@mui/icons-material/Search';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

import dynamic from 'next/dynamic';
import Skeleton from '@mui/material/Skeleton';
import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import RolePermissionsBanner from '@/components/admin/RolePermissionsBanner';
import { getSessionFromRequest, getRolePermissions } from '@/lib/cms/auth';
import { queryCollection, pickLocaleText } from '@/lib/cms/store';

const CmsRecordDialog = dynamic(() => import('@/components/admin/CmsRecordDialog'), { ssr: false });
const UserManagementPanel = dynamic(() => import('@/components/admin/UserManagementPanel'), {
  loading: () => <Skeleton variant="rounded" height={240} />,
});
const ActiveSessionsPanel = dynamic(() => import('@/components/admin/ActiveSessionsPanel'), {
  loading: () => <Skeleton variant="rounded" height={240} />,
});
const AnalyticsPanel = dynamic(() => import('@/components/admin/AnalyticsPanel'), {
  loading: () => <Skeleton variant="rounded" height={320} />,
});
const GalleryManagerPanel = dynamic(() => import('@/components/admin/GalleryManagerPanel'), {
  loading: () => <Skeleton variant="rounded" height={320} />,
});

export const ALL_COLLECTIONS = [
  { key: 'notices', label: 'Notices / Jobs / Tenders' },
  { key: 'projects', label: 'Projects' },
  { key: 'publications', label: 'Publications & Patents' },
  { key: 'products', label: 'Products' },
  { key: 'downloads', label: 'Downloads' },
  { key: 'staff', label: 'Staff Directory' },
  { key: 'hero', label: 'Hero Carousel' },
];

export const NOTICE_TYPE_OPTIONS = [
  { label: 'Tender', value: 'tender' },
  { label: 'Expression of Interest (EoI)', value: 'eoi' },
  { label: 'Request for Proposal (RFP)', value: 'rfp' },
  { label: 'Job / Walk-in', value: 'job' },
  { label: 'Student Internship', value: 'internship' },
  { label: 'Selected Candidates List', value: 'selected' },
  { label: 'Circular / Notification', value: 'circular' },
  { label: 'Deputation', value: 'deputation' },
];

const WORKFLOW_COLORS = {
  draft: 'default',
  in_review: 'warning',
  published: 'success',
  archived: 'info',
};

export default function AdminDashboardPage({
  sessionUser = { id: 'usr-admin', username: 'admin', name: 'Demo User', role: 'admin', centre: 'Pune' },
  rolePermissions,
  initialCollection = 'notices',
  initialItems = [],
}) {
  const router = useRouter();
  const perms = rolePermissions || getRolePermissions(sessionUser.role);

  const visibleTabs = useMemo(() => {
    const contentTabs = ALL_COLLECTIONS.filter((c) => perms.allowedCollections.includes(c.key));
    if (perms.canViewInquiries) {
      contentTabs.push({ key: 'inquiries', label: 'Citizen Inquiries' });
    }
    if (perms.canManageUsers) {
      contentTabs.push({ key: 'users', label: 'Users & Roles' });
    }
    if (perms.canViewAnalytics !== false) {
      contentTabs.push({ key: 'analytics', label: 'Analytics' });
    }
    if (perms.canManageGallery !== false) {
      contentTabs.push({ key: 'gallery', label: 'Photo Gallery' });
    }
    contentTabs.push({ key: 'sessions', label: 'Active Sessions' });
    return contentTabs;
  }, [perms]);

  const [activeCollection, setActiveCollection] = useState(initialCollection);
  const [items, setItems] = useState(initialItems);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [galleryData, setGalleryData] = useState({ items: [], facets: {} });
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsFilters, setAnalyticsFilters] = useState({
    centre: 'all',
    uploadedBy: 'all',
    workflowStatus: 'all',
    dateFrom: '',
    dateTo: '',
  });
  const [currentJti, setCurrentJti] = useState(sessionUser.jti || null);
  const [workflowFilter, setWorkflowFilter] = useState(perms.defaultWorkflowFilter || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchAnalytics = useCallback(async (nextFilters) => {
    setLoading(true);
    setFeedback({ type: '', message: '' });
    try {
      const f = nextFilters || analyticsFilters;
      const params = new URLSearchParams({
        centre: f.centre || 'all',
        uploadedBy: f.uploadedBy || 'all',
        workflowStatus: f.workflowStatus || 'all',
        dateFrom: f.dateFrom || '',
        dateTo: f.dateTo || '',
      });
      const res = await fetch(`/api/analytics?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load analytics');
      setAnalyticsData(data);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }, [analyticsFilters]);

  const fetchCollection = useCallback(async (collectionKey) => {
    if (collectionKey === 'analytics') {
      await fetchAnalytics(analyticsFilters);
      return;
    }
    setLoading(true);
    setFeedback({ type: '', message: '' });
    try {
      if (collectionKey === 'inquiries') {
        const res = await fetch('/api/inquiries');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load inquiries');
        setInquiries(Array.isArray(data.items) ? data.items : []);
      } else if (collectionKey === 'users') {
        const res = await fetch('/api/users');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load users');
        setUsers(Array.isArray(data.items) ? data.items : []);
      } else if (collectionKey === 'gallery') {
        const res = await fetch('/api/gallery?scope=manage');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load photo gallery');
        setGalleryData({
          items: Array.isArray(data.items) ? data.items : [],
          facets: data.facets || {},
        });
      } else if (collectionKey === 'sessions') {
        const res = await fetch('/api/auth/sessions');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load sessions');
        setSessions(Array.isArray(data.sessions) ? data.sessions : []);
        setCurrentJti(data.currentJti || null);
      } else {
        const res = await fetch(`/api/cms/${collectionKey}?pageSize=100`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load collection');
        setItems(Array.isArray(data.items) ? data.items : []);
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }, [analyticsFilters, fetchAnalytics]);

  const handleCollectionChange = (_e, nextKey) => {
    setActiveCollection(nextKey);
    setWorkflowFilter(perms.defaultWorkflowFilter || 'all');
    setSearchQuery('');
    fetchCollection(nextKey);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const handleSaveRecord = async (collection, payload, isEdit) => {
    const res = await fetch(`/api/cms/${collection}`, {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to save record');
    }
    setFeedback({
      type: 'success',
      message: isEdit ? 'Record updated successfully.' : 'New record created successfully.',
    });
    await fetchCollection(collection);
  };

  const handleWorkflowTransition = async (item, nextStatus) => {
    setFeedback({ type: '', message: '' });
    try {
      const res = await fetch(`/api/cms/${activeCollection}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, workflowStatus: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Status update failed');
      setFeedback({
        type: 'success',
        message: `Record "${pickLocaleText(item.title || item.name, 'en')}" moved to ${nextStatus}.`,
      });
      await fetchCollection(activeCollection);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (item) => {
    setFeedback({ type: '', message: '' });
    try {
      const res = await fetch(
        `/api/cms/${activeCollection}?id=${encodeURIComponent(item.id)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setFeedback({ type: 'success', message: 'Record deleted.' });
      await fetchCollection(activeCollection);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleUpdateUser = async (userId, updates) => {
    setFeedback({ type: '', message: '' });
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId, ...updates }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update user');
      setFeedback({ type: 'success', message: `Updated user @${data.user.username}.` });
      await fetchCollection('users');
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleRevokeSession = async (jti) => {
    setFeedback({ type: '', message: '' });
    try {
      const res = await fetch(`/api/auth/sessions?jti=${encodeURIComponent(jti)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to log out session');
      if (data.revokedCurrent) {
        router.push('/admin/login');
        return;
      }
      setFeedback({ type: 'success', message: 'Selected session logged out.' });
      await fetchCollection('sessions');
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleRevokeAllSessions = async () => {
    setFeedback({ type: '', message: '' });
    try {
      const res = await fetch('/api/auth/sessions?all=true', { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to log out all sessions');
      router.push('/admin/login');
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const wf = item.workflowStatus || 'published';
      if (workflowFilter !== 'all' && wf !== workflowFilter) return false;
      if (!q) return true;
      const titleText = pickLocaleText(item.title || item.name, 'en').toLowerCase();
      const refText = String(item.refNo || item.id || '').toLowerCase();
      const centreText = String(item.centre || '').toLowerCase();
      return titleText.includes(q) || refText.includes(q) || centreText.includes(q);
    });
  }, [items, workflowFilter, searchQuery]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter((inq) =>
      `${inq.ticketId} ${inq.name} ${inq.email} ${inq.subject}`.toLowerCase().includes(q)
    );
  }, [inquiries, searchQuery]);

  const isCmsCollection =
    activeCollection !== 'inquiries' &&
    activeCollection !== 'users' &&
    activeCollection !== 'analytics' &&
    activeCollection !== 'gallery' &&
    activeCollection !== 'sessions';

  return (
    <AppLayout breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Dashboard' }]}>
      <Seo
        title="Content Management Dashboard — C-MET"
        description="Role-based C-MET Content Management System for Admin, Reviewer, and Super Admin workflows."
      />

      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        {/* Header & Session Strip */}
        <Paper
          elevation={2}
          sx={{
            p: { xs: 2.5, md: 3 },
            mb: 3,
            borderRadius: 2,
            borderTop: 4,
            borderColor: 'primary.main',
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ sm: 'center' }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <AdminPanelSettingsIcon color="primary" fontSize="large" />
              <Box>
                <Typography variant="h5" component="h1" sx={{ fontWeight: 800, color: 'secondary.main' }}>
                  C-MET Content Management Dashboard
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mt: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">
                    Signed in as <strong>{sessionUser.name}</strong> ({sessionUser.username})
                  </Typography>
                  <Chip
                    label={`Role: ${String(sessionUser.role).replace('_', ' ').toUpperCase()}`}
                    size="small"
                    color={
                      sessionUser.role === 'super_admin'
                        ? 'success'
                        : sessionUser.role === 'reviewer'
                          ? 'warning'
                          : 'info'
                    }
                    sx={{ fontWeight: 700 }}
                  />
                  <Chip label={sessionUser.centre || 'Pune'} size="small" variant="outlined" />
                </Stack>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1.5}>
              {perms.canCreate && isCmsCollection && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingItem(null);
                    setDialogOpen(true);
                  }}
                >
                  New Entry
                </Button>
              )}
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
              >
                Sign Out
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {/* Role Privileges & KPI Summary */}
        <RolePermissionsBanner role={sessionUser.role} items={items} />

        {feedback.message && (
          <Alert
            severity={feedback.type || 'info'}
            onClose={() => setFeedback({ type: '', message: '' })}
            sx={{ mb: 2.5 }}
          >
            {feedback.message}
          </Alert>
        )}

        {/* Role-Filtered Tabs */}
        <Paper variant="outlined" sx={{ mb: 3, borderRadius: 2 }}>
          <Tabs
            value={activeCollection}
            onChange={handleCollectionChange}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Role workspaces and collections"
          >
            {visibleTabs.map((col) => (
              <Tab key={col.key} value={col.key} label={col.label} sx={{ fontWeight: 600 }} />
            ))}
          </Tabs>
        </Paper>

        {/* Search & Workflow Filter Bar */}
        {activeCollection !== 'users' &&
          activeCollection !== 'sessions' &&
          activeCollection !== 'analytics' &&
          activeCollection !== 'gallery' && (
          <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              alignItems={{ md: 'center' }}
              justifyContent="space-between"
            >
              <TextField
                size="small"
                placeholder="Search title, reference no., or centre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ minWidth: { xs: '100%', md: 320 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              {isCmsCollection && (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {['all', 'draft', 'in_review', 'published', 'archived'].map((wf) => (
                    <Chip
                      key={wf}
                      label={wf === 'all' ? 'All States' : wf.replace('_', ' ').toUpperCase()}
                      clickable
                      color={workflowFilter === wf ? 'primary' : 'default'}
                      variant={workflowFilter === wf ? 'filled' : 'outlined'}
                      onClick={() => setWorkflowFilter(wf)}
                      sx={{ fontWeight: 600 }}
                    />
                  ))}
                </Stack>
              )}
            </Stack>
          </Paper>
        )}

        {/* Active View Body */}
        {activeCollection === 'analytics' ? (
          <AnalyticsPanel
            data={analyticsData}
            loading={loading}
            filters={analyticsFilters}
            onFilterChange={(nextFilters) => {
              setAnalyticsFilters(nextFilters);
              fetchAnalytics(nextFilters);
            }}
            onResetFilters={() => {
              const clean = {
                centre: 'all',
                uploadedBy: 'all',
                workflowStatus: 'all',
                dateFrom: '',
                dateTo: '',
              };
              setAnalyticsFilters(clean);
              fetchAnalytics(clean);
            }}
            onRefresh={() => fetchAnalytics(analyticsFilters)}
          />
        ) : activeCollection === 'gallery' ? (
          <GalleryManagerPanel
            items={galleryData.items}
            facets={galleryData.facets}
            sessionUser={sessionUser}
            loading={loading}
            onReload={() => fetchCollection('gallery')}
          />
        ) : activeCollection === 'sessions' ? (
          <ActiveSessionsPanel
            sessions={sessions}
            currentJti={currentJti}
            loading={loading}
            onRevokeSession={handleRevokeSession}
            onRevokeAll={handleRevokeAllSessions}
          />
        ) : activeCollection === 'users' && perms.canManageUsers ? (
          <UserManagementPanel
            users={users}
            currentUserId={sessionUser.id}
            loading={loading}
            onUpdateUser={handleUpdateUser}
          />
        ) : activeCollection === 'inquiries' && perms.canViewInquiries ? (
          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
            <Table size="small" aria-label="Citizen inquiries">
              <TableHead sx={{ bgcolor: 'action.hover' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Ticket ID</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Sender</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Centre</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Subject & Message</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Submitted</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredInquiries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      {loading ? 'Loading inquiries...' : 'No citizen inquiries found.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInquiries.map((inq) => (
                    <TableRow key={inq.ticketId} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                        {inq.ticketId}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {inq.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {inq.email}
                        </Typography>
                      </TableCell>
                      <TableCell>{inq.centre}</TableCell>
                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {inq.subject}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {inq.message}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem' }}>
                        {inq.submittedAt ? String(inq.submittedAt).slice(0, 10) : '—'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
            <Table size="small" aria-label="CMS records">
              <TableHead sx={{ bgcolor: 'action.hover' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Title & Reference</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Type / Centre</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Published</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Workflow</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      {loading ? 'Loading records...' : 'No matching records found.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredItems.map((item) => {
                    const wf = item.workflowStatus || 'published';
                    const titleEn = pickLocaleText(item.title || item.name, 'en');
                    const canEditItem =
                      perms.canEditAny ||
                      (perms.canEditOwnDrafts &&
                        item.createdBy === sessionUser.username &&
                        (wf === 'draft' || wf === 'in_review'));
                    const canDeleteItem =
                      perms.canDeleteAny ||
                      (perms.canDeleteOwnDrafts &&
                        item.createdBy === sessionUser.username &&
                        wf === 'draft');

                    return (
                      <TableRow key={item.id} hover>
                        <TableCell>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {titleEn}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                            {item.refNo || item.id}
                            {Array.isArray(item.files) && item.files.length > 0
                              ? ` • ${item.files.length} file(s)`
                              : ''}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                            {(item.type || item.kind || item.category) && (
                              <Chip
                                label={item.type || item.kind || item.category}
                                size="small"
                                variant="outlined"
                              />
                            )}
                            <Chip label={item.centre || 'Pune'} size="small" />
                          </Stack>
                        </TableCell>
                        <TableCell>{item.publishedOn || '—'}</TableCell>
                        <TableCell>
                          <Chip
                            label={wf.replace('_', ' ').toUpperCase()}
                            size="small"
                            color={WORKFLOW_COLORS[wf] || 'default'}
                            sx={{ fontWeight: 700 }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            {canEditItem && (
                              <Tooltip title={perms.canCreate ? 'Edit Record' : 'Review & Remark'}>
                                <IconButton
                                  size="small"
                                  aria-label={`Edit ${titleEn}`}
                                  onClick={() => {
                                    setEditingItem(item);
                                    setDialogOpen(true);
                                  }}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}

                            {wf === 'draft' && canEditItem && (
                              <Tooltip title="Submit for Review">
                                <IconButton
                                  size="small"
                                  color="warning"
                                  aria-label={`Submit ${titleEn} for review`}
                                  onClick={() => handleWorkflowTransition(item, 'in_review')}
                                >
                                  <SendOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}

                            {perms.canSendBack && wf === 'in_review' && (
                              <Tooltip title="Return to Draft">
                                <IconButton
                                  size="small"
                                  color="warning"
                                  aria-label={`Return ${titleEn} to draft`}
                                  onClick={() => handleWorkflowTransition(item, 'draft')}
                                >
                                  <UndoIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}

                            {perms.canPublish && wf !== 'published' && (
                              <Tooltip title="Approve & Publish">
                                <IconButton
                                  size="small"
                                  color="success"
                                  aria-label={`Publish ${titleEn}`}
                                  onClick={() => handleWorkflowTransition(item, 'published')}
                                >
                                  <CheckCircleOutlineIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}

                            {perms.canArchive && wf === 'published' && (
                              <Tooltip title="Move to Archive">
                                <IconButton
                                  size="small"
                                  color="info"
                                  aria-label={`Archive ${titleEn}`}
                                  onClick={() => handleWorkflowTransition(item, 'archived')}
                                >
                                  <ArchiveOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}

                            {canDeleteItem && (
                              <Tooltip title="Delete Record">
                                <IconButton
                                  size="small"
                                  color="error"
                                  aria-label={`Delete ${titleEn}`}
                                  onClick={() => handleDelete(item)}
                                >
                                  <DeleteOutlineIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>

      <CmsRecordDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={handleSaveRecord}
        collection={isCmsCollection ? activeCollection : 'notices'}
        initialItem={editingItem}
        canPublish={perms.canPublish}
        canCreate={perms.canCreate}
        fixedTypeOptions={NOTICE_TYPE_OPTIONS}
      />
    </AppLayout>
  );
}

export async function getServerSideProps({ req, locale }) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return {
      redirect: {
        destination: '/admin/login',
        permanent: false,
      },
    };
  }

  const rolePermissions = getRolePermissions(session.role);
  const initialData = queryCollection('notices', {
    includeAllWorkflows: true,
    workflowStatus: 'all',
    pageSize: 100,
  });

  return {
    props: {
      sessionUser: session,
      rolePermissions,
      initialCollection: 'notices',
      initialItems: initialData.items || [],
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
