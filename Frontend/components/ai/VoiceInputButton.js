import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';

/**
 * Accessible Voice Input Button
 * Utilizes W3C SpeechRecognition / webkitSpeechRecognition API.
 * Feature-detected and automatically hidden in browsers lacking speech recognition support.
 */
export default function VoiceInputButton({
  onResult,
  size = 'small',
  color = 'primary',
  ariaLabel,
  sx = {},
}) {
  const router = useRouter();
  const { t, i18n } = useTranslation('common');
  const locale = router.locale || i18n.language || 'en';
  const isHindi = locale === 'hi';

  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef(null);
  const isEnabled = process.env.NEXT_PUBLIC_FEATURE_VOICE !== 'false';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

      if (SpeechRecognition) {
        setIsSupported(true);
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onerror = (e) => {
          console.warn('SpeechRecognition error:', e.error);
          setIsListening(false);
        };

        recognition.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript;
          if (transcript && onResult) {
            onResult(transcript);
          }
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, [onResult]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = isHindi ? 'hi-IN' : 'en-IN';
        recognitionRef.current.start();
      } catch (err) {
        console.warn('SpeechRecognition start failed:', err);
        setIsListening(false);
      }
    }
  };

  // Gracefully hide if feature flag is disabled or browser does not support SpeechRecognition
  if (!isEnabled || !isSupported) return null;

  const tooltipTitle = isListening
    ? t('accessibility.listening') || 'Listening... speak now'
    : t('accessibility.voiceInput') || 'Voice Input (Click to speak)';

  const defaultAriaLabel = ariaLabel || tooltipTitle;

  return (
    <Tooltip title={tooltipTitle}>
      <IconButton
        size={size}
        color={isListening ? 'error' : color}
        onClick={toggleListening}
        aria-label={defaultAriaLabel}
        aria-pressed={isListening}
        sx={{
          border: isListening ? 1 : 'none',
          borderColor: isListening ? 'error.main' : 'transparent',
          bgcolor: isListening ? 'error.light' : 'transparent',
          transition: 'all 0.2s ease',
          animation: isListening ? 'pulse 1.5s infinite' : 'none',
          ...sx,
        }}
      >
        {isListening ? (
          <MicOffIcon fontSize={size === 'small' ? 'small' : 'medium'} />
        ) : (
          <MicIcon fontSize={size === 'small' ? 'small' : 'medium'} />
        )}
      </IconButton>
    </Tooltip>
  );
}
