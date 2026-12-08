import React, { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import HomeIcon from '@mui/icons-material/Home';
import { getMainNav } from '@/lib/navigation';

/**
 * Navigation Tree derived from single-source lib/navigation.js
 */
export const getNavItems = (t) =>
  getMainNav(t).map((item) =>
    item.key === 'home'
      ? { ...item, icon: <HomeIcon sx={{ fontSize: '1.1rem', mr: 0.5 }} /> }
      : item
  );

export default function MegaMenu() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const navItems = getNavItems(t);

  // Desktop Dropdown Anchor state
  const [anchorEl, setAnchorEl] = useState(null);
  const [activeMenuIndex, setActiveMenuIndex] = useState(null);

  // Mobile Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState({});

  const handleOpenDropdown = (event, index) => {
    setAnchorEl(event.currentTarget);
    setActiveMenuIndex(index);
  };

  const handleCloseDropdown = () => {
    setAnchorEl(null);
    setActiveMenuIndex(null);
  };

  const toggleMobileSubmenu = (index) => {
    setMobileExpanded((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const isCurrentRoute = (item) => {
    if (item.href === '/' && router.pathname === '/') return true;
    if (item.href !== '/' && router.pathname.startsWith(item.href)) return true;
    if (item.children?.some((child) => router.pathname.startsWith(child.href))) return true;
    return false;
  };

  return (
    <AppBar
      component="div"
      position="sticky"
      sx={{
        bgcolor: 'primary.main',
        boxShadow: 2,
        top: 0,
        zIndex: (theme) => theme.zIndex.drawer - 1,
      }}
    >
      <Container maxWidth="xl" disableGutters>
        <Toolbar
          variant="dense"
          sx={{
            minHeight: { xs: 48, md: 52 },
            px: { xs: 2, md: 3 },
            justifyContent: 'space-between',
          }}
        >
          {/* Mobile Hamburger Toggle Button */}
          <IconButton
            color="inherit"
            aria-label={t('nav.toggleMenu')}
            edge="start"
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { xs: 'flex', lg: 'none' }, mr: 1 }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="button"
            sx={{
              display: { xs: 'block', lg: 'none' },
              fontWeight: 700,
              letterSpacing: '0.05em',
            }}
          >
            MENU
          </Typography>

          {/* Mobile Search Icon Button */}
          <IconButton
            color="inherit"
            aria-label="Open Search Dialog"
            onClick={() => window.dispatchEvent(new CustomEvent('cmet-open-search'))}
            sx={{ display: { xs: 'flex', lg: 'none' }, ml: 'auto' }}
          >
            <SearchIcon />
          </IconButton>

          {/* Desktop MegaMenu Items */}
          <Box
            component="nav"
            aria-label="Main Navigation"
            sx={{
              display: { xs: 'none', lg: 'flex' },
              alignItems: 'center',
              width: '100%',
              justifyContent: 'space-between',
              overflowX: 'auto',
            }}
          >
            {navItems.map((item, index) => {
              const active = isCurrentRoute(item);
              const hasChildren = Boolean(item.children && item.children.length > 0);

              if (!hasChildren) {
                return (
                  <NextLink key={item.title} href={item.href} passHref legacyBehavior>
                    <Button
                      component="a"
                      color="inherit"
                      sx={{
                        fontSize: '0.85rem',
                        fontWeight: active ? 700 : 500,
                        py: 1.5,
                        px: 1.25,
                        whiteSpace: 'nowrap',
                        borderRadius: 0,
                        borderBottom: active ? '3px solid #ffffff' : '3px solid transparent',
                        bgcolor: active ? 'primary.dark' : 'transparent',
                        '&:hover': {
                          bgcolor: 'primary.dark',
                          borderBottom: '3px solid #ffff00',
                        },
                      }}
                    >
                      {item.icon}
                      {item.title}
                    </Button>
                  </NextLink>
                );
              }

              return (
                <Box key={item.title}>
                  <Button
                    color="inherit"
                    onClick={(e) => handleOpenDropdown(e, index)}
                    endIcon={
                      <KeyboardArrowDownIcon
                        sx={{
                          fontSize: '1rem',
                          transform: activeMenuIndex === index ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.2s',
                        }}
                      />
                    }
                    sx={{
                      fontSize: '0.85rem',
                      fontWeight: active ? 700 : 500,
                      py: 1.5,
                      px: 1.25,
                      whiteSpace: 'nowrap',
                      borderRadius: 0,
                      borderBottom: active ? '3px solid #ffffff' : '3px solid transparent',
                      bgcolor: activeMenuIndex === index || active ? 'primary.dark' : 'transparent',
                      '&:hover': {
                        bgcolor: 'primary.dark',
                        borderBottom: '3px solid #ffff00',
                      },
                    }}
                    aria-controls={activeMenuIndex === index ? `menu-${index}` : undefined}
                    aria-haspopup="true"
                    aria-expanded={activeMenuIndex === index ? 'true' : undefined}
                  >
                    {item.title}
                  </Button>

                  <Menu
                    id={`menu-${index}`}
                    anchorEl={anchorEl}
                    open={activeMenuIndex === index}
                    onClose={handleCloseDropdown}
                    MenuListProps={{
                      'aria-labelledby': `nav-button-${index}`,
                      dense: true,
                    }}
                    sx={{
                      mt: 0.5,
                      '& .MuiPaper-root': {
                        borderRadius: 1,
                        minWidth: 220,
                        boxShadow: 4,
                        border: 1,
                        borderColor: 'divider',
                      },
                    }}
                  >
                    {item.children.map((subItem) => (
                      <NextLink key={subItem.href} href={subItem.href} passHref legacyBehavior>
                        <MenuItem
                          component="a"
                          onClick={handleCloseDropdown}
                          sx={{
                            fontSize: '0.875rem',
                            py: 1,
                            px: 2,
                            fontWeight: router.pathname === subItem.href ? 700 : 400,
                            color:
                              router.pathname === subItem.href ? 'primary.main' : 'text.primary',
                            '&:hover': {
                              bgcolor: 'action.hover',
                              color: 'primary.main',
                            },
                          }}
                        >
                          {subItem.title}
                        </MenuItem>
                      </NextLink>
                    ))}
                  </Menu>
                </Box>
              );
            })}

            {/* Desktop Quick Search Button */}
            <Button
              color="inherit"
              onClick={() => window.dispatchEvent(new CustomEvent('cmet-open-search'))}
              startIcon={<SearchIcon sx={{ fontSize: '1.1rem' }} />}
              sx={{
                fontSize: '0.825rem',
                fontWeight: 600,
                py: 0.75,
                px: 1.5,
                borderRadius: 1,
                bgcolor: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                whiteSpace: 'nowrap',
                ml: 1.5,
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.22)',
                },
              }}
            >
              Search
              <Chip
                label="Ctrl+K"
                size="small"
                sx={{
                  ml: 1,
                  height: 18,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  bgcolor: 'rgba(0, 0, 0, 0.25)',
                  color: 'inherit',
                  borderRadius: 0.5,
                }}
              />
            </Button>
          </Box>
        </Toolbar>
      </Container>

      {/* Mobile Navigation Drawer */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': {
            width: 300,
            boxSizing: 'border-box',
            bgcolor: 'background.paper',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          }}
        >
          <Typography variant="h6" component="div" sx={{ fontSize: '1rem', fontWeight: 700 }}>
            C-MET Navigation
          </Typography>
          <IconButton
            color="inherit"
            edge="end"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />

        <List component="nav" dense disablePadding>
          {navItems.map((item, index) => {
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isExpanded = Boolean(mobileExpanded[index]);

            if (!hasChildren) {
              return (
                <NextLink key={item.title} href={item.href} passHref legacyBehavior>
                  <ListItemButton
                    component="a"
                    onClick={() => setDrawerOpen(false)}
                    selected={router.pathname === item.href}
                  >
                    <ListItemText
                      primary={item.title}
                      primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }}
                    />
                  </ListItemButton>
                </NextLink>
              );
            }

            return (
              <React.Fragment key={item.title}>
                <ListItem disablePadding>
                  <ListItemButton onClick={() => toggleMobileSubmenu(index)}>
                    <ListItemText
                      primary={item.title}
                      primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }}
                    />
                    {isExpanded ? <ExpandLess /> : <ExpandMore />}
                  </ListItemButton>
                </ListItem>

                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding sx={{ bgcolor: 'background.subtle' }}>
                    {item.children.map((subItem) => (
                      <NextLink key={subItem.href} href={subItem.href} passHref legacyBehavior>
                        <ListItemButton
                          component="a"
                          sx={{ pl: 4 }}
                          onClick={() => setDrawerOpen(false)}
                          selected={router.pathname === subItem.href}
                        >
                          <ListItemText
                            primary={subItem.title}
                            primaryTypographyProps={{ fontSize: '0.85rem' }}
                          />
                        </ListItemButton>
                      </NextLink>
                    ))}
                  </List>
                </Collapse>
              </React.Fragment>
            );
          })}
        </List>
      </Drawer>
    </AppBar>
  );
}
