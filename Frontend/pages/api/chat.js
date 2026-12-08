/**
 * C-MET AI Chat Assistant API Route
 * Features:
 * - Server-Sent Events (SSE) streaming
 * - Sliding window per-IP rate limiting (20 req / 60 sec)
 * - Strict input length capping (max 400 chars)
 * - Zero PII logging
 * - RAG context retrieval over public/search-index.json
 * - Free LLM fallback routing (Gemini -> Groq -> OpenRouter -> Offline Mock)
 * @file pages/api/chat.js
 */

import { retrieveContext } from '@/lib/ai/retrieval';
import { checkSafetyAndScope, buildChatMessages } from '@/lib/ai/prompts';
import { chat } from '@/lib/ai/provider';
import { recordVisit } from '@/lib/cms/analytics';

// In-memory rate limiting store: ip -> { count, resetTime }
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 20;

function checkRateLimit(ip) {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - 1 };
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000),
    };
  }

  record.count += 1;
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - record.count };
}

// Clean up stale rate limit entries periodically
setInterval(
  () => {
    const now = Date.now();
    for (const [ip, record] of rateLimitMap.entries()) {
      if (now > record.resetTime) {
        rateLimitMap.delete(ip);
      }
    }
  },
  5 * 60 * 1000
);

export default async function handler(req, res) {
  recordVisit({ kind: 'api', path: '/api/chat' });
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // 1. IP Rate Limiting (Sanitized IP detection)
  const forwarded = req.headers['x-forwarded-for'];
  const clientIp =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.socket.remoteAddress || '127.0.0.1';

  const rateCheck = checkRateLimit(clientIp);
  if (!rateCheck.allowed) {
    res.setHeader('Retry-After', String(rateCheck.retryAfterSeconds));
    return res.status(429).json({
      error: 'Rate limit exceeded. Please wait a moment before sending more messages.',
      retryAfter: rateCheck.retryAfterSeconds,
    });
  }

  // 2. Validate input and apply length cap
  const { message, history = [], locale = 'en', stream = true } = req.body || {};

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Message cannot be empty.' });
  }

  const trimmedMessage = message.trim();
  const MAX_INPUT_CHARS = 400;
  if (trimmedMessage.length > MAX_INPUT_CHARS) {
    return res.status(400).json({
      error: `Message exceeds maximum allowed length of ${MAX_INPUT_CHARS} characters.`,
    });
  }

  // Privacy: Log anonymized event only — NO prompt text and NO IP logged
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[ChatAPI] Query received (length: ${trimmedMessage.length}, locale: ${locale})`);
  }

  // 3. Safety & Scope Check
  const safety = checkSafetyAndScope(trimmedMessage, locale);
  if (safety.isBlocked) {
    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      if (res.flushHeaders) res.flushHeaders();

      res.write(`data: ${JSON.stringify({ type: 'context', sources: [] })}\n\n`);
      res.write(`data: ${JSON.stringify({ type: 'token', token: safety.refusal })}\n\n`);
      res.write(
        `data: ${JSON.stringify({ type: 'done', provider: 'guardrail', model: 'safety-filter' })}\n\n`
      );
      res.write('data: [DONE]\n\n');
      return res.end();
    }

    return res.status(200).json({
      text: safety.refusal,
      sources: [],
      provider: 'guardrail',
      model: 'safety-filter',
    });
  }

  // 4. Retrieve Context Chunks from Fuse.js search index
  let contextChunks = [];
  try {
    contextChunks = await retrieveContext(trimmedMessage, { k: 4, locale });
  } catch (err) {
    console.warn('[ChatAPI] Context retrieval warning:', err.message);
  }

  const sources = contextChunks.map((c) => ({
    id: c.id,
    title: c.title,
    section: c.section,
    url: c.url,
  }));

  // 5. Build LLM prompt messages
  const llmMessages = buildChatMessages({
    query: trimmedMessage,
    contextChunks,
    history,
    locale,
  });

  // 6. Streaming or Non-streaming Response Execution
  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    if (res.flushHeaders) res.flushHeaders();

    // Send sources first
    res.write(`data: ${JSON.stringify({ type: 'context', sources })}\n\n`);

    try {
      const result = await chat({
        messages: llmMessages,
        stream: true,
        onToken: (token) => {
          res.write(`data: ${JSON.stringify({ type: 'token', token })}\n\n`);
        },
      });

      res.write(
        `data: ${JSON.stringify({
          type: 'done',
          provider: result.provider,
          model: result.model,
        })}\n\n`
      );
      res.write('data: [DONE]\n\n');
      return res.end();
    } catch (err) {
      console.error('[ChatAPI] LLM execution error:', err.message);
      res.write(
        `data: ${JSON.stringify({
          type: 'error',
          error: 'Assistant is currently busy. Please try our search index instead.',
        })}\n\n`
      );
      res.write('data: [DONE]\n\n');
      return res.end();
    }
  }

  // Non-streaming response
  try {
    const result = await chat({ messages: llmMessages, stream: false });
    return res.status(200).json({
      text: result.text,
      sources,
      provider: result.provider,
      model: result.model,
    });
  } catch (err) {
    console.error('[ChatAPI] Non-streaming error:', err.message);
    return res.status(500).json({
      error: 'Assistant is currently busy. Please try our search index instead.',
    });
  }
}
