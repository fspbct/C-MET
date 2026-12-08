import React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import BlockIcon from '@mui/icons-material/Block';

const ROLE_SUMMARIES = {
  admin: {
    workspaceTitle: 'Admin Author Workspace',
    description:
      'Draft notices, tenders, jobs, projects, publications, products, and downloads; upload PDFs and submit records for Reviewer approval.',
    allowed: ['Create Content', 'Upload PDFs', 'Edit/Delete Own Drafts', 'Submit for Review'],
    restricted: ['Publish Live', 'Archive', 'Citizen Inquiries', 'Staff & User Management'],
    accentColor: 'info.main',
  },
  reviewer: {
    workspaceTitle: 'Editorial Review & Approval Queue',
    description:
      'Audit pending submissions, add reviewer remarks, approve & publish live content, return drafts for revision, archive expired items, and inspect citizen inquiries.',
    allowed: ['Review Queue', 'Approve & Publish', 'Return to Draft', 'Archive & Inquiries'],
    restricted: ['Create New Entries', 'Delete Records', 'Staff Directory', 'User Management'],
    accentColor: 'warning.main',
  },
  super_admin: {
    workspaceTitle: 'Super Admin Governance Console',
    description:
      'Unrestricted administrative control across all CMS collections, staff directory, hero carousel slides, citizen inquiries, and user role governance.',
    allowed: ['All CMS Collections', 'Direct Publish & Archive', 'Delete Any Record', 'User & Role Management'],
    restricted: [],
    accentColor: 'success.main',
  },
};

export default function RolePermissionsBanner({ role = 'admin', items = [] }) {
  const meta = ROLE_SUMMARIES[role] || ROLE_SUMMARIES.admin;

  const counts = items.reduce(
    (acc, item) => {
      const wf = item.workflowStatus || 'published';
      acc.total += 1;
      acc[wf] = (acc[wf] || 0) + 1;
      return acc;
    },
    { total: 0, draft: 0, in_review: 0, published: 0, archived: 0 }
  );

  return (
    <Box sx={{ mb: 3 }}>
      <Paper
        variant="outlined"
        sx={{
          p: 2.5,
          borderRadius: 2,
          borderLeft: 5,
          borderLeftColor: meta.accentColor,
          bgcolor: 'background.subtle',
          mb: 2,
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'secondary.main', mb: 0.5 }}>
          {meta.workspaceTitle}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {meta.description}
        </Typography>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {meta.allowed.map((cap) => (
            <Chip
              key={cap}
              icon={<CheckCircleOutlineIcon />}
              label={cap}
              size="small"
              color="success"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
          ))}
          {meta.restricted.map((cap) => (
            <Chip
              key={cap}
              icon={<BlockIcon />}
              label={`No ${cap}`}
              size="small"
              color="default"
              variant="outlined"
              sx={{ opacity: 0.75 }}
            />
          ))}
        </Stack>
      </Paper>

      <Grid container spacing={2}>
        {[
          { label: 'Drafts', value: counts.draft, color: 'text.primary' },
          { label: 'Pending Review', value: counts.in_review, color: 'warning.main' },
          { label: 'Published Live', value: counts.published, color: 'success.main' },
          { label: 'Archived', value: counts.archived, color: 'info.main' },
        ].map((stat) => (
          <Grid item xs={6} sm={3} key={stat.label}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: 'center' }}>
              <Typography variant="h4" sx={{ fontWeight: 800, color: stat.color }}>
                {stat.value}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {stat.label}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
