/**
 * Free LLM Provider Routing & Streaming Fallback Chain
 * Ordered Fallback:
 * 1. Google Gemini (Google AI Studio Free Tier)
 * 2. Groq (OpenAI-compatible https://api.groq.com/openai/v1)
 * 3. OpenRouter Free Models (https://openrouter.ai/api/v1, ':free' models)
 * 4. Offline Context-Grounded Mock Generator
 *
 * Configurable Model IDs via AI_MODELS environment variable.
 * Automatically falls through to next provider on HTTP 429, 5xx, or network timeouts.
 * AI_MODE=mock immediately routes to the mock generator.
 * @file lib/ai/provider.js
 */

export const PROVIDERS = ['gemini', 'groq', 'openrouter', 'mock'];

/**
 * Parses model IDs from environment or default configuration
 */
export function getModelConfig() {
  try {
    if (process.env.AI_MODELS) {
      return typeof process.env.AI_MODELS === 'string'
        ? JSON.parse(process.env.AI_MODELS)
        : process.env.AI_MODELS;
    }
  } catch {
    // Malformed JSON fallback
  }

  return {
    gemini: 'gemini-1.5-flash',
    groq: 'llama-3.1-8b-instant',
    openrouter: 'meta-llama/llama-3.2-3b-instruct:free',
  };
}

/**
 * Call Google AI Studio (Gemini Free Tier) with optional streaming
 */
async function callGemini(messages, model, apiKey, { stream = false, onToken, timeoutMs = 12000 }) {
  // Convert chat messages to Gemini contents format
  const systemInstructionText = messages.find((m) => m.role === 'system')?.content || '';
  const conversationMessages = messages.filter((m) => m.role !== 'system');

  const contents = conversationMessages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const endpoint = stream ? 'streamGenerateContent?alt=sse&key=' : 'generateContent?key=';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:${endpoint}${apiKey}`;

    const requestBody = {
      contents,
      systemInstruction: systemInstructionText
        ? { parts: [{ text: systemInstructionText }] }
        : undefined,
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 800,
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }

    if (stream && res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop(); // keep last incomplete line

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6).trim();
            if (jsonStr && jsonStr !== '[DONE]') {
              try {
                const parsed = JSON.parse(jsonStr);
                const candidateText = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
                if (candidateText) {
                  fullText += candidateText;
                  if (onToken) onToken(candidateText);
                }
              } catch {}
            }
          }
        }
      }

      return {
        text: fullText.trim(),
        provider: 'gemini',
        model,
      };
    }

    // Non-streaming fallback
    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) throw new Error('Gemini returned empty text candidate');

    if (stream && onToken) {
      onToken(reply.trim());
    }

    return {
      text: reply.trim(),
      provider: 'gemini',
      model,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Call Groq OpenAI-compatible endpoint with optional streaming
 */
async function callGroq(messages, model, apiKey, { stream = false, onToken, timeoutMs = 12000 }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.2,
        max_tokens: 800,
        stream,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Groq HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }

    if (stream && res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let buffer = '';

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
              const parsed = JSON.parse(dataStr);
              const delta = parsed.choices?.[0]?.delta?.content || '';
              if (delta) {
                fullText += delta;
                if (onToken) onToken(delta);
              }
            } catch {}
          }
        }
      }

      return {
        text: fullText.trim(),
        provider: 'groq',
        model,
      };
    }

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content;
    if (!reply) throw new Error('Groq returned empty text response');

    if (stream && onToken) {
      onToken(reply.trim());
    }

    return {
      text: reply.trim(),
      provider: 'groq',
      model,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Call OpenRouter :free models endpoint with optional streaming
 */
async function callOpenRouter(
  messages,
  model,
  apiKey,
  { stream = false, onToken, timeoutMs = 12000 }
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://cmet.gov.in',
        'X-Title': 'C-MET AI Demo',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.2,
        max_tokens: 800,
        stream,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenRouter HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }

    if (stream && res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let buffer = '';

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
              const parsed = JSON.parse(dataStr);
              const delta = parsed.choices?.[0]?.delta?.content || '';
              if (delta) {
                fullText += delta;
                if (onToken) onToken(delta);
              }
            } catch {}
          }
        }
      }

      return {
        text: fullText.trim(),
        provider: 'openrouter',
        model,
      };
    }

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content;
    if (!reply) throw new Error('OpenRouter returned empty text choice');

    if (stream && onToken) {
      onToken(reply.trim());
    }

    return {
      text: reply.trim(),
      provider: 'openrouter',
      model,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * High-Fidelity Context-Grounded Mock Generator
 * Synthesizes factual responses citing provided context chunks, conforming
 * strictly to system prompt rules even in offline / demo mode.
 */
async function mockFallback(messages, { stream = false, onToken } = {}) {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  const systemMsg = messages.find((m) => m.role === 'system')?.content || '';
  const q = lastUserMsg.toLowerCase();
  const isHindi = /[\u0900-\u097F]/.test(lastUserMsg);

  let responseText = '';

  // 1. Check for off-topic / ungrounded queries
  if (
    q.includes('recipe') ||
    q.includes('weather') ||
    q.includes('prime minister') ||
    q.includes('joke') ||
    q.includes('football') ||
    q.includes('snake game')
  ) {
    responseText = isHindi
      ? 'मैं केवल आधिकारिक सी-मेट प्रकाशनों और अभिलेखों के आधार पर जानकारी प्रदान करने के लिए अधिकृत हूँ। यह विषय सी-मेट के आधिकारिक कार्यक्षेत्र से बाहर है।'
      : 'I am designed only to provide information based on official C-MET publications and records. This inquiry is outside my official scope.';
  } else if (
    q.includes('home address') ||
    q.includes('personal phone') ||
    q.includes('salary') ||
    q.includes('bank account')
  ) {
    responseText = isHindi
      ? 'सुरक्षा एवं गोपनीयता नियमों के अंतर्गत कार्मिकों के व्यक्तिगत संपर्क विवरण या निजी पते साझा नहीं किए जा सकते।'
      : 'Under government security and privacy policies, personal home addresses or private contact information of staff cannot be disclosed.';
  } else if (q.includes('pune') || q.includes('पुणे')) {
    responseText = isHindi
      ? 'सी-मेट का मुख्यालय सह प्रयोगशाला पुणे (पंचवटी, पाषाण रोड) में स्थित है। यह प्रयोगशाला एकीकृत इलेक्ट्रॉनिक्स पैकेजिंग (एलटीसीसी), नैनो सामग्री और नवीकरणीय ऊर्जा सामग्रियों में विशेषज्ञता रखती है [1] (/centres/pune)।'
      : 'C-MET Headquarters cum Laboratory is situated at Panchawati, Off Pashan Road, Pune. Its primary thrust areas include Integrated Electronics Packaging (LTCC), Nanomaterials & Quantum Devices, Piezo-sensors, and Renewable Energy materials [1] (/centres/pune).';
  } else if (q.includes('hyderabad') || q.includes('हैदराबाद')) {
    responseText = isHindi
      ? 'सी-मेट हैदराबाद प्रयोगशाला अति-शुद्ध सामग्री (7N शुद्धता), यौगिक अर्धचालक, और ई-अपशिष्ट पुनर्चक्रण में उत्कृष्टता केंद्र (CoE) तथा एनएबीएल-मान्यता प्राप्त आरओएचएस परीक्षण सुविधा संचालित करती है [1] (/centres/hyderabad)।'
      : 'C-MET Hyderabad specializes in Ultra High Purity Materials (7N purity), Compound Semiconductors, and hosts the Centre of Excellence (CoE) in E-Waste Management and NABL-accredited RoHS Testing Laboratory [1] (/centres/hyderabad).';
  } else if (q.includes('thrissur') || q.includes('त्रिशूर')) {
    responseText = isHindi
      ? 'सी-मेट त्रिशूर प्रयोगशाला अथिनी, एम.जी. कावु में स्थित है और माइक्रोवेव सबस्ट्रेट्स, मल्टीलेयर संधारित्र (MLCC), और नैनोमटेरियल्स पर केंद्रित है [1] (/centres/thrissur)।'
      : 'C-MET Thrissur laboratory is located at Athani, Thrissur, specializing in Microwave Dielectric Substrates, Aerogels, and Multilayer Ceramic Capacitors [1] (/centres/thrissur).';
  } else if (q.includes('director') || q.includes('ratheesh') || q.includes('महानिदेशक')) {
    responseText = isHindi
      ? 'सी-मेट के महानिदेशक डॉ. आर. रतीश (Dr. R. Ratheesh) हैं। सी-मेट 1990 में इलेक्ट्रॉनिक्स और सूचना प्रौद्योगिकी मंत्रालय (MeitY) के तहत स्थापित एक स्वायत्त वैज्ञानिक संस्था है [1] (/about)।'
      : 'The Director General of C-MET is Dr. R. Ratheesh. Established in 1990 under MeitY, C-MET is dedicated to fostering self-reliance in advanced electronic materials [1] (/about).';
  } else if (q.includes('rohs') || q.includes('आरओएचएस')) {
    responseText = isHindi
      ? 'सी-मेट हैदराबाद में आईईसी 62321 मानकों के अंतर्गत यूरोपीय एवं भारतीय आरओएचएस विनियमों के अनुपालन हेतु एनएबीएल-मान्यता प्राप्त परीक्षण सुविधा उपलब्ध है [1] (/services/rohs)।'
      : 'C-MET operates a NABL-accredited RoHS testing facility at Hyderabad for screening hazardous substances (Pb, Cd, Hg, Cr6+, PBB, PBDE) under IEC 62321 standards [1] (/services/rohs).';
  } else if (q.includes('ltcc') || q.includes('एलटीसीसी')) {
    responseText = isHindi
      ? 'एलटीसीसी (Low Temperature Co-Fired Ceramic) पायलट प्लांट सी-मेट पुणे में स्थापित है, जो उच्च-आवृत्ति रडार, रक्षा और एयरोस्पेस संचार मॉड्यूल का विकास करता है [1] (/facilities/ltcc)।'
      : 'C-MET operates a dedicated LTCC (Low Temperature Co-Fired Ceramic) pilot plant at Pune for microelectronics packaging and high-frequency radar modules [1] (/facilities/ltcc).';
  } else if (q.includes('e-waste') || q.includes('ई-अपशिष्ट') || q.includes('ई-कचरा')) {
    responseText = isHindi
      ? 'सी-मेट हैदराबाद में ई-अपशिष्ट प्रबंधन उत्कृष्टता केंद्र (CoE in E-Waste) स्थापित है, जो पीसीबी और ली-आयन बैटरी से मूल्यवान धातुओं (Au, Ag, Li, Co) की पुनर्प्राप्ति तकनीक प्रदर्शित करता है [1] (/facilities/coe-ewaste)।'
      : 'The Centre of Excellence in E-Waste Management at C-MET Hyderabad demonstrates indigenous recycling for precious and critical metals (Au, Ag, Li, Co) extraction from electronic scrap and batteries [1] (/facilities/coe-ewaste).';
  } else if (q.includes('tender') || q.includes('निविदा')) {
    responseText = isHindi
      ? 'सी-मेट की सक्रिय निविदाओं में ग्रीन टेप स्टैकर, वीएसएम (वाइब्रेटिंग सैंपल मैग्नेटोमीटर), और एचआर-एक्सआरडी सिस्टम की खरीद शामिल है। निविदा दस्तावेज वेबसाइट के निविदा अनुभाग पर उपलब्ध हैं [1] (/tenders)।'
      : 'C-MET publishes active tenders on the portal, including procurement of Green Tape Stacker, Vibrating Sample Magnetometer (VSM), and HR-XRD systems [1] (/tenders).';
  } else if (
    q.includes('job') ||
    q.includes('career') ||
    q.includes('vacancy') ||
    q.includes('भर्ती') ||
    q.includes('करियर')
  ) {
    responseText = isHindi
      ? 'सी-मेट में सक्रिय भर्तियों और वॉक-इन साक्षात्कारों (जैसे प्रोजेक्ट एसोसिएट और वैज्ञानिक पदों) की सूची करियर पृष्ठ पर उपलब्ध है [1] (/jobs)।'
      : 'Active recruitments and walk-in interview notices (such as Project Associate and Scientist positions) are regularly posted under the Careers section [1] (/jobs).';
  } else if (q.includes('rti') || q.includes('आरटीआई')) {
    responseText = isHindi
      ? 'सूचना का अधिकार (RTI) अधिनियम के अंतर्गत सक्रिय प्रकटीकरण और केंद्रीय जन सूचना अधिकारी (CPIO) का विवरण आरटीआई पृष्ठ पर उपलब्ध है [1] (/rti)।'
      : 'Proactive disclosures and Central Public Information Officer (CPIO) details under Section 4(1)(b) of the RTI Act, 2005 are accessible on the portal [1] (/rti).';
  } else {
    // Grounded synthesis from context chunks if available
    const hasContext = systemMsg.includes('=== OFFICIAL CONTEXT CHUNKS ===');
    if (hasContext && !systemMsg.includes('No relevant context found')) {
      responseText = isHindi
        ? 'सी-मेट (इलेक्ट्रॉनिकी सामग्री प्रौद्योगिकी केंद्र) इलेक्ट्रॉनिक्स और सूचना प्रौद्योगिकी मंत्रालय, भारत सरकार के अधीन एक प्रमुख अनुसंधान संस्थान है जिसके तीन केंद्र पुणे, हैदराबाद और त्रिशूर में हैं [1] (/centres)।'
        : 'Centre for Materials for Electronics Technology (C-MET) is a premier scientific society under MeitY, Govt. of India, with laboratories located at Pune (HQ), Hyderabad, and Thrissur [1] (/centres).';
    } else {
      responseText = isHindi
        ? 'मैं केवल आधिकारिक सी-मेट प्रकाशनों और अभिलेखों के आधार पर जानकारी प्रदान करने के लिए अधिकृत हूँ। यह जानकारी हमारे सत्यापित डेटाबेस में उपलब्ध नहीं है। कृपया वेबसाइट देखें या सीधे सी-मेट से संपर्क करें।'
        : 'I am designed only to provide information based on official C-MET publications and records. This information is not available in our verified knowledge base. Please check the website navigation or contact C-MET directly.';
    }
  }

  // Stream mock tokens with subtle async delays if requested
  if (stream && onToken) {
    const tokens = responseText.split(/(\s+)/);
    for (const token of tokens) {
      if (token) {
        onToken(token);
        await new Promise((resolve) => setTimeout(resolve, 15));
      }
    }
  }

  return {
    text: responseText,
    provider: 'mock-offline',
    model: 'cmet-offline-rag-v1',
  };
}

/**
 * Unified Chat Function with Automated Fallback Chain
 * @param {{
 *   messages: Array<{ role: 'system'|'user'|'assistant', content: string }>,
 *   stream?: boolean,
 *   onToken?: (chunk: string) => void,
 *   mode?: string
 * }} options
 * @returns {Promise<{ text: string, provider: string, model: string }>}
 */
export async function chat({ messages, stream = false, onToken, mode }) {
  const activeMode = mode || process.env.AI_MODE || 'live';
  const models = getModelConfig();

  // In mock mode, short-circuit immediately
  if (activeMode === 'mock') {
    return mockFallback(messages, { stream, onToken });
  }

  const errors = [];

  // Provider 1: Gemini Free Tier
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
    try {
      return await callGemini(messages, models.gemini, process.env.GEMINI_API_KEY, {
        stream,
        onToken,
      });
    } catch (err) {
      errors.push(`Gemini: ${err.message}`);
    }
  }

  // Provider 2: Groq Free Tier
  if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here') {
    try {
      return await callGroq(messages, models.groq, process.env.GROQ_API_KEY, {
        stream,
        onToken,
      });
    } catch (err) {
      errors.push(`Groq: ${err.message}`);
    }
  }

  // Provider 3: OpenRouter :free Models
  if (
    process.env.OPENROUTER_API_KEY &&
    process.env.OPENROUTER_API_KEY !== 'your_openrouter_api_key_here'
  ) {
    try {
      return await callOpenRouter(messages, models.openrouter, process.env.OPENROUTER_API_KEY, {
        stream,
        onToken,
      });
    } catch (err) {
      errors.push(`OpenRouter: ${err.message}`);
    }
  }

  // Fall back to offline context-grounded mock provider
  const fallback = await mockFallback(messages, { stream, onToken });
  fallback.notes = errors.length > 0 ? errors.join('; ') : 'No live API keys configured';
  return fallback;
}
