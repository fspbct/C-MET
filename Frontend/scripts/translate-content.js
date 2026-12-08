/**
 * Draft Hindi Translations Script using Free LLM Router
 * Outputs drafted translations into /data/_drafts/ for human review.
 * RULE §5.10 & §6: Never auto-publish or overwrite original files in /data.
 * @file scripts/translate-content.js
 */

const fs = require('fs');
const path = require('path');

// We use dynamic import for provider.js (ESM)
async function main() {
  const { chat } = await import('../lib/ai/provider.js');

  const dataDir = path.resolve(__dirname, '../data');
  const draftsDir = path.resolve(dataDir, '_drafts');

  if (!fs.existsSync(draftsDir)) {
    fs.mkdirSync(draftsDir, { recursive: true });
  }

  console.log('--- C-MET Content Translation Drafter (Hindi) ---');
  console.log('Target draft output directory:', draftsDir);

  const filesToDraft = [
    'centres.json',
    'rnd-areas.json',
    'announcements.json',
    'director-message.json',
  ];

  for (const filename of filesToDraft) {
    const filePath = path.join(dataDir, filename);
    if (!fs.existsSync(filePath)) {
      console.warn(`File not found: ${filePath}, skipping...`);
      continue;
    }

    console.log(`\nProcessing ${filename}...`);
    const rawData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const draftItems = [];

    // Helper to request Hindi translation from provider.js
    const translateText = async (text, context = '') => {
      if (!text || typeof text !== 'string') return text;
      const prompt = `You are an official Indian government Hindi translator for C-MET (Ministry of Electronics & IT). Translate the following English text to official, natural standard Hindi (Devanagari script). Maintain technical terminology accurately.\n\nContext: ${context}\nEnglish text: "${text}"\n\nHindi translation:`;

      try {
        const response = await chat({
          messages: [
            {
              role: 'system',
              content:
                'You are an expert official translator for the Government of India, translating electronic materials and scientific research texts into Devanagari Hindi.',
            },
            { role: 'user', content: prompt },
          ],
        });

        // Clean out any quotes or markdown wrapping
        return response.text.replace(/^["'`]|["'`]$/g, '').trim();
      } catch (err) {
        console.error(`Translation error for text snippet: ${err.message}`);
        return `[TODO(translation)] ${text}`;
      }
    };

    if (Array.isArray(rawData)) {
      for (const item of rawData.slice(0, 3)) {
        // Sample first 3 items per collection for draft demo
        const drafted = {
          id: item.id || item.tenderNo,
          name: item.name ? await translateText(item.name, 'Entity title') : undefined,
          title: item.title ? await translateText(item.title, 'Entity title') : undefined,
          summary: item.summary ? await translateText(item.summary, 'Summary') : undefined,
          overview: item.overview ? await translateText(item.overview, 'Overview') : undefined,
          original: item,
        };
        draftItems.push(drafted);
      }
    } else if (typeof rawData === 'object') {
      const drafted = {
        name: rawData.name,
        greeting: rawData.greeting ? await translateText(rawData.greeting, 'Greeting') : undefined,
        bodyParagraphs: [],
        original: rawData,
      };

      if (Array.isArray(rawData.bodyParagraphs)) {
        for (const p of rawData.bodyParagraphs.slice(0, 2)) {
          drafted.bodyParagraphs.push(await translateText(p, 'Director message'));
        }
      }
      draftItems.push(drafted);
    }

    const draftPayload = {
      _metadata: {
        sourceFile: filename,
        draftedAt: new Date().toISOString(),
        status: 'draft_for_human_review',
        instructions:
          'DO NOT AUTO-PUBLISH. Review each translation for official terminology before merging into public/locales or production data.',
      },
      draftItems,
    };

    const outPath = path.join(draftsDir, `${path.basename(filename, '.json')}-hi.draft.json`);
    fs.writeFileSync(outPath, JSON.stringify(draftPayload, null, 2), 'utf-8');
    console.log(`✓ Saved draft to ${outPath}`);
  }

  console.log('\nAll draft translations completed successfully!');
}

main().catch((err) => {
  console.error('Fatal translation script error:', err);
  process.exit(1);
});
