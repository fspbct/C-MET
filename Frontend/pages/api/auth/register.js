/**
 * POST /api/auth/register
 * Verifies Math CAPTCHA, registers a new user with default 'admin' role, and sets a tracked session cookie.
 */
import { registerAdminUser, createTrackedSession, setSessionCookie } from '@/lib/cms/auth';
import { verifyMathCaptcha } from '@/lib/cms/captcha';
import { validateRegisterInput, sanitizeText } from '@/lib/validation';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { name, username, email, password, centre, designation, captchaToken, captchaAnswer } =
    req.body || {};

  const validation = validateRegisterInput(
    { name, username, email, password, centre, designation, captchaToken, captchaAnswer },
    { requireConfirm: false, requireCaptcha: true }
  );
  if (!validation.valid) {
    return res.status(400).json({ error: validation.message, fieldErrors: validation.errors });
  }

  const captchaCheck = verifyMathCaptcha(captchaToken, captchaAnswer);
  if (!captchaCheck.valid) {
    return res.status(400).json({ error: captchaCheck.error });
  }

  try {
    const user = registerAdminUser({
      name: sanitizeText(name, { maxLength: 120 }),
      username: sanitizeText(username, { maxLength: 40 }).toLowerCase(),
      email: sanitizeText(email, { maxLength: 120 }),
      password,
      centre: sanitizeText(centre || 'Pune HQ', { maxLength: 60 }),
      designation: sanitizeText(designation || 'Content Author', { maxLength: 120 }),
    });
    const token = createTrackedSession(user, req);
    setSessionCookie(res, token, req);
    return res.status(201).json({ user });
  } catch (err) {
    const msg = err.message || 'Registration failed.';
    const status = msg.includes('already exists') ? 409 : 400;
    return res.status(status).json({ error: msg });
  }
}
