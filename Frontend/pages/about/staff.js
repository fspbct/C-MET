import React, { useState, useMemo } from 'react';
import NextLink from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Link from '@mui/material/Link';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import SearchIcon from '@mui/icons-material/Search';
import PersonIcon from '@mui/icons-material/Person';
import BadgeIcon from '@mui/icons-material/Badge';
import BusinessIcon from '@mui/icons-material/Business';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import PageHero from '@/components/common/PageHero';
import { getStaffDirectoryContent } from '@/lib/api';

export default function StaffDirectoryPage({ content = {} }) {
  const { t } = useTranslation('common');
  const [selectedCentreTab, setSelectedCentreTab] = useState(0);
  const [selectedGroupFilter, setSelectedGroupFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.about'), href: '/about' },
    { label: t('nav.staff'), href: '/about/staff' },
  ];

  const sidebarNav = [
    { label: t('nav.aboutOverview'), href: '/about' },
    { label: t('nav.visionMission'), href: '/about/vision-mission' },
    { label: t('nav.organizationChart'), href: '/about/organization' },
    { label: t('nav.staff'), href: '/about/staff', active: true },
    { label: t('nav.citizenCharter'), href: '/about/citizen-charter' },
    { label: t('nav.generalInfo'), href: '/about/general-information' },
    { label: t('nav.poshAct'), href: '/about/posh-act' },
    { label: t('nav.publicGrievances'), href: '/about/public-grievances' },
    { label: t('nav.websiteCertification'), href: '/about/website-certification' },
  ];

  const centres = useMemo(() => content.centres || [], [content.centres]);
  const activeCentre = useMemo(() => {
    return centres[selectedCentreTab] || centres[0] || { groups: [] };
  }, [centres, selectedCentreTab]);

  // Filter groups and members based on tab, group chip, and search query
  const filteredGroups = useMemo(() => {
    if (!activeCentre || !activeCentre.groups) return [];

    return activeCentre.groups
      .filter((group) => {
        if (selectedGroupFilter === 'all') return true;
        if (selectedGroupFilter === 'scientific') {
          return group.groupName.toLowerCase().includes('scientific');
        }
        if (selectedGroupFilter === 'admin') {
          return group.groupName.toLowerCase().includes('administrative');
        }
        return true;
      })
      .map((group) => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return group;

        const filteredMembers = (group.members || []).filter((m) => {
          return (
            (m.name && m.name.toLowerCase().includes(query)) ||
            (m.designation && m.designation.toLowerCase().includes(query)) ||
            (m.empId && m.empId.toLowerCase().includes(query))
          );
        });

        return {
          ...group,
          members: filteredMembers,
        };
      })
      .filter((group) => group.members && group.members.length > 0);
  }, [activeCentre, selectedGroupFilter, searchQuery]);

  const totalMembersInActiveCentre = useMemo(() => {
    if (!activeCentre || !activeCentre.groups) return 0;
    return activeCentre.groups.reduce((acc, g) => acc + (g.members?.length || 0), 0);
  }, [activeCentre]);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Seo
        title={`${content.title || t('nav.staff')} - Staff Directory`}
        description="Comprehensive directory of Scientific, Technical, and Administrative Personnel across C-MET Pune, Hyderabad, and Thrissur laboratories."
      />

      <PageHero
        title={content.title || t('nav.staff')}
        subtitle={content.subtitle || 'Scientific, Technical, and Administrative Personnel across C-MET'}
      />

      <Container maxWidth="xl" sx={{ py: 5 }}>
        <Grid container spacing={4}>
          {/* Main Directory Area */}
          <Grid item xs={12} md={8} lg={9}>
            {/* Search and Filter Card */}
            <Paper elevation={1} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                alignItems={{ sm: 'center' }}
                justifyContent="space-between"
                sx={{ mb: 3 }}
              >
                <TextField
                  placeholder="Search by Name, Designation, or Emp ID..."
                  size="small"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  sx={{ minWidth: { xs: '100%', sm: 320 } }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                {/* Subcategory Filter Chips */}
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <Chip
                    label="All Personnel"
                    clickable
                    color={selectedGroupFilter === 'all' ? 'primary' : 'default'}
                    variant={selectedGroupFilter === 'all' ? 'filled' : 'outlined'}
                    onClick={() => setSelectedGroupFilter('all')}
                  />
                  <Chip
                    label="Scientific & Technical"
                    clickable
                    color={selectedGroupFilter === 'scientific' ? 'primary' : 'default'}
                    variant={selectedGroupFilter === 'scientific' ? 'filled' : 'outlined'}
                    onClick={() => setSelectedGroupFilter('scientific')}
                  />
                  <Chip
                    label="Administrative & Support"
                    clickable
                    color={selectedGroupFilter === 'admin' ? 'primary' : 'default'}
                    variant={selectedGroupFilter === 'admin' ? 'filled' : 'outlined'}
                    onClick={() => setSelectedGroupFilter('admin')}
                  />
                </Stack>
              </Stack>

              {/* Centre Tabs (matching legacy Drupal blocktabs-manpower_tabs) */}
              <Tabs
                value={selectedCentreTab}
                onChange={(_, newVal) => setSelectedCentreTab(newVal)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  borderBottom: 1,
                  borderColor: 'divider',
                  '& .MuiTab-root': {
                    fontWeight: 700,
                    textTransform: 'none',
                    fontSize: '0.95rem',
                    minHeight: 48,
                  },
                }}
              >
                {centres.map((centre) => (
                  <Tab
                    key={centre.id}
                    label={centre.name}
                    icon={<BusinessIcon sx={{ fontSize: '1.1rem' }} />}
                    iconPosition="start"
                  />
                ))}
              </Tabs>
            </Paper>

            {/* Centre Summary Info */}
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
                {activeCentre.name} ({totalMembersInActiveCentre} Personnel)
              </Typography>
              {searchQuery && (
                <Typography variant="body2" color="text.secondary">
                  Filtered by: &ldquo;{searchQuery}&rdquo;
                </Typography>
              )}
            </Box>

            {/* Tables Grouped by Category */}
            {filteredGroups.length === 0 ? (
              <Paper variant="outlined" sx={{ p: 5, textAlign: 'center', borderRadius: 2 }}>
                <PersonIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography variant="h6" color="text.secondary">
                  No personnel found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Try adjusting your search query or group filter.
                </Typography>
              </Paper>
            ) : (
              filteredGroups.map((group, gIdx) => (
                <Paper
                  key={gIdx}
                  variant="outlined"
                  sx={{ mb: 4, borderRadius: 2, overflow: 'hidden' }}
                >
                  <Box sx={{ p: 2, bgcolor: 'action.hover', borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                      {group.groupName} ({group.members?.length || 0})
                    </Typography>
                  </Box>
                  <TableContainer>
                    <Table size="small" aria-label={`${group.groupName} directory table`}>
                      <TableHead sx={{ bgcolor: 'background.subtle' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700, width: 90 }}>Emp ID</TableCell>
                          <TableCell sx={{ fontWeight: 700, width: 70 }}>Photo</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>NAME</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Designation</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {group.members.map((member, mIdx) => (
                          <TableRow key={mIdx} hover>
                            <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                              {member.empId ? (
                                <Chip
                                  size="small"
                                  label={member.empId}
                                  variant="outlined"
                                  sx={{ fontWeight: 600 }}
                                />
                              ) : (
                                '—'
                              )}
                            </TableCell>
                            <TableCell>
                              <Avatar
                                src={member.photoUrl || undefined}
                                alt={member.name}
                                sx={{ width: 42, height: 42, bgcolor: 'primary.light' }}
                              >
                                {member.name ? member.name.charAt(0) : <PersonIcon />}
                              </Avatar>
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>
                              {member.name}
                            </TableCell>
                            <TableCell sx={{ color: 'text.secondary' }}>
                              {member.designation}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              ))
            )}

            {/* GIGW Last Updated Timestamp */}
            {content.lastUpdated && (
              <Box sx={{ mt: 3, textAlign: 'right' }}>
                <Typography variant="caption" color="text.secondary">
                  {t('footer.lastUpdated')}: {content.lastUpdated}
                </Typography>
              </Box>
            )}
          </Grid>

          {/* Contextual Sidebar Column */}
          <Grid item xs={12} md={4} lg={3}>
            <Stack spacing={3} sx={{ position: { md: 'sticky' }, top: { md: 100 } }}>
              <Paper
                elevation={2}
                sx={{
                  borderRadius: 2,
                  border: 1,
                  borderColor: 'divider',
                  overflow: 'hidden',
                }}
              >
                <Box sx={{ p: 2.5, bgcolor: 'secondary.main', color: 'common.white' }}>
                  <Typography variant="h6" component="h3" sx={{ fontWeight: 700, fontSize: '1rem' }}>
                    In This Section
                  </Typography>
                </Box>
                <List disablePadding>
                  {sidebarNav.map((item, idx) => (
                    <React.Fragment key={item.href}>
                      {idx > 0 && <Divider />}
                      <NextLink href={item.href} passHref legacyBehavior>
                        <ListItemButton
                          selected={item.active}
                          sx={{
                            py: 1.5,
                            px: 2.5,
                            '&.Mui-selected': {
                              bgcolor: 'primary.lighter',
                              borderLeft: 4,
                              borderColor: 'primary.main',
                              fontWeight: 700,
                            },
                          }}
                        >
                          <ListItemText
                            primary={item.label}
                            primaryTypographyProps={{
                              variant: 'body2',
                              fontWeight: item.active ? 700 : 500,
                              color: item.active ? 'primary.main' : 'text.primary',
                            }}
                          />
                          <ArrowForwardIosIcon
                            sx={{
                              fontSize: '0.75rem',
                              color: item.active ? 'primary.main' : 'text.disabled',
                            }}
                          />
                        </ListItemButton>
                      </NextLink>
                    </React.Fragment>
                  ))}
                </List>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </AppLayout>
  );
}

export async function getServerSideProps({ locale }) {
  const content = await getStaffDirectoryContent(locale || 'en');

  return {
    props: {
      content,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}

