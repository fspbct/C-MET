import React, { useState, useMemo } from 'react';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/Download';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';
import DataTable from '@/components/common/DataTable';

/**
 * Reusable PDF / Official Document List Template
 * Powers circulars, annual reports, statutory disclosures, application forms.
 * All PDFs link directly to official cmet.gov.in source URLs per user decision.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {string} [props.description]
 * @param {Array<{label: string, href?: string}>} [props.breadcrumbs]
 * @param {Array<{
 *   id: string | number,
 *   title: string,
 *   category?: string,
 *   date?: string,
 *   fileUrl: string,
 *   fileSize?: string,
 *   refNo?: string
 * }>} props.documents - List of documents
 * @param {string[]} [props.categories] - Category tabs
 */
export default function PdfListTemplate({
  title,
  subtitle,
  description,
  breadcrumbs,
  documents = [],
  categories = [],
}) {
  const { t } = useTranslation('common');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchCat =
        selectedCategory === 'ALL' ||
        (doc.category && doc.category.toLowerCase() === selectedCategory.toLowerCase());

      const matchSearch =
        !searchQuery.trim() ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        (doc.refNo && doc.refNo.toLowerCase().includes(searchQuery.toLowerCase().trim()));

      return matchCat && matchSearch;
    });
  }, [documents, selectedCategory, searchQuery]);

  const columns = [
    {
      id: 'title',
      label: t('common.title'),
      sortable: true,
      render: (row) => (
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <PictureAsPdfIcon color="error" sx={{ mt: 0.5 }} />
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
              {row.title}
            </Typography>
            {row.refNo && (
              <Typography variant="caption" color="text.secondary">
                {t('common.refNo')}: {row.refNo}
              </Typography>
            )}
          </Box>
        </Stack>
      ),
    },
    {
      id: 'category',
      label: t('common.centre'),
      sortable: true,
      render: (row) => (
        <Chip
          label={row.category || 'General'}
          size="small"
          variant="outlined"
          color="secondary"
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    {
      id: 'date',
      label: t('common.publishedOn'),
      sortable: true,
      render: (row) => (
        <Typography variant="body2" color="text.secondary">
          {row.date || '—'}
        </Typography>
      ),
    },
    {
      id: 'action',
      label: t('common.action'),
      sortable: false,
      render: (row) => (
        <Button
          component={Link}
          href={row.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          variant="contained"
          color="primary"
          startIcon={<DownloadIcon />}
          endIcon={<OpenInNewIcon sx={{ fontSize: '0.85rem !important' }} />}
          sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}
        >
          {t('common.downloadPdf')}
        </Button>
      ),
    },
  ];

  return (
    <AppLayout>
      <Seo title={title} description={description || subtitle || title} />

      <PageHero title={title} subtitle={subtitle} breadcrumbs={breadcrumbs} />

      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        <Paper
          elevation={1}
          sx={{
            p: 3,
            mb: 4,
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
          }}
        >
          {/* Tabs for categories if available */}
          {categories.length > 0 && (
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
              <Tabs
                value={selectedCategory}
                onChange={(e, val) => setSelectedCategory(val)}
                variant="scrollable"
                scrollButtons="auto"
                aria-label="Document category filter"
              >
                <Tab label={t('common.allCategories')} value="ALL" sx={{ fontWeight: 700 }} />
                {categories.map((cat) => (
                  <Tab key={cat} label={cat} value={cat} sx={{ fontWeight: 700 }} />
                ))}
              </Tabs>
            </Box>
          )}

          {/* Search bar */}
          <TextField
            fullWidth
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('common.searchPlaceholder')}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
          />
        </Paper>

        {/* DataTable */}
        <DataTable columns={columns} data={filteredDocs} emptyMessage={t('common.noRecords')} />
      </Container>
    </AppLayout>
  );
}

