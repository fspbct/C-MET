# C-MET AI Demo & Voice/Speech Capabilities

This document provides technical documentation on the AI features, browser API capabilities, voice availability across operating systems, and production upgrade pathways for the C-MET portal proposal.

---

## 1. Browser & OS Voice Compatibility Matrix

The C-MET portal utilizes standard **W3C Web Speech APIs** (`window.speechSynthesis` and `window.SpeechRecognition` / `window.webkitSpeechRecognition`) to deliver free, keyless text-to-speech and voice input without third-party recurring licensing costs.

| Browser / Environment | Platform / OS                     | Speech Synthesis (`speechSynthesis`) |               Voice Input (`SpeechRecognition`)               | Default Hindi Voice Availability                                         |
| :-------------------- | :-------------------------------- | :----------------------------------: | :-----------------------------------------------------------: | :----------------------------------------------------------------------- |
| **Google Chrome**     | Windows / macOS / Android / Linux |           ✅ Full Support            |          ✅ Full Support (`webkitSpeechRecognition`)          | High (Ships with Google हिन्दी `hi-IN` & Google Indian English `en-IN`)  |
| **Microsoft Edge**    | Windows / macOS / Android         |           ✅ Full Support            |                        ✅ Full Support                        | High (Microsoft Swara / Madhur `hi-IN` Natural neural voices)            |
| **Mozilla Firefox**   | Windows / macOS / Linux           |           ✅ Full Support            | ⚠️ Disabled by default (`media.webspeech.recognition.enable`) | OS-dependent (Requires Hindi Windows/macOS voice pack installed)         |
| **Apple Safari**      | macOS / iOS / iPadOS              |           ✅ Full Support            |            ✅ Full Support (iOS 14.5+ / macOS 12+)            | Medium (Apple Lekha / Rishi `hi-IN` voice)                               |
| **Linux (Chromium)**  | Ubuntu / Debian / Fedora          |           ✅ Full Support            |                        ✅ Full Support                        | Relies on Chrome's built-in network speech engine or `speech-dispatcher` |

---

## 2. Graceful Degradation & Resilience

1. **Feature Detection & Auto-Hiding**:
   - `VoiceInputButton` automatically tests for `window.SpeechRecognition || window.webkitSpeechRecognition`.
   - In unsupported browsers (e.g. Firefox standard settings), the microphone button is hidden from search and chat inputs with zero UI breakage.
2. **Text Chunking for Long Documents**:
   - Chromium-based browsers experience a known engine freeze when passing single speech utterances exceeding 200–300 characters.
   - `ReadAloudButton` implements `chunkText()` to slice text on natural sentence boundaries (English periods, Hindi Dandas `।`, commas) to stream clean, uninterrupted audio through the entire page.
3. **Locale-Aware Voice Matching**:
   - When `locale === 'hi'`, `selectBestVoice()` prioritizes `hi-IN` and `hi` voices.
   - When `locale === 'en'`, it prioritizes `en-IN` (Indian English accent).
   - If no regional voice is installed on the user's OS, it falls back gracefully to the primary default synthesizer voice without throwing runtime errors.
4. **Route Transition Cleanup**:
   - Any active speech synthesis or voice recognition is canceled immediately upon page navigation via `router.events.on('routeChangeStart')`.

---

## 3. Proposal Feature Flags

All AI features sit behind environment variables defined in `.env.example`:

- `NEXT_PUBLIC_FEATURE_CHATBOT=true` — Controls the floating AI chat assistant drawer.
- `NEXT_PUBLIC_FEATURE_TTS=true` — Controls `ReadAloudButton` text-to-speech on the top accessibility bar and chat answers.
- `NEXT_PUBLIC_FEATURE_VOICE=true` — Controls `VoiceInputButton` microphone triggers in search inputs and the chat widget.
- `AI_MODE=mock` — Toggles between live free-tier API routing and context-grounded offline mock generation.

---

## 4. Production Upgrade Pathways

For the subsequent production phase following proposal sign-off:

1. **Bhashini Integration (National Language Translation Mission)**:
   - Migrate browser speech APIs to MeitY's official **Digital India Bhashini** APIs for high-accuracy Automated Speech Recognition (ASR) and Text-to-Speech (TTS) supporting all 22 scheduled Indian languages (including labs' local languages: Marathi in Pune, Telugu in Hyderabad, and Malayalam in Thrissur).
2. **On-Premise / Edge Neural Speech**:
   - Self-hosted open-source **Piper TTS** (ONNX / WebAssembly runtime) packaged as a local microservice behind Nginx for 100% data sovereign, offline-capable, server-side speech generation.
3. **Dedicated Enterprise LLM**:
   - Transition from public free-tier fallbacks (Gemini/Groq/OpenRouter) to approved Government Cloud (MeitY/NIC empanelled) hosted models with strict data residency and logging compliance.
