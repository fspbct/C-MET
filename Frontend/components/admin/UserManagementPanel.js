import React from 'react';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import Chip from '@mui/material/Chip';

export default function UserManagementPanel({
  users = [],
  currentUserId,
  loading = false,
  onUpdateUser,
}) {
  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <Table size="small" aria-label="User and role management">
        <TableHead sx={{ bgcolor: 'action.hover' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 700 }}>Name & Username</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Centre / Designation</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Assigned Role</TableCell>
            <TableCell sx={{ fontWeight: 700 }} align="center">
              Active Status
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                {loading ? 'Loading registered users...' : 'No users found.'}
              </TableCell>
            </TableRow>
          ) : (
            users.map((u) => {
              const isSelf = String(u.id) === String(currentUserId);
              return (
                <TableRow key={u.id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {u.name} {isSelf && <Chip label="You" size="small" color="primary" sx={{ ml: 0.5 }} />}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                      @{u.username} {u.email ? `• ${u.email}` : ''}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{u.centre || 'Pune HQ'}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {u.designation || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Select
                      size="small"
                      value={u.role}
                      disabled={isSelf}
                      inputProps={{ 'aria-label': `Role for ${u.username}` }}
                      onChange={(e) => onUpdateUser(u.id, { role: e.target.value })}
                      sx={{ minWidth: 150 }}
                    >
                      <MenuItem value="admin">Admin (Author)</MenuItem>
                      <MenuItem value="reviewer">Reviewer</MenuItem>
                      <MenuItem value="super_admin">Super Admin</MenuItem>
                    </Select>
                  </TableCell>
                  <TableCell align="center">
                    <Switch
                      checked={u.active !== false}
                      disabled={isSelf}
                      inputProps={{ 'aria-label': `Active status for ${u.username}` }}
                      onChange={(e) => onUpdateUser(u.id, { active: e.target.checked })}
                      color="success"
                    />
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
