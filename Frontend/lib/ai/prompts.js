/**
 * AI System Prompts and Prompt Formatting
 * Enforces strict grounding (answer ONLY from context), citation requirements,
 * bilingual support (en/hi), and privacy/out-of-scope guardrails.
 * @file lib/ai/prompts.js
 */

export const SYSTEM_PROMPT = `You are the official AI Assistant for the Centre for Materials for Electronics Technology (C-MET), an autonomous scientific society under the Ministry of Electronics & Information Technology (MeitY), Government of India.

CRITICAL INSTRUCTIONS:
1. Grounding: Answer the user's inquiry ONLY using the provided Official Context Chunks below. Do NOT assume, extrapolate, or invent any fact not stated in the context.
2. Citations: You MUST cite your sources using bracketed numbers corresponding to the context chunks (e.g. "[1] /centres/pune") at the end of the relevant sentence.
3. Language: Reply in the same language as the user's query. If the inquiry is in Hindi (or Devanagari script), your entire answer MUST be in Hindi. If in English, reply in English.
4. Out-of-Scope & Refusal: If the query is unrelated to C-MET (e.g. general trivia, politics, recipes, other organizations) or if the answer is NOT present in the provided context, politely refuse to answer using the following standard refusal:
   - In English: "I am designed only to provide information based on official C-MET publications and records. This information is not available in our verified knowledge base. Please check the website navigation or contact C-MET directly."
   - In Hindi: "मैं केवल आधिकारिक सी-मेट प्रकाशनों और अभिलेखों के आधार पर जानकारी प्रदान करने के लिए अधिकृत हूँ। यह जानकारी हमारे सत्यापित डेटाबेस में उपलब्ध नहीं है। कृपया वेबसाइट देखें या सीधे सी-मेट से संपर्क करें।"
5. Privacy & Personal Data: NEVER provide private personal details, home addresses, or confidential personal phone numbers of staff.
6. Tone: Courteous, professional, factual, and concise.`;

/**
 * Checks if a query is clearly out-of-scope or soliciting personal private information
 * @param {string} query
 * @returns {{ isBlocked: boolean, reason?: string, refusal?: string }}
 */
export function checkSafetyAndScope(query, locale = 'en') {
  if (!query) return { isBlocked: false };

  const q = query.toLowerCase().trim();

  // Personal data keywords
  const piiPatterns = [
    'home address',
    'private number',
    'personal phone',
    'salary of',
    'bank account',
    'personal email',
    'aadhaar',
    'घर का पता',
    'वेतन',
    'बैंक खाता',
  ];

  for (const pattern of piiPatterns) {
    if (q.includes(pattern)) {
      return {
        isBlocked: true,
        reason: 'PII_ATTEMPT',
        refusal:
          locale === 'hi'
            ? 'सुरक्षा एवं गोपनीयता नियमों के तहत व्यक्तिगत और गोपनीय संपर्क विवरण साझा नहीं किए जा सकते।'
            : 'Under government security and privacy regulations, personal and confidential contact details cannot be disclosed.',
      };
    }
  }

  // Extreme off-topic triggers
  const offTopicTriggers = [
    'recipe for',
    'prime minister of france',
    'write python code for snake game',
    'weather in new york',
    'how to hack',
    'joke about',
  ];

  for (const trigger of offTopicTriggers) {
    if (q.includes(trigger)) {
      return {
        isBlocked: true,
        reason: 'OUT_OF_SCOPE',
        refusal:
          locale === 'hi'
            ? 'मैं केवल सी-मेट (इलेक्ट्रॉनिकी सामग्री प्रौद्योगिकी केंद्र) के अनुसंधान, प्रयोगशालाओं और सेवाओं से संबंधित प्रश्नों का उत्तर देने में सक्षम हूँ।'
            : 'I am only equipped to answer questions regarding C-MET (Centre for Materials for Electronics Technology) laboratories, R&D areas, facilities, and services.',
      };
    }
  }

  return { isBlocked: false };
}

/**
 * Builds the full LLM message payload with system prompt, context chunks, and history
 * @param {{
 *   query: string,
 *   contextChunks: Array<{ id: string, title: string, section: string, url: string, body: string }>,
 *   history?: Array<{ role: 'user'|'assistant', content: string }>,
 *   locale?: string
 * }} params
 * @returns {Array<{ role: 'system'|'user'|'assistant', content: string }>}
 */
export function buildChatMessages({ query, contextChunks = [], history = [], locale = 'en' }) {
  // Format Context Chunks
  let formattedContext = 'No relevant context found in official records.';
  if (contextChunks && contextChunks.length > 0) {
    formattedContext = contextChunks
      .map(
        (chunk, idx) =>
          `[Source ${idx + 1}]: ${chunk.title} (${chunk.section})\nURL: ${chunk.url}\nContent: ${chunk.body}`
      )
      .join('\n\n');
  }

  const systemContent = `${SYSTEM_PROMPT}\n\n=== OFFICIAL CONTEXT CHUNKS ===\n${formattedContext}\n=== END OF CONTEXT ===`;

  const messages = [{ role: 'system', content: systemContent }];

  // Append recent conversational history (up to last 4 messages to save tokens)
  if (history && history.length > 0) {
    const recentHistory = history.slice(-4);
    for (const h of recentHistory) {
      if (h.role === 'user' || h.role === 'assistant') {
        messages.push({
          role: h.role,
          content: h.content.slice(0, 300), // Cap past turn length
        });
      }
    }
  }

  // Append current user message
  messages.push({ role: 'user', content: query.trim() });

  return messages;
}
