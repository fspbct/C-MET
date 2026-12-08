import fs from 'fs';
import path from 'path';
import { chunkText, selectBestVoice } from '@/components/ai/ReadAloudButton';

describe('Plan 3D: Speech & Voice Unit Tests', () => {
  describe('Text Chunking Engine (chunkText)', () => {
    test('chunks text cleanly on English and Hindi sentence boundaries', () => {
      const enText =
        'Centre for Materials for Electronics Technology is a premier institute. It has laboratories at Pune, Hyderabad, and Thrissur. Each laboratory has specialized infrastructure.';
      const chunks = chunkText(enText, 90);

      expect(chunks.length).toBeGreaterThan(1);
      chunks.forEach((chunk) => {
        expect(chunk.length).toBeLessThanOrEqual(95);
      });
      expect(chunks[0]).toContain('Centre for Materials');
    });

    test('handles Hindi Devanagari Danda (।) sentence delimiters', () => {
      const hiText =
        'सी-मेट का मुख्यालय पुणे में स्थित है। हैदराबाद में ई-अपशिष्ट प्रबंधन केंद्र है। त्रिशूर में माइक्रोवेव सबस्ट्रेट्स की सुविधा है।';
      const chunks = chunkText(hiText, 60);

      expect(chunks.length).toBeGreaterThan(1);
      expect(chunks[0]).toContain('मुख्यालय');
    });

    test('returns empty array on empty or whitespace string', () => {
      expect(chunkText('')).toEqual([]);
      expect(chunkText('   ')).toEqual([]);
    });
  });

  describe('Voice Selection Logic (selectBestVoice)', () => {
    const mockVoices = [
      { name: 'Google US English', lang: 'en-US' },
      { name: 'Google India English', lang: 'en-IN' },
      { name: 'Google हिन्दी', lang: 'hi-IN' },
      { name: 'Microsoft Swara', lang: 'hi_IN' },
    ];

    test('selects hi-IN voice when locale is Hindi', () => {
      const best = selectBestVoice(mockVoices, 'hi');
      expect(best).toBeDefined();
      expect(best.lang).toMatch(/hi/);
    });

    test('selects en-IN voice when locale is English', () => {
      const best = selectBestVoice(mockVoices, 'en');
      expect(best).toBeDefined();
      expect(best.lang).toBe('en-IN');
    });

    test('falls back gracefully to first voice if target language voice is missing', () => {
      const enOnlyVoices = [{ name: 'Default English', lang: 'en-US' }];
      const best = selectBestVoice(enOnlyVoices, 'hi');
      expect(best).toBeDefined();
      expect(best.name).toBe('Default English');
    });

    test('returns null when voice list is empty', () => {
      expect(selectBestVoice([], 'en')).toBeNull();
      expect(selectBestVoice(null, 'en')).toBeNull();
    });
  });

  describe('Documentation Verification', () => {
    test('docs/ai-demo-notes.md exists and documents browser voice availability matrix', () => {
      const docPath = path.join(process.cwd(), 'docs', 'ai-demo-notes.md');
      expect(fs.existsSync(docPath)).toBe(true);

      const content = fs.readFileSync(docPath, 'utf-8');
      expect(content).toContain('Browser & OS Voice Compatibility Matrix');
      expect(content).toContain('hi-IN');
      expect(content).toContain('en-IN');
      expect(content).toContain('SpeechRecognition');
      expect(content).toContain('speechSynthesis');
      expect(content).toContain('Bhashini');
    });
  });
});
