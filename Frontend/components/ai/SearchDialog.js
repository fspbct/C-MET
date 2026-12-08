import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';
import { executeSearch } from '@/lib/search';
import VoiceInputButton from '@/components/ai/VoiceInputButton';

/**
 * Global Accessible Search Dialog
 * Supports Ctrl+K / '/' hotkeys, live Fuse.js fuzzy search, keyboard navigation,
 * section badges, and links to full /search page.
 * @param {{
 *   open?: boolean,
 *   onClose?: () => void
 * }} props
 */
export default function SearchDialog({ open: controlledOpen, onClose: controlledOnClose }) {
  const router = useRouter();
  const { t, i18n } = useTranslation('common');
  const locale = router.locale || i18n.language || 'en';

  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof controlledOpen === 'boolean';
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [suggestion, setSuggestion] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef(null);

  const handleClose = useCallback(() => {
    if (controlledOnClose) {
      controlledOnClose();
    } else {
      setInternalOpen(false);
    }
    setQuery('');
    setResults([]);
    setSuggestion(null);
    setSelectedIndex(0);
  }, [controlledOnClose]);

  // Global Keyboard Shortcuts (Ctrl+K, Cmd+K, or '/') and Custom Open Event
  useEffect(() => {
    const handleCustomOpen = () => {
      if (isControlled && controlledOnClose) {
        controlledOnClose();
      } else {
        setInternalOpen(true);
      }
    };
    window.addEventListener('cmet-open-search', handleCustomOpen);

    const handleKeyDown = (e) => {
      // Don't trigger if already inside an input / textarea unless it's Escape
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isInput =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        document.activeElement?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isControlled) {
          if (!isOpen && controlledOnClose) controlledOnClose(); // Or open handler
        } else {
          setInternalOpen((prev) => !prev);
        }
      } else if (e.key === '/' && !isInput && !isOpen) {
        e.preventDefault();
        if (isControlled) {
          if (controlledOnClose) controlledOnClose();
        } else {
          setInternalOpen(true);
        }
      } else if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('cmet-open-search', handleCustomOpen);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isControlled, controlledOnClose, handleClose]);

  // Execute Search Debounced
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setTotal(0);
      setSuggestion(null);
      setSelectedIndex(0);
      return;
    }

    setLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const data = await executeSearch(query, { locale, limit: 6 });
        setResults(data.results);
        setTotal(data.total);
        setSuggestion(data.suggestion);
        setSelectedIndex(0);
      } catch (err) {
        console.error('SearchDialog error:', err);
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => clearTimeout(timeout);
  }, [query, locale]);

  // Keyboard navigation within search results list
  const handleListKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        navigateToResult(results[selectedIndex].url);
      } else if (query.trim()) {
        navigateToAllResults();
      }
    }
  };

  const navigateToResult = (url) => {
    handleClose();
    router.push(url);
  };

  const navigateToAllResults = () => {
    const targetQuery = query.trim();
    handleClose();
    router.push(`/search?q=${encodeURIComponent(targetQuery)}`);
  };

  const handleSuggestionClick = (suggestedWord) => {
    setQuery(suggestedWord);
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      scroll="paper"
      aria-labelledby="search-dialog-title"
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 2,
          top: { xs: 20, sm: 60 },
          m: { xs: 1, sm: 2 },
          maxHeight: '80vh',
          bgcolor: 'background.paper',
        },
      }}
    >
      <Box sx={{ p: 2, pb: 1 }}>
        <TextField
          inputRef={inputRef}
          autoFocus
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleListKeyDown}
          placeholder={
            t('common.searchPlaceholder') || 'Search notices, tenders, research, facilities...'
          }
          variant="outlined"
          size="medium"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="primary" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <VoiceInputButton onResult={(transcript) => setQuery(transcript)} size="small" />
                {query ? (
                  <IconButton
                    aria-label="Clear search input"
                    size="small"
                    onClick={() => setQuery('')}
                    edge="end"
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                ) : null}
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 1.5,
              fontSize: '1rem',
            },
          }}
        />

        {/* Typo Suggestion / "Did you mean?" */}
        {suggestion && (
          <Box sx={{ mt: 1, px: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Did you mean:
            </Typography>
            <Button
              size="small"
              variant="text"
              onClick={() => handleSuggestionClick(suggestion)}
              sx={{
                p: 0,
                minWidth: 'auto',
                fontSize: '0.8rem',
                textTransform: 'none',
                fontWeight: 700,
                color: 'secondary.main',
                textDecoration: 'underline',
              }}
            >
              {suggestion}
            </Button>
          </Box>
        )}
      </Box>

      <Divider />

      <DialogContent sx={{ p: 0, overflowY: 'auto' }}>
        {results.length > 0 ? (
          <List disablePadding>
            {results.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <ListItem key={item.id} disablePadding divider>
                  <ListItemButton
                    selected={isSelected}
                    onClick={() => navigateToResult(item.url)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    sx={{
                      py: 1.5,
                      px: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      '&.Mui-selected': {
                        bgcolor: 'action.hover',
                      },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      sx={{ width: '100%', mb: 0.5 }}
                    >
                      <Chip
                        label={item.section}
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{
                          height: 20,
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          borderRadius: 0.5,
                        }}
                      />
                      <Typography
                        variant="subtitle2"
                        component="div"
                        sx={{
                          fontWeight: 700,
                          color: 'primary.main',
                          flexGrow: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        dangerouslySetInnerHTML={{ __html: item.highlightedTitle || item.title }}
                      />
                      {isSelected && (
                        <KeyboardReturnIcon
                          fontSize="small"
                          sx={{ color: 'text.secondary', ml: 'auto' }}
                        />
                      )}
                    </Stack>

                    {item.snippet && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          fontSize: '0.825rem',
                          lineHeight: 1.4,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                        dangerouslySetInnerHTML={{ __html: item.snippet }}
                      />
                    )}
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        ) : query.trim() && !loading ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              No matching records found for &quot;{query}&quot;.
            </Typography>
            <Typography variant="caption" color="text.muted">
              Try searching for &quot;Pune&quot;, &quot;RoHS&quot;, &quot;LTCC&quot;,
              &quot;E-Waste&quot;, or &quot;Tenders&quot;.
            </Typography>
          </Box>
        ) : null}
      </DialogContent>

      <Divider />

      {/* Footer Info */}
      <Box
        sx={{
          px: 2,
          py: 1,
          bgcolor: 'background.default',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip label="ESC" size="small" sx={{ height: 18, fontSize: '0.65rem' }} />
          <Typography variant="caption" color="text.secondary">
            to close
          </Typography>
          <Chip label="↑↓" size="small" sx={{ height: 18, fontSize: '0.65rem' }} />
          <Typography variant="caption" color="text.secondary">
            to navigate
          </Typography>
        </Stack>

        {query.trim() && results.length > 0 && (
          <Button
            size="small"
            endIcon={<ArrowForwardIcon fontSize="small" />}
            onClick={navigateToAllResults}
            sx={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'none' }}
          >
            All {total} results
          </Button>
        )}
      </Box>
    </Dialog>
  );
}
