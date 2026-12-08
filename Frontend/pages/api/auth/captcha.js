/**
 * GET /api/auth/captcha
 * Generates a fresh math CAPTCHA challenge JSON payload ({ captchaToken, question, expiresInSeconds }).
 */
import { createMathCaptchaChallenge } from '@/lib/cms/captcha';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const challenge = createMathCaptchaChallenge();
  return res.status(200).json(challenge);
}
