import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Stack from '@mui/material/Stack';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';

/**
 * Splits text into natural sentence chunks (max ~180 characters)
 * to prevent Chromium speechSynthesis speech-queue freezes.
 * @param {string} text
 * @returns {Array<string>}
 */
export function chunkText(text, maxChunkLen = 180) {
  if (!text) return [];

  // Clean extra whitespace
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= maxChunkLen) {
    return [normalized];
  }

  // Split on sentence terminators: English periods/question/exclamation, Hindi Danda (।)
  const sentences = normalized.match(/[^.!?।\n]+[.!?।\n]*/g) || [normalized];
  const chunks = [];
  let currentChunk = '';

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if ((currentChunk + ' ' + trimmed).trim().length <= maxChunkLen) {
      currentChunk = (currentChunk + ' ' + trimmed).trim();
    } else {
      if (currentChunk) chunks.push(currentChunk);

      // If a single sentence exceeds maxChunkLen, split by commas or words
      if (trimmed.length > maxChunkLen) {
        const words = trimmed.split(' ');
        let wordChunk = '';
        for (const w of words) {
          if ((wordChunk + ' ' + w).trim().length <= maxChunkLen) {
            wordChunk = (wordChunk + ' ' + w).trim();
          } else {
            if (wordChunk) chunks.push(wordChunk);
            wordChunk = w;
          }
        }
        if (wordChunk) currentChunk = wordChunk;
      } else {
        currentChunk = trimmed;
      }
    }
  }

  if (currentChunk) chunks.push(currentChunk);
  return chunks;
}

/**
 * Finds best voice matching target locale from available synthesis voices
 * @param {Array<SpeechSynthesisVoice>} voices
 * @param {string} locale
 * @returns {SpeechSynthesisVoice|null}
 */
export function selectBestVoice(voices, locale = 'en') {
  if (!voices || voices.length === 0) return null;

  const isHindi = locale === 'hi';

  if (isHindi) {
    // Look for Hindi (India) voice first, then any Hindi voice
    const hiInVoice = voices.find((v) => v.lang === 'hi-IN' || v.lang === 'hi_IN');
    if (hiInVoice) return hiInVoice;
    const hiGeneric = voices.find((v) => v.lang.startsWith('hi'));
    if (hiGeneric) return hiGeneric;
  }

  // Look for Indian English first, then generic English
  const enInVoice = voices.find((v) => v.lang === 'en-IN' || v.lang === 'en_IN');
  if (enInVoice) return enInVoice;
  const enVoice = voices.find((v) => v.lang.startsWith('en'));
  if (enVoice) return enVoice;

  return voices[0] || null;
}

/**
 * Extract clean text content from the page's main landmark
 * @returns {string}
 */
export function extractMainPageText() {
  if (typeof document === 'undefined') return '';

  const main = document.getElementById('main-content') || document.querySelector('main');
  if (!main) return document.body.innerText || '';

  // Clone node to safely remove interactive/non-readable elements
  const clone = main.cloneNode(true);
  const elementsToRemove = clone.querySelectorAll(
    'script, style, nav, button, noscript, [aria-hidden="true"], .MuiDrawer-root, .MuiDialog-root'
  );
  elementsToRemove.forEach((el) => el.remove());

  return clone.innerText || clone.textContent || '';
}

/**
 * Accessible Text-to-Speech (TTS) Read Aloud Button
 * Supports play/pause/resume/stop, chunked queueing, and Indian English / Hindi locale voices.
 */
export default function ReadAloudButton({
  text,
  size = 'small',
  variant = 'outlined',
  showLabel = true,
  color = 'inherit',
}) {
  const router = useRouter();
  const { t, i18n } = useTranslation('common');
  const locale = router.locale || i18n.language || 'en';

  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const [isSupported, setIsSupported] = useState(false);

  const chunksRef = useRef([]);
  const currentChunkIndexRef = useRef(0);
  const selectedVoiceRef = useRef(null);

  const isEnabled = process.env.NEXT_PUBLIC_FEATURE_TTS !== 'false';

  // Check browser synthesis capability and load voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);

      const updateVoices = () => {
        const available = window.speechSynthesis.getVoices();
        selectedVoiceRef.current = selectBestVoice(available, locale);
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;

      return () => {
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      };
    }
  }, [locale]);

  const stopReading = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
    chunksRef.current = [];
    currentChunkIndexRef.current = 0;
  }, []);

  // Cancel speech on route transitions
  useEffect(() => {
    router.events?.on('routeChangeStart', stopReading);
    return () => {
      router.events?.on('routeChangeStart', stopReading);
      stopReading();
    };
  }, [router.events, stopReading]);

  const speakNextChunk = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (currentChunkIndexRef.current >= chunksRef.current.length) {
      setStatus('idle');
      currentChunkIndexRef.current = 0;
      return;
    }

    const chunkTextToSpeak = chunksRef.current[currentChunkIndexRef.current];
    const utterance = new SpeechSynthesisUtterance(chunkTextToSpeak);

    if (selectedVoiceRef.current) {
      utterance.voice = selectedVoiceRef.current;
    }
    utterance.lang = locale === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 1.0;

    utterance.onend = () => {
      currentChunkIndexRef.current += 1;
      speakNextChunk();
    };

    utterance.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        console.warn('SpeechSynthesis error:', e.error);
      }
      setStatus('idle');
    };

    window.speechSynthesis.speak(utterance);
  }, [locale]);

  const startReading = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();

    // Determine target text: explicit text prop or page body
    const rawText = text || extractMainPageText();
    const chunks = chunkText(rawText);

    if (chunks.length === 0) return;

    chunksRef.current = chunks;
    currentChunkIndexRef.current = 0;
    setStatus('playing');

    speakNextChunk();
  };

  const pauseReading = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.pause();
    setStatus('paused');
  };

  const resumeReading = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.resume();
    setStatus('playing');
  };

  const handleToggle = () => {
    if (status === 'idle') {
      startReading();
    } else if (status === 'playing') {
      pauseReading();
    } else if (status === 'paused') {
      resumeReading();
    }
  };

  if (!isEnabled || !isSupported) return null;

  const tooltipTitle =
    status === 'idle'
      ? t('accessibility.readAloud') || 'Read Aloud'
      : status === 'playing'
        ? t('accessibility.pauseReading') || 'Pause Reading'
        : t('accessibility.resumeReading') || 'Resume Reading';

  const icon =
    status === 'idle' ? (
      <VolumeUpIcon sx={{ fontSize: size === 'small' ? '0.9rem !important' : '1.1rem' }} />
    ) : status === 'playing' ? (
      <PauseIcon sx={{ fontSize: size === 'small' ? '0.9rem !important' : '1.1rem' }} />
    ) : (
      <PlayArrowIcon sx={{ fontSize: size === 'small' ? '0.9rem !important' : '1.1rem' }} />
    );

  const label =
    status === 'idle'
      ? t('accessibility.readAloud') || 'Read'
      : status === 'playing'
        ? t('accessibility.pauseReading') || 'Pause'
        : t('accessibility.resumeReading') || 'Resume';

  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      <Tooltip title={tooltipTitle}>
        <Button
          size={size}
          variant={variant}
          color={color}
          onClick={handleToggle}
          startIcon={icon}
          aria-label={tooltipTitle}
          sx={{
            minWidth: showLabel ? 'auto' : 32,
            height: 24,
            px: showLabel ? 1 : 0,
            fontSize: '0.7rem',
            borderColor: 'rgba(255, 255, 255, 0.3)',
            color: 'inherit',
          }}
        >
          {showLabel ? label : null}
        </Button>
      </Tooltip>

      {status !== 'idle' && (
        <Tooltip title={t('accessibility.stopReading') || 'Stop Reading'}>
          <IconButton
            size="small"
            onClick={stopReading}
            aria-label={t('accessibility.stopReading') || 'Stop Reading'}
            sx={{
              p: 0.25,
              height: 24,
              width: 24,
              color: 'inherit',
              borderColor: 'rgba(255, 255, 255, 0.3)',
            }}
          >
            <StopIcon sx={{ fontSize: '0.85rem' }} />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}
