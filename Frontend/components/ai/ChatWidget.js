import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Fab from '@mui/material/Fab';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import RefreshIcon from '@mui/icons-material/Refresh';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import MicIcon from '@mui/icons-material/Mic';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ReadAloudButton from './ReadAloudButton';
import VoiceInputButton from './VoiceInputButton';

const SUGGESTED_QUESTIONS_EN = [
  'What are the core thrust areas of C-MET Pune?',
  'Where is the RoHS testing facility located?',
  'Who is the Director General of C-MET?',
  'What are the current active tenders?',
];

const SUGGESTED_QUESTIONS_HI = [
  'सी-मेट पुणे के मुख्य अनुसंधान क्षेत्र क्या हैं?',
  'आरओएचएस (RoHS) परीक्षण सुविधा कहाँ स्थित है?',
  'सी-मेट के तीन केंद्र कहाँ-कहाँ हैं?',
  'सी-मेट के महानिदेशक कौन हैं?',
];

/**
 * Accessible Floating AI Chat Assistant Widget
 * RAG-powered chatbot over verified C-MET data with streaming responses.
 */
export default function ChatWidget() {
  const router = useRouter();
  const { t, i18n } = useTranslation('common');
  const locale = router.locale || i18n.language || 'en';
  const isHindi = locale === 'hi';

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'assistant',
      content: isHindi
        ? 'नमस्ते! मैं सी-मेट (इलेक्ट्रॉनिकी सामग्री प्रौद्योगिकी केंद्र) का आधिकारिक एआई सहायक हूँ। आप मुझसे प्रयोगशालाओं, अनुसंधान क्षेत्रों, सुविधाओं, आरओएचएस परीक्षण और सक्रिय निविदाओं के बारे में पूछ सकते हैं।'
        : 'Welcome to C-MET AI Assistant! I can help you with information regarding our laboratories at Pune, Hyderabad, and Thrissur, R&D thrust areas, RoHS testing, active tenders, and recruitments.',
      sources: [],
      provider: 'system',
    },
  ]);
  const [isStreaming, setIsStreaming] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Check feature flag
  const isEnabled = process.env.NEXT_PUBLIC_FEATURE_CHATBOT !== 'false';

  // Scroll to bottom on message update
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend) => {
    const queryText = (textToSend || input).trim();
    if (!queryText || isStreaming) return;

    const userMessageId = `user-${Date.now()}`;
    const assistantMessageId = `assistant-${Date.now()}`;

    const newMessages = [
      ...messages,
      { id: userMessageId, role: 'user', content: queryText },
      {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        sources: [],
        provider: '',
        isStreaming: true,
      },
    ];

    setMessages(newMessages);
    setInput('');
    setIsStreaming(true);

    try {
      const historyPayload = messages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .slice(-6);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: queryText,
          history: historyPayload,
          locale,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${response.status}`);
      }

      if (response.body && typeof response.body.getReader === 'function') {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulatedText = '';
        let sources = [];
        let provider = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop();

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();
              if (dataStr === '[DONE]') break;

              try {
                const event = JSON.parse(dataStr);
                if (event.type === 'context' && event.sources) {
                  sources = event.sources;
                } else if (event.type === 'token' && event.token) {
                  accumulatedText += event.token;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMessageId ? { ...m, content: accumulatedText, sources } : m
                    )
                  );
                } else if (event.type === 'done') {
                  provider = event.provider;
                }
              } catch {}
            }
          }
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMessageId
              ? {
                  ...m,
                  content: accumulatedText,
                  sources,
                  provider,
                  isStreaming: false,
                }
              : m
          )
        );
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMessageId
            ? {
                ...m,
                content: isHindi
                  ? 'क्षमा करें, सहायक व्यस्त है या नेटवर्क त्रुटि हुई है। कृपया हमारे खोज अनुभाग का उपयोग करें।'
                  : 'The assistant is currently busy or a network issue occurred. Please try searching or try again in a moment.',
                isStreaming: false,
              }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: isHindi
          ? 'वार्तालाप साफ़ कर दिया गया है। आप कोई अन्य प्रश्न पूछ सकते हैं।'
          : 'Conversation cleared. You can ask another question regarding C-MET.',
        sources: [],
      },
    ]);
  };

  const suggestedQuestions = isHindi ? SUGGESTED_QUESTIONS_HI : SUGGESTED_QUESTIONS_EN;

  if (!isEnabled) return null;

  return (
    <>
      {/* Floating Action Button (FAB) */}
      <Tooltip title="Ask C-MET AI (Demo)" placement="left">
        <Fab
          color="primary"
          aria-label="Open C-MET AI Assistant"
          onClick={() => setIsOpen(true)}
          sx={{
            position: 'fixed',
            bottom: { xs: 20, md: 28 },
            right: { xs: 20, md: 28 },
            zIndex: 1200,
            boxShadow: 4,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            '&:hover': {
              bgcolor: 'primary.dark',
              transform: 'scale(1.05)',
            },
            transition: 'transform 0.2s ease, background-color 0.2s ease',
          }}
        >
          <SmartToyIcon />
        </Fab>
      </Tooltip>

      {/* Slide-out Chat Drawer */}
      <Drawer
        anchor="right"
        open={isOpen}
        onClose={() => setIsOpen(false)}
        sx={{
          zIndex: 1300,
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 440 },
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.default',
          },
        }}
      >
        {/* Drawer Header */}
        <Box
          sx={{
            p: 2,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: 1,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <SmartToyIcon sx={{ fontSize: 26 }} />
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                C-MET AI Assistant
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.85, fontSize: '0.725rem' }}>
                Official R&D Knowledge Assistant (Demo)
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.5}>
            <Tooltip title="Clear chat history">
              <IconButton size="small" color="inherit" onClick={handleClearChat}>
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Close assistant">
              <IconButton size="small" color="inherit" onClick={() => setIsOpen(false)}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>

        {/* GIGW Official Disclaimer Strip */}
        <Box
          sx={{
            px: 2,
            py: 0.75,
            bgcolor: 'warning.light',
            color: 'warning.contrastText',
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Typography variant="caption" sx={{ fontSize: '0.7rem', display: 'block' }}>
            <strong>Demo Note:</strong> AI generated answers may be inaccurate. Grounded on official
            C-MET publications.
          </Typography>
        </Box>

        {/* Chat Message Scrollable Container */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <Box
                key={m.id}
                sx={{
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                }}
              >
                <Paper
                  elevation={isUser ? 2 : 1}
                  sx={{
                    p: 1.5,
                    bgcolor: isUser ? 'primary.main' : 'background.paper',
                    color: isUser ? 'primary.contrastText' : 'text.primary',
                    borderRadius: isUser ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                    border: isUser ? 'none' : '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '0.875rem',
                      whiteSpace: 'pre-line',
                      wordBreak: 'break-word',
                    }}
                  >
                    {m.content}
                    {m.isStreaming && (
                      <Box component="span" sx={{ ml: 0.5, animation: 'blink 1s infinite' }}>
                        ●
                      </Box>
                    )}
                  </Typography>

                  {/* Sources Chips */}
                  {m.sources && m.sources.length > 0 && (
                    <Box sx={{ mt: 1.5, pt: 1, borderTop: 1, borderColor: 'divider' }}>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, display: 'block', mb: 0.5, color: 'text.secondary' }}
                      >
                        Sources:
                      </Typography>
                      <Stack
                        direction="row"
                        spacing={0.75}
                        flexWrap="wrap"
                        useFlexGap
                        sx={{ gap: 0.5 }}
                      >
                        {m.sources.map((src, idx) => (
                          <Chip
                            key={src.id || idx}
                            size="small"
                            label={`[${idx + 1}] ${src.title}`}
                            clickable
                            component="a"
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            icon={<OpenInNewIcon sx={{ fontSize: '0.75rem !important' }} />}
                            sx={{
                              height: 22,
                              fontSize: '0.675rem',
                              fontWeight: 600,
                            }}
                          />
                        ))}
                      </Stack>
                    </Box>
                  )}

                  {/* Actions Bar for Assistant Responses */}
                  {!isUser && m.content && !m.isStreaming && (
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      justifyContent="space-between"
                      sx={{ mt: 1, pt: 0.5 }}
                    >
                      {m.provider && (
                        <Typography
                          variant="caption"
                          sx={{ fontSize: '0.65rem', color: 'text.muted' }}
                        >
                          Model: {m.provider}
                        </Typography>
                      )}
                      <Box sx={{ ml: 'auto' }}>
                        <ReadAloudButton text={m.content} showLabel={false} size="small" />
                      </Box>
                    </Stack>
                  )}
                </Paper>
              </Box>
            );
          })}

          {/* Suggested Quick Questions (Shown at beginning) */}
          {messages.length <= 2 && (
            <Box sx={{ mt: 1 }}>
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 1 }}
              >
                Suggested inquiries:
              </Typography>
              <Stack spacing={0.75}>
                {suggestedQuestions.map((q) => (
                  <Chip
                    key={q}
                    label={q}
                    clickable
                    onClick={() => handleSendMessage(q)}
                    variant="outlined"
                    color="primary"
                    sx={{
                      justifyContent: 'flex-start',
                      height: 'auto',
                      py: 0.75,
                      px: 1,
                      '& .MuiChip-label': {
                        whiteSpace: 'normal',
                        textAlign: 'left',
                        fontSize: '0.775rem',
                      },
                    }}
                  />
                ))}
              </Stack>
            </Box>
          )}

          <div ref={messagesEndRef} />
        </Box>

        <Divider />

        {/* Input Bar */}
        <Box sx={{ p: 1.5, bgcolor: 'background.paper' }}>
          <Stack direction="row" spacing={1} alignItems="flex-end">
            <TextField
              inputRef={inputRef}
              fullWidth
              multiline
              maxRows={3}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 400))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={
                isHindi
                  ? 'सी-मेट के बारे में पूछें...'
                  : 'Ask about C-MET laboratories, research, tenders...'
              }
              variant="outlined"
              size="small"
              disabled={isStreaming}
              sx={{
                '& .MuiOutlinedInput-root': {
                  fontSize: '0.875rem',
                  borderRadius: 1.5,
                },
              }}
            />

            {/* Voice Input Button */}
            <VoiceInputButton onResult={(transcript) => setInput(transcript)} size="small" />

            {/* Send Button */}
            <IconButton
              color="primary"
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || isStreaming}
              sx={{
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': { bgcolor: 'primary.dark' },
                '&.Mui-disabled': {
                  bgcolor: 'action.disabledBackground',
                  color: 'action.disabled',
                },
              }}
            >
              {isStreaming ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <SendIcon fontSize="small" />
              )}
            </IconButton>
          </Stack>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.75, px: 0.5 }}>
            <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.muted' }}>
              Press Enter to send
            </Typography>
            <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.muted' }}>
              {input.length} / 400
            </Typography>
          </Box>
        </Box>
      </Drawer>
    </>
  );
}
