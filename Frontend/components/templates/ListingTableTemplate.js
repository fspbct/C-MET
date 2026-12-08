import React, { useState, useMemo } from 'react';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import IconButton from '@mui/material/IconButton';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';
import DataTable from '@/components/common/DataTable';

/**
 * Reusable Listing Table Template
 * Powers tenders, staff directory, downloads, job archives, publications, etc.
 * Features: Client-side search, multi-filter dropdowns, sortable headers, pagination, empty state.
 *
 * @param {object} props
 * @param {string} props.title - Main page title
 * @param {string} [props.subtitle] - Page subtitle
 * @param {string} [props.description] - SEO description
 * @param {Array<{label: string, href?: string}>} [props.breadcrumbs] - Breadcrumb navigation trail
 * @param {Array<{id: string, label: string, sortable?: boolean, render?: (row: any) => React.ReactNode}>} props.columns
 * @param {Array<object>} props.data - Full dataset
 * @param {Array<{id: string, label: string, options: Array<{label: string, value: string}>}>} [props.filters]
 * @param {string} [props.searchKey] - Field to search on or 'all' for full text
 * @param {number} [props.rowsPerPage] - Default rows per page (default 10)
 * @param {string} [props.emptyMessage] - Custom empty state text
 * @param {React.ReactNode} [props.headerAction] - Optional button or element on top right
 */
export default function ListingTableTemplate({
  title,
  subtitle,
  description,
  breadcrumbs,
  columns = [],
  data = [],
  filters = [],
  searchKey = 'all',
  rowsPerPage = 10,
  emptyMessage,
  headerAction,
}) {
  const { t } = useTranslation('common');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState({});

  const handleFilterChange = (filterId, val) => {
    setFilterValues((prev) => ({ ...prev, [filterId]: val }));
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  // Filtered dataset calculation
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply dropdown filters
    Object.keys(filterValues).forEach((fId) => {
      const val = filterValues[fId];
      if (val && val !== 'ALL') {
        result = result.filter((row) => {
          const rowVal = String(row[fId] || '').toLowerCase();
          return rowVal === val.toLowerCase();
        });
      }
    });

    // Apply search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((row) => {
        if (searchKey !== 'all' && row[searchKey]) {
          return String(row[searchKey]).toLowerCase().includes(q);
        }
        // Search across all string fields of row
        return Object.values(row).some(
          (v) => typeof v === 'string' && v.toLowerCase().includes(q)
        );
      });
    }

    return result;
  }, [data, filterValues, searchQuery, searchKey]);

  return (
    <AppLayout>
      <Seo title={title} description={description || subtitle || title} />

      <PageHero title={title} subtitle={subtitle} breadcrumbs={breadcrumbs} />

      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        {/* Controls Card: Search & Filters */}
        <Paper
          elevation={1}
          sx={{
            p: 3,
            mb: 4,
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', md: 'center' }}
          >
            {/* Search Input */}
            <TextField
              size="small"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('common.searchPlaceholder')}
              sx={{ minWidth: { xs: '100%', md: 350 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={clearSearch} aria-label="Clear search">
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />

            {/* Filter Dropdowns & Stats */}
            <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap alignItems="center">
              {filters.map((flt) => (
                <FormControl key={flt.id} size="small" sx={{ minWidth: 150 }}>
                  <InputLabel id={`filter-${flt.id}-label`}>{flt.label}</InputLabel>
                  <Select
                    labelId={`filter-${flt.id}-label`}
                    id={`filter-${flt.id}`}
                    value={filterValues[flt.id] || 'ALL'}
                    label={flt.label}
                    onChange={(e) => handleFilterChange(flt.id, e.target.value)}
                  >
                    <MenuItem value="ALL">{t('common.allCategories')}</MenuItem>
                    {flt.options.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ))}

              <Chip
                label={`${filteredData.length} records`}
                color="primary"
                variant="outlined"
                size="small"
                sx={{ fontWeight: 600, height: 32 }}
              />

              {headerAction}
            </Stack>
          </Stack>
        </Paper>

        {/* Interactive Data Table with Sorting and Pagination */}
        <DataTable
          columns={columns}
          data={filteredData}
          defaultRowsPerPage={rowsPerPage}
          emptyMessage={emptyMessage || t('common.noRecords')}
        />
      </Container>
    </AppLayout>
  );
}

