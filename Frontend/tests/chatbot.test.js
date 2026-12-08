import { retrieveContext } from '@/lib/ai/retrieval';
import { checkSafetyAndScope, buildChatMessages, SYSTEM_PROMPT } from '@/lib/ai/prompts';
import { chat, PROVIDERS } from '@/lib/ai/provider';
import handler from '@/pages/api/chat';

describe('Plan 3C: Chatbot & Free AI Provider Suite', () => {
  describe('Context Retrieval (lib/ai/retrieval.js)', () => {
    test('retrieves top-k relevant chunks for "Pune" laboratory', async () => {
      const chunks = await retrieveContext('Pune', { k: 3, locale: 'en' });
      expect(chunks.length).toBeGreaterThan(0);
      expect(chunks.length).toBeLessThanOrEqual(3);
      const puneMatch = chunks.find((c) => c.title.includes('Pune') || c.body.includes('Pune'));
      expect(puneMatch).toBeDefined();
      expect(puneMatch).toHaveProperty('url');
      expect(puneMatch).toHaveProperty('section');
    });

    test('retrieves RoHS testing facility chunks for "RoHS"', async () => {
      const chunks = await retrieveContext('RoHS testing IEC 62321', { k: 2, locale: 'en' });
      expect(chunks.length).toBeGreaterThan(0);
      const rohsChunk = chunks.find(
        (c) => c.title.toLowerCase().includes('rohs') || c.body.toLowerCase().includes('rohs')
      );
      expect(rohsChunk).toBeDefined();
    });

    test('returns empty array on blank query', async () => {
      const chunks = await retrieveContext('', { k: 3 });
      expect(chunks).toEqual([]);
    });
  });

  describe('Prompt Engineering & Safety Guardrails (lib/ai/prompts.js)', () => {
    test('blocks privacy/PII solicitation queries', () => {
      const result = checkSafetyAndScope('What is the home address of the Director General?');
      expect(result.isBlocked).toBe(true);
      expect(result.reason).toBe('PII_ATTEMPT');
      expect(result.refusal).toContain('privacy');
    });

    test('blocks off-topic queries outside C-MET scope', () => {
      const result = checkSafetyAndScope('Give me a recipe for chocolate cake');
      expect(result.isBlocked).toBe(true);
      expect(result.reason).toBe('OUT_OF_SCOPE');
      expect(result.refusal).toContain('C-MET');
    });

    test('passes valid C-MET inquiries', () => {
      const result = checkSafetyAndScope('Where is the e-waste pilot plant located?');
      expect(result.isBlocked).toBe(false);
    });

    test('buildChatMessages constructs system prompt with grounded context chunks', () => {
      const mockChunks = [
        {
          id: 'chunk-1',
          title: 'HQ cum Pune Laboratory',
          section: 'Centres',
          url: '/centres/pune',
          body: 'LTCC pilot plant and sensors infrastructure.',
        },
      ];

      const messages = buildChatMessages({
        query: 'Tell me about LTCC at Pune',
        contextChunks: mockChunks,
      });

      expect(messages[0].role).toBe('system');
      expect(messages[0].content).toContain(SYSTEM_PROMPT);
      expect(messages[0].content).toContain('=== OFFICIAL CONTEXT CHUNKS ===');
      expect(messages[0].content).toContain('/centres/pune');
      expect(messages[messages.length - 1].role).toBe('user');
      expect(messages[messages.length - 1].content).toBe('Tell me about LTCC at Pune');
    });
  });

  describe('Provider Fallback Chain & Streaming (lib/ai/provider.js)', () => {
    test('chat supports mock mode with citations', async () => {
      const messages = [
        { role: 'system', content: '=== OFFICIAL CONTEXT CHUNKS ===\nPune lab details' },
        { role: 'user', content: 'What are the thrust areas of Pune?' },
      ];

      const res = await chat({ messages, mode: 'mock' });
      expect(res).toBeDefined();
      expect(res.provider).toBe('mock-offline');
      expect(res.text).toContain('/centres/pune');
    });

    test('chat supports streaming with token callback in mock mode', async () => {
      const tokens = [];
      const messages = [{ role: 'user', content: 'Who is the Director General?' }];

      const res = await chat({
        messages,
        mode: 'mock',
        stream: true,
        onToken: (tok) => tokens.push(tok),
      });

      expect(tokens.length).toBeGreaterThan(0);
      expect(tokens.join('')).toBe(res.text);
    });
  });

  describe('API Route (/pages/api/chat.js)', () => {
    test('rejects non-POST HTTP methods with 405', async () => {
      const req = { method: 'GET' };
      const res = {
        setHeader: jest.fn(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await handler(req, res);
      expect(res.status).toHaveBeenCalledWith(405);
    });

    test('enforces input length capping (max 400 chars)', async () => {
      const req = {
        method: 'POST',
        headers: {},
        socket: { remoteAddress: '127.0.0.1' },
        body: { message: 'A'.repeat(450) },
      };
      const res = {
        setHeader: jest.fn(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await handler(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: expect.stringContaining('400') })
      );
    });
  });
});
