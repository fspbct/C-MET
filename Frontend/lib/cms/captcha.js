/**
 * Server-Side Math CAPTCHA Challenge & Verification (Stateless HMAC + Anti-Replay)
 * Protects Login and Registration routes from automated bot submissions.
 * @file lib/cms/captcha.js
 */

import crypto from 'crypto';

const CAPTCHA_TTL_MS = 5 * 60 * 1000; // 5 minutes
const usedChallengeIds = new Map(); // id -> exp timestamp

function getCaptchaSecret() {
  return process.env.ADMIN_SESSION_SECRET || 'cmet-gov-demo-session-key-change-in-prod';
}

function pruneExpiredChallenges() {
  const now = Date.now();
  for (const [id, exp] of usedChallengeIds.entries()) {
    if (exp <= now) {
      usedChallengeIds.delete(id);
    }
  }
}

export function createMathCaptchaChallenge() {
  const opIndex = crypto.randomInt(0, 3); // 0: +, 1: -, 2: ×
  let a;
  let b;
  let symbol;
  let answer;

  if (opIndex === 0) {
    a = crypto.randomInt(4, 25);
    b = crypto.randomInt(2, 19);
    symbol = '+';
    answer = a + b;
  } else if (opIndex === 1) {
    b = crypto.randomInt(2, 15);
    a = b + crypto.randomInt(2, 18);
    symbol = '-';
    answer = a - b;
  } else {
    a = crypto.randomInt(2, 10);
    b = crypto.randomInt(2, 10);
    symbol = '×';
    answer = a * b;
  }

  const id = crypto.randomBytes(8).toString('hex');
  const exp = Date.now() + CAPTCHA_TTL_MS;
  const payload = { id, answer, exp };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getCaptchaSecret()).update(encoded).digest('base64url');

  return {
    captchaToken: `${encoded}.${sig}`,
    question: `${a} ${symbol} ${b} = ?`,
    expiresInSeconds: Math.floor(CAPTCHA_TTL_MS / 1000),
  };
}

export function verifyMathCaptcha(captchaToken, userAnswer) {
  if (!captchaToken || typeof captchaToken !== 'string') {
    return { valid: false, error: 'CAPTCHA challenge token is missing.' };
  }
  if (userAnswer === undefined || userAnswer === null || String(userAnswer).trim() === '') {
    return { valid: false, error: 'Please solve the CAPTCHA math question.' };
  }

  const parts = captchaToken.split('.');
  if (parts.length !== 2) {
    return { valid: false, error: 'Invalid CAPTCHA token.' };
  }

  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getCaptchaSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, error: 'Invalid CAPTCHA signature.' };
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
  } catch {
    return { valid: false, error: 'Malformed CAPTCHA payload.' };
  }

  if (!payload.exp || Date.now() > payload.exp) {
    return { valid: false, error: 'CAPTCHA expired. Please refresh and try again.' };
  }

  pruneExpiredChallenges();
  if (usedChallengeIds.has(payload.id)) {
    return { valid: false, error: 'CAPTCHA already used. Please solve a new challenge.' };
  }

  const numericAnswer = Number(String(userAnswer).trim());
  if (!Number.isInteger(numericAnswer) || numericAnswer !== payload.answer) {
    return { valid: false, error: 'Incorrect CAPTCHA answer. Please try again.' };
  }

  usedChallengeIds.set(payload.id, payload.exp);
  return { valid: true };
}
