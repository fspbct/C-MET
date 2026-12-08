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
 * Shared Listing Page View for Tenders, EOI, RFP, Jobs, Internships, Selected Lists & Archives
 */
export default function NoticeListPageView({
  title,
  subtitle,
  description,
  breadcrumbs,
  notices = [],
  detailBasePath,
  headerLink,
  isArchive = false,
}) {
  const { t } = useTranslation('common');

  const centres = [...new Set(notices.map((n) => n.centre).filter(Boolean))];
  const filters =
    centres.length > 0
      ? [
          {
            id: 'centre',
            label: t('common.centre'),
            options: centres.map((c) => ({ label: c, value: c })),
          },
        ]
      : [];

  const columns = [
    {
      id: 'refNo',
      label: t('common.refNo'),
      sortable: true,
      render: (row) => (
        <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace' }}>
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
          {detailBasePath && row.slug ? (
            <Link
              component={NextLink}
              href={`${detailBasePath}/${row.slug}`}
              underline="hover"
              sx={{ fontWeight: 700, color: 'primary.main', display: 'inline-block', mb: 0.5 }}
            >
              {row.title}
            </Link>
          ) : (
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
              {row.title}
            </Typography>
          )}
          {row.summary && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {row.summary}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: 'centre',
      label: t('common.centre'),
      sortable: true,
      render: (row) => <Chip label={row.centre || 'Pune'} size="small" variant="outlined" />,
    },
    {
      id: 'publishedOn',
      label: t('common.publishedOn'),
      sortable: true,
      render: (row) => (
        <Stack spacing={0.5}>
          <Typography variant="body2">{row.publishedOn || '—'}</Typography>
          {row.closingOn && (
            <Typography variant="caption" color={isArchive ? 'text.secondary' : 'error.main'} sx={{ fontWeight: 600 }}>
              {t('common.lastDate')}: {row.closingOn}
            </Typography>
          )}
        </Stack>
      ),
    },
    {
      id: 'status',
      label: t('common.action'),
      render: (row) => {
        const firstFile = Array.isArray(row.files) && row.files[0];
        const statusLabel =
          isArchive || row.workflowStatus === 'archived' || row.status === 'archived'
            ? t('common.archived')
            : row.status === 'closed'
              ? t('common.closed')
              : t('common.active');

        return (
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip
              label={statusLabel}
              size="small"
              color={statusLabel === t('common.active') ? 'success' : 'default'}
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
            {detailBasePath && row.slug && (
              <NextLink href={`${detailBasePath}/${row.slug}`} passHref legacyBehavior>
                <Button size="small" variant="text" endIcon={<ArrowForwardIcon fontSize="small" />}>
                  {t('common.readMore')}
                </Button>
              </NextLink>
            )}
          </Stack>
        );
      },
    },
  ];

  const headerAction = headerLink ? (
    <NextLink href={headerLink.href} passHref legacyBehavior>
      <Button variant="outlined" size="small" endIcon={<ArrowForwardIcon fontSize="small" />}>
        {headerLink.label}
      </Button>
    </NextLink>
  ) : null;

  return (
    <ListingTableTemplate
      title={title}
      subtitle={subtitle}
      description={description}
      breadcrumbs={breadcrumbs}
      columns={columns}
      data={notices}
      filters={filters}
      headerAction={headerAction}
    />
  );
}
