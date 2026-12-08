import React, { useState, useMemo } from 'react';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import TableSortLabel from '@mui/material/TableSortLabel';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';

/**
 * Reusable Accessible Data Table with Search, Sort, and Pagination
 * @param {{
 *   columns: Array<{ id: string, label: string, sortable?: boolean, render?: (row) => React.ReactNode }>,
 *   data: Array<any>,
 *   searchPlaceholder?: string,
 *   defaultSortBy?: string,
 *   rowsPerPageOptions?: number[]
 * }} props
 */
export default function DataTable({
  columns = [],
  data = [],
  searchPlaceholder,
  defaultSortBy = '',
  rowsPerPageOptions = [5, 10, 25],
}) {
  const { t } = useTranslation('common');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(rowsPerPageOptions[0] || 10);
  const [orderBy, setOrderBy] = useState(defaultSortBy || '');
  const [order, setOrder] = useState(defaultSortBy ? 'desc' : 'asc');

  const badgeColId = useMemo(() => {
    const preferred = ['title', 'postName', 'description', 'tenderNo', 'advtNo'];
    const found = preferred.find((id) => columns.some((c) => c.id === id));
    return found || (columns[0] ? columns[0].id : '');
  }, [columns]);

  const handleSort = (columnId) => {
    const isAsc = orderBy === columnId && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(columnId);
  };

  // Filter rows based on search term across all visible columns
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const lower = searchTerm.toLowerCase();

    return data.filter((row) =>
      columns.some((col) => {
        const val = row[col.id];
        if (val === null || val === undefined) return false;
        return String(val).toLowerCase().includes(lower);
      })
    );
  }, [data, columns, searchTerm]);

  // Sort rows
  const sortedData = useMemo(() => {
    if (!orderBy) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aVal = a[orderBy] || '';
      const bVal = b[orderBy] || '';

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return order === 'asc' ? aVal - bVal : bVal - aVal;
      }

      return order === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [filteredData, orderBy, order]);

  // Paginate rows
  const paginatedData = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedData.slice(start, start + rowsPerPage);
  }, [sortedData, page, rowsPerPage]);

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      {/* Search Header Bar */}
      <Box sx={{ p: 2, bgcolor: 'background.subtle', borderBottom: 1, borderColor: 'divider' }}>
        <TextField
          size="small"
          placeholder={searchPlaceholder || t('common.searchTable')}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(0);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            width: { xs: '100%', sm: 320 },
            bgcolor: 'background.paper',
            borderRadius: 1,
          }}
        />
      </Box>

      {/* Responsive Table Container */}
      <TableContainer className="table-responsive">
        <Table sx={{ minWidth: 650 }} aria-label="data table">
          <TableHead sx={{ bgcolor: 'secondary.main' }}>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.id}
                  sx={{
                    color: 'secondary.contrastText',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    py: 1.5,
                  }}
                >
                  {col.sortable !== false ? (
                    <TableSortLabel
                      active={orderBy === col.id}
                      direction={orderBy === col.id ? order : 'asc'}
                      onClick={() => handleSort(col.id)}
                      sx={{
                        color: 'inherit !important',
                        '& .MuiTableSortLabel-icon': {
                          color: 'warning.light !important',
                        },
                      }}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, index) => (
                <TableRow
                  key={row.id || index}
                  hover
                  data-is-new={row.isNew ? 'true' : undefined}
                  sx={{
                    bgcolor: row.isNew
                      ? 'rgba(255, 193, 7, 0.12)'
                      : index % 2 === 0
                        ? 'background.paper'
                        : 'background.subtle',
                    borderLeft: row.isNew ? '4px solid' : 'none',
                    borderLeftColor: row.isNew ? 'error.main' : 'transparent',
                    '&:hover': row.isNew
                      ? { bgcolor: 'rgba(255, 193, 7, 0.2)' }
                      : undefined,
                  }}
                >
                  {columns.map((col) => {
                    const showNewBadge = Boolean(row.isNew) && col.id === badgeColId;
                    const rendered = col.render ? col.render(row) : row[col.id];
                    return (
                      <TableCell
                        key={col.id}
                        sx={{ fontSize: '0.875rem', py: 1.5, color: 'text.primary' }}
                      >
                        {showNewBadge ? (
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, flexWrap: 'wrap' }}>
                            <Chip
                              label="NEW"
                              size="small"
                              color="error"
                              sx={{
                                fontWeight: 800,
                                fontSize: '0.68rem',
                                height: 20,
                                letterSpacing: '0.05em',
                                mt: 0.25,
                                boxShadow: '0 2px 6px rgba(211, 47, 47, 0.28)',
                              }}
                            />
                            <Box sx={{ flex: 1, minWidth: 0 }}>{rendered}</Box>
                          </Box>
                        ) : (
                          rendered
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('common.noRecords')}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Controls */}
      <TablePagination
        rowsPerPageOptions={rowsPerPageOptions}
        component="div"
        count={sortedData.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        sx={{ borderTop: 1, borderColor: 'divider' }}
      />
    </Paper>
  );
}
