import React from 'react';
import NextLink from 'next/link';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ListingTableTemplate from '@/components/templates/ListingTableTemplate';

/**
 * Shared Projects Listing Page View (/projects, /projects/ongoing, /projects/completed)
 */
export default function ProjectsListPageView({
  title,
  subtitle,
  description,
  breadcrumbs,
  projects = [],
  showStatusFilter = false,
  headerLinks = [],
}) {
  const { t } = useTranslation('common');

  const centres = [...new Set(projects.map((p) => p.centre).filter(Boolean))];
  const filters = [
    ...(centres.length > 0
      ? [
          {
            id: 'centre',
            label: t('common.centre'),
            options: centres.map((c) => ({ label: c, value: c })),
          },
        ]
      : []),
    ...(showStatusFilter
      ? [
          {
            id: 'status',
            label: 'Status',
            options: [
              { label: 'Ongoing', value: 'ongoing' },
              { label: 'Completed', value: 'completed' },
            ],
          },
        ]
      : []),
  ];

  const columns = [
    {
      id: 'refNo',
      label: t('common.refNo'),
      sortable: true,
      render: (row) => (
        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
          {row.refNo || row.id}
        </Typography>
      ),
    },
    {
      id: 'title',
      label: t('common.title'),
      sortable: true,
      render: (row) => (
        <Box>
          <Link
            component={NextLink}
            href={`/projects/${row.slug}`}
            underline="hover"
            sx={{ fontWeight: 700, color: 'primary.main', display: 'inline-block', mb: 0.5 }}
          >
            {row.title}
          </Link>
          {row.summary && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {row.summary}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: 'sponsor',
      label: 'Sponsor / PI',
      sortable: true,
      render: (row) => (
        <Stack spacing={0.25}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {row.sponsor || 'MeitY'}
          </Typography>
          {row.pi && (
            <Typography variant="caption" color="text.secondary">
              PI: {row.pi}
            </Typography>
          )}
        </Stack>
      ),
    },
    {
      id: 'centre',
      label: t('common.centre'),
      sortable: true,
      render: (row) => (
        <Stack spacing={0.5} alignItems="flex-start">
          <Chip label={row.centre || 'Pune'} size="small" variant="outlined" />
          {row.duration && (
            <Typography variant="caption" color="text.secondary">
              {row.duration}
            </Typography>
          )}
        </Stack>
      ),
    },
    {
      id: 'status',
      label: t('common.action'),
      render: (row) => {
        const isOngoing = String(row.status).toLowerCase() === 'ongoing';
        const firstFile = Array.isArray(row.files) && row.files[0];
        return (
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip
              label={isOngoing ? 'Ongoing' : 'Completed'}
              size="small"
              color={isOngoing ? 'success' : 'default'}
              sx={{ fontWeight: 600 }}
            />
            {firstFile && (
              <Button
                size="small"
                variant="outlined"
                color="error"
                href={firstFile.url}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<PictureAsPdfIcon fontSize="small" />}
              >
                PDF
              </Button>
            )}
            <NextLink href={`/projects/${row.slug}`} passHref legacyBehavior>
              <Button size="small" variant="text" endIcon={<ArrowForwardIcon fontSize="small" />}>
                {t('common.readMore')}
              </Button>
            </NextLink>
          </Stack>
        );
      },
    },
  ];

  const headerAction =
    headerLinks.length > 0 ? (
      <Stack direction="row" spacing={1}>
        {headerLinks.map((hl) => (
          <NextLink key={hl.href} href={hl.href} passHref legacyBehavior>
            <Button variant="outlined" size="small">
              {hl.label}
            </Button>
          </NextLink>
        ))}
      </Stack>
    ) : null;

  return (
    <ListingTableTemplate
      title={title}
      subtitle={subtitle}
      description={description}
      breadcrumbs={breadcrumbs}
      columns={columns}
      data={projects}
      filters={filters}
      headerAction={headerAction}
    />
  );
}
