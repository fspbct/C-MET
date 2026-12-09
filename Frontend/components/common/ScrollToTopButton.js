import React, { useState, useEffect } from 'react';
import Fab from '@mui/material/Fab';
import Tooltip from '@mui/material/Tooltip';
import Zoom from '@mui/material/Zoom';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

/**
 * ScrollToTopButton
 * Accessible floating arrow button positioned near the Chatbot FAB
 * that smoothly scrolls the viewport back to the top when clicked.
 */
export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleScroll = () => {
      setVisible(window.scrollY > 220);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMoveToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <Zoom in={visible}>
      <Tooltip title="Move to Top" placement="left">
        <Fab
          size="small"
          color="secondary"
          aria-label="Move to top"
          onClick={handleMoveToTop}
          sx={{
            position: 'fixed',
            bottom: { xs: 84, md: 96 },
            right: { xs: 24, md: 32 },
            zIndex: 1199,
            boxShadow: 4,
            border: '2px solid rgba(255,255,255,0.85)',
            '&:hover': {
              bgcolor: 'primary.main',
              transform: 'translateY(-2px)',
            },
          }}
        >
          <KeyboardArrowUpIcon />
        </Fab>
      </Tooltip>
    </Zoom>
  );
}
