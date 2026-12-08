/**
 * POST /api/auth/login
 * Verifies Math CAPTCHA and authenticates admin/reviewer/super_admin against data/admin-users.json.
 */
import { authenticateAdminUser, createTrackedSession, setSessionCookie } from '@/lib/cms/auth';
import { verifyMathCaptcha } from '@/lib/cms/captcha';
import { recordVisit } from '@/lib/cms/analytics';
import { validateLoginInput, sanitizeText } from '@/lib/validation';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  recordVisit({ kind: 'api', path: '/api/auth/login' });

  const { username, password, role, captchaToken, captchaAnswer } = req.body || {};
  const validation = validateLoginInput({ username, password, role, captchaToken, captchaAnswer });
  if (!validation.valid) {
    return res.status(400).json({ error: validation.message, fieldErrors: validation.errors });
  }

  const captchaCheck = verifyMathCaptcha(captchaToken, captchaAnswer);
  if (!captchaCheck.valid) {
    return res.status(400).json({ error: captchaCheck.error });
  }

  const cleanUsername = sanitizeText(username, { maxLength: 40 }).toLowerCase();
  const user = authenticateAdminUser(cleanUsername, password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials or inactive account.' });
  }

  if (role && user.role !== role) {
    return res.status(401).json({
      error: `Account "${user.username}" is not authorized for the selected role tab.`,
    });
  }

  const token = createTrackedSession(user, req);
  setSessionCookie(res, token, req);

  return res.status(200).json({ user });
}
