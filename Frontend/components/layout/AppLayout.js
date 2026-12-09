import React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import dynamic from 'next/dynamic';
import AccessibilityBar from './AccessibilityBar';
import Header from './Header';
import MegaMenu from './MegaMenu';
import Breadcrumbs from './Breadcrumbs';

const Footer = dynamic(() => import('./Footer'), {
  loading: () => <Box component="footer" sx={{ minHeight: 220, bgcolor: 'secondary.dark' }} />,
});
const SearchDialog = dynamic(() => import('@/components/ai/SearchDialog'), { ssr: false });
const ChatWidget = dynamic(() => import('@/components/ai/ChatWidget'), { ssr: false });
const ScrollToTopButton = dynamic(() => import('@/components/common/ScrollToTopButton'), {
  ssr: false,
});

/**
 * Universal Master Layout for all C-MET Pages
 * Conforms to GIGW accessibility standards with semantic landmark regions.
 */
export default function AppLayout({ children, breadcrumbs, maxWidth = 'xl' }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        bgcolor: 'background.default',
      }}
    >
      {/* Top Accessibility Bar */}
      <AccessibilityBar />

      {/* Identity & Branding Header Strip */}
      <Header />

      {/* Main Navigation MegaMenu with Mobile Drawer */}
      <MegaMenu />

      {/* Global Accessible Search Dialog (Ctrl+K / '/') */}
      <SearchDialog />

      {/* Floating AI Knowledge Assistant & Move-to-Top Button */}
      <ScrollToTopButton />
      <ChatWidget />

      {/* Main Content Area */}
      <Box
        component="main"
        id="main-content"
        tabIndex={-1}
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {breadcrumbs && (
          <Container maxWidth={maxWidth} sx={{ pt: 1 }}>
            <Breadcrumbs items={breadcrumbs} />
          </Container>
        )}
        {children}
      </Box>

      {/* 4-Column Government Footer & Compliance Strip */}
      <Footer />
    </Box>
  );
}
