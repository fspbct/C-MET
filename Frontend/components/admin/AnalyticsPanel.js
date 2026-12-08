import React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Alert from '@mui/material/Alert';
import BarChartIcon from '@mui/icons-material/BarChart';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import RefreshIcon from '@mui/icons-material/Refresh';

const CATEGORY_LABELS = [
  { key: 'jobs', label: 'Jobs & Walk-ins', color: 'warning' },
  { key: 'tenders', label: 'Tenders', color: 'primary' },
  { key: 'eoi', label: 'Expression of Interest (EOI)', color: 'info' },
  { key: 'rfp', label: 'Request for Proposal (RFP)', color: 'secondary' },
  { key: 'projects', label: 'R&D Projects', color: 'success' },
  { key: 'patents', label: 'Patents', color: 'primary' },
  { key: 'publications', label: 'Research Publications', color: 'info' },
  { key: 'internships', label: 'Student Internships', color: 'secondary' },
  { key: 'selectedCandidates', label: 'Selected Lists', color: 'success' },
  { key: 'circulars', label: 'Circulars & Notices', color: 'warning' },
  { key: 'products', label: 'Products & Technologies', color: 'primary' },
  { key: 'downloads', label: 'Downloads & Forms', color: 'info' },
];

function KpiCard({ title, value, subtitle, accentColor = 'primary.main' }) {
  return (
    <Paper
      elevation={2}
      className="cmet-interactive-card"
      sx={{
        p: 2.5,
        height: '100%',
        borderRadius: 2.5,
        border: 1,
        borderColor: 'divider',
        borderTop: '4px solid',
        borderTopColor: accentColor,
      }}
    >
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700, mb: 0.75 }}>
        {title}
      </Typography>
      <Typography variant="h3" component="p" sx={{ fontWeight: 800, color: 'secondary.main', mb: 0.5 }}>
        {value}
      </Typography>
      {subtitle && (
        <Typography variant="caption" color="text.secondary">
          {subtitle}
        </Typography>
      )}
    </Paper>
  );
}

/**
 * Interactive Content, User & Traffic Analytics Panel for Admin, Reviewer, and Super Admin.
 */
export default function AnalyticsPanel({
  data,
  loading = false,
  filters,
  onFilterChange,
  onResetFilters,
  onRefresh,
}) {
  const content = data?.content || {};
  const usersAndTraffic = data?.usersAndTraffic || {};
  const byCat = content.byCategory || {};
  const byWf = content.byWorkflowStatus || {};
  const byCentre = content.byCentre || {};
  const byUploader = content.byUploader || [];
  const facets = content.facets || {};

  const maxCategoryCount = Math.max(
    1,
    ...CATEGORY_LABELS.map((cat) => Number(byCat[cat.key]) || 0)
  );
  const topPages = usersAndTraffic.topPages || [];
  const topApis = usersAndTraffic.topApis || [];
  const maxPageHits = Math.max(1, ...topPages.map((p) => p.hits || 0));
  const maxApiHits = Math.max(1, ...topApis.map((a) => a.hits || 0));

  return (
    <Stack spacing={3} className="cmet-fade-in-up">
      {/* Filter Controls */}
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5 }}>
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2 }}>
          <BarChartIcon color="primary" />
          <Typography variant="h5" component="h2" sx={{ fontWeight: 700, color: 'secondary.main' }}>
            Content & Portal Analytics
          </Typography>
        </Stack>

        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={2.5}>
            <TextField
              select
              fullWidth
              size="small"
              label="Centre"
              value={filters.centre}
              onChange={(e) => onFilterChange({ ...filters, centre: e.target.value })}
            >
              <MenuItem value="all">All Centres</MenuItem>
              {(facets.centres || ['Pune', 'Hyderabad', 'Thrissur']).map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6} md={2.5}>
            <TextField
              select
              fullWidth
              size="small"
              label="Uploaded By"
              value={filters.uploadedBy}
              onChange={(e) => onFilterChange({ ...filters, uploadedBy: e.target.value })}
            >
              <MenuItem value="all">All Uploaders</MenuItem>
              {(facets.uploaders || []).map((u) => (
                <MenuItem key={u.username} value={u.username}>
                  {u.name} ({u.username})
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Workflow Status"
              value={filters.workflowStatus}
              onChange={(e) => onFilterChange({ ...filters, workflowStatus: e.target.value })}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="draft">Draft</MenuItem>
              <MenuItem value="in_review">In Review</MenuItem>
              <MenuItem value="published">Published</MenuItem>
              <MenuItem value="archived">Archived</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={6} sm={3} md={1.75}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Date From"
              InputLabelProps={{ shrink: true }}
              value={filters.dateFrom}
              onChange={(e) => onFilterChange({ ...filters, dateFrom: e.target.value })}
            />
          </Grid>

          <Grid item xs={6} sm={3} md={1.75}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Date To"
              InputLabelProps={{ shrink: true }}
              value={filters.dateTo}
              onChange={(e) => onFilterChange({ ...filters, dateTo: e.target.value })}
            />
          </Grid>

          <Grid item xs={12} md={1.5}>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<FilterAltOffIcon />}
                onClick={onResetFilters}
                disabled={loading}
              >
                Reset
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={onRefresh}
                disabled={loading}
              >
                Sync
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {loading && <LinearProgress aria-label="Loading analytics data" />}

      {!loading && !data && (
        <Alert severity="info">Select a filter or click Sync to load analytics.</Alert>
      )}

      {data && (
        <>
          {/* Section 1: Content KPIs */}
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6} md={2.4}>
              <KpiCard
                title="Matching Records"
                value={content.totalRecords ?? 0}
                subtitle={`Out of ${content.unfilteredTotal ?? 0} total items`}
                accentColor="primary.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <KpiCard
                title="Jobs & Internships"
                value={(byCat.jobs || 0) + (byCat.internships || 0)}
                subtitle={`${byCat.jobs || 0} jobs · ${byCat.internships || 0} internships`}
                accentColor="warning.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <KpiCard
                title="Tenders, EOI & RFPs"
                value={(byCat.tenders || 0) + (byCat.eoi || 0) + (byCat.rfp || 0)}
                subtitle={`${byCat.tenders || 0} tenders · ${byCat.eoi || 0} EoI · ${byCat.rfp || 0} RFP`}
                accentColor="info.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <KpiCard
                title="R&D Projects"
                value={byCat.projects || 0}
                subtitle="Sponsored & in-house projects"
                accentColor="success.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <KpiCard
                title="Patents & Publications"
                value={(byCat.patents || 0) + (byCat.publications || 0)}
                subtitle={`${byCat.patents || 0} patents · ${byCat.publications || 0} papers`}
                accentColor="secondary.main"
              />
            </Grid>
          </Grid>

          {/* Content Category Bars + Centre & Uploader Breakdown */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={7}>
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2.5, height: '100%' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: 'secondary.main' }}>
                  Category Breakdown (Filtered)
                </Typography>
                <Stack spacing={1.5}>
                  {CATEGORY_LABELS.map((cat) => {
                    const count = Number(byCat[cat.key]) || 0;
                    const pct = Math.round((count / maxCategoryCount) * 100);
                    return (
                      <Box key={cat.key}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {cat.label}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                            {count}
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={pct}
                          color={cat.color}
                          sx={{ height: 8, borderRadius: 4 }}
                        />
                      </Box>
                    );
                  })}
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} md={5}>
              <Stack spacing={3} sx={{ height: '100%' }}>
                <Paper variant="outlined" sx={{ p: 3, borderRadius: 2.5 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, color: 'secondary.main' }}>
                    Workflow & Attachment Summary
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    <Chip label={`Published: ${byWf.published || 0}`} color="success" />
                    <Chip label={`In Review: ${byWf.in_review || 0}`} color="warning" />
                    <Chip label={`Draft: ${byWf.draft || 0}`} color="default" />
                    <Chip label={`Archived: ${byWf.archived || 0}`} color="info" />
                    <Chip
                      label={`With PDF / Files: ${content.withAttachments || 0}`}
                      variant="outlined"
                      color="primary"
                    />
                  </Stack>

                  <Divider sx={{ my: 1.5 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Records by Centre
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {Object.entries(byCentre).map(([centreName, count]) => (
                      <Chip
                        key={centreName}
                        label={`${centreName}: ${count}`}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Stack>
                </Paper>

                <Paper variant="outlined" sx={{ p: 3, borderRadius: 2.5, flexGrow: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, color: 'secondary.main' }}>
                    Uploads by Contributor
                  </Typography>
                  <Stack spacing={1}>
                    {byUploader.slice(0, 8).map((u) => (
                      <Stack
                        key={u.username}
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="body2">
                          <strong>{u.name}</strong> ({u.username})
                        </Typography>
                        <Chip size="small" label={`${u.count} items`} color="primary" variant="outlined" />
                      </Stack>
                    ))}
                    {byUploader.length === 0 && (
                      <Typography variant="body2" color="text.secondary">
                        No matching contributor uploads for selected filters.
                      </Typography>
                    )}
                  </Stack>
                </Paper>
              </Stack>
            </Grid>
          </Grid>

          {/* Section 2: User & Portal Traffic Analytics */}
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2.5 }}>
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2.5 }}>
              <PeopleAltIcon color="primary" />
              <Typography variant="h5" component="h3" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                Member Registration, Active Sessions & Traffic Analytics
              </Typography>
            </Stack>

            <Grid container spacing={2.5} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={3}>
                <KpiCard
                  title="Registered Members"
                  value={usersAndTraffic.totalRegistered ?? 0}
                  subtitle={`Super Admin: ${usersAndTraffic.byRole?.super_admin || 0} · Reviewer: ${usersAndTraffic.byRole?.reviewer || 0} · Admin: ${usersAndTraffic.byRole?.admin || 0}`}
                  accentColor="primary.main"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <KpiCard
                  title="Active vs Non-Active Users"
                  value={`${usersAndTraffic.activeUsers ?? 0} / ${usersAndTraffic.inactiveUsers ?? 0}`}
                  subtitle={`${usersAndTraffic.activeUsers ?? 0} active · ${usersAndTraffic.inactiveUsers ?? 0} non-active`}
                  accentColor="success.main"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <KpiCard
                  title="Live Logged-In Sessions"
                  value={usersAndTraffic.activeSessionsCount ?? 0}
                  subtitle={`Across ${usersAndTraffic.uniqueLoggedInUsers ?? 0} unique signed-in members`}
                  accentColor="warning.main"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <KpiCard
                  title="Total Portal Visits"
                  value={usersAndTraffic.totalVisits ?? 0}
                  subtitle={`${usersAndTraffic.totalPageViews ?? 0} page views · ${usersAndTraffic.totalApiHits ?? 0} API hits`}
                  accentColor="info.main"
                />
              </Grid>
            </Grid>

            <Grid container spacing={3}>
              {/* Most Visited Pages */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUpIcon color="primary" fontSize="small" />
                  Most Visited Frontend Pages
                </Typography>
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                  <Table size="small" aria-label="Most visited pages">
                    <TableHead sx={{ bgcolor: 'action.hover' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Page Route</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Visits</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {topPages.map((row) => (
                        <TableRow key={row.path} hover>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {row.path}
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={Math.round((row.hits / maxPageHits) * 100)}
                              sx={{ height: 5, borderRadius: 3, mt: 0.5 }}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            {row.hits}
                          </TableCell>
                        </TableRow>
                      ))}
                      {topPages.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={2} align="center" sx={{ py: 3 }}>
                            <Typography variant="body2" color="text.secondary">
                              No page traffic recorded yet. Navigate portal routes to populate metrics.
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>

              {/* Most Visited APIs */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUpIcon color="secondary" fontSize="small" />
                  Most Visited API Endpoints
                </Typography>
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                  <Table size="small" aria-label="Most visited APIs">
                    <TableHead sx={{ bgcolor: 'action.hover' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>API Endpoint</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Hits</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {topApis.map((row) => (
                        <TableRow key={row.path} hover>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {row.path}
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={Math.round((row.hits / maxApiHits) * 100)}
                              color="secondary"
                              sx={{ height: 5, borderRadius: 3, mt: 0.5 }}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            {row.hits}
                          </TableCell>
                        </TableRow>
                      ))}
                      {topApis.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={2} align="center" sx={{ py: 3 }}>
                            <Typography variant="body2" color="text.secondary">
                              No API traffic recorded yet. API requests will automatically appear here.
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>
            </Grid>
          </Paper>
        </>
      )}
    </Stack>
  );
}
