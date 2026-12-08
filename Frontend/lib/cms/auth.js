/**
 * Server-side Session & Role-Based Authentication Utility for C-MET Admin CMS
 * Backed by data/admin-users.json for Phase 1B Demo; swaps seamlessly to JWT/DB in Phase 5.
 * @file lib/cms/auth.js
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const USERS_FILE = path.join(process.cwd(), 'data', 'admin-users.json');
const SESSIONS_FILE = path.join(process.cwd(), 'data', 'sessions.json');
const SESSION_COOKIE_NAME = 'cmet_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || 'cmet-gov-demo-session-key-change-in-prod';
}

export function hashPassword(password, salt = 'cmet-demo-salt-2026') {
  return crypto.createHash('sha256').update(`${salt}:${password}`).digest('hex');
}

export function readAdminUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) return [];
    const raw = fs.readFileSync(USERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function authenticateAdminUser(username, password) {
  if (!username || !password) return null;
  const users = readAdminUsers();
  const normalized = String(username).trim().toLowerCase();
  const user = users.find((u) => u.username.toLowerCase() === normalized && u.active !== false);
  if (!user) return null;

  const expectedHash = hashPassword(password, user.salt || 'cmet-demo-salt-2026');
  const providedBuf = Buffer.from(expectedHash, 'hex');
  const storedBuf = Buffer.from(user.passwordHash || '', 'hex');
  if (providedBuf.length !== storedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, storedBuf)) return null;

  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role, // 'admin' | 'reviewer' | 'super_admin'
    centre: user.centre,
    designation: user.designation,
  };
}

export function registerAdminUser({
  name,
  username,
  email = '',
  password,
  centre = 'Pune HQ',
  designation = 'Content Author',
}) {
  const cleanUsername = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(cleanUsername)) {
    throw new Error('Username must be 3-40 characters (letters, numbers, ., _, -).');
  }
  if (!name || String(name).trim().length < 2) {
    throw new Error('Full name is required.');
  }
  if (!password || String(password).length < 8) {
    throw new Error('Password must be at least 8 characters with upper, lower, number & symbol.');
  }
  if (
    !/[A-Z]/.test(String(password)) ||
    !/[a-z]/.test(String(password)) ||
    !/\d/.test(String(password)) ||
    !/[^A-Za-z0-9\s]/.test(String(password))
  ) {
    throw new Error('Password must include uppercase, lowercase, number, and special character.');
  }

  const users = readAdminUsers();
  if (users.some((u) => u.username.toLowerCase() === cleanUsername)) {
    throw new Error('Username already exists. Please choose another.');
  }

  const salt = crypto.randomBytes(8).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const newUserRecord = {
    id: `usr-${Date.now()}`,
    username: cleanUsername,
    name: String(name).trim().slice(0, 120),
    email: String(email || '').trim().slice(0, 120),
    role: 'admin',
    centre: String(centre || 'Pune HQ').trim().slice(0, 60),
    designation: String(designation || 'Content Author').trim().slice(0, 120),
    salt,
    passwordHash,
    active: true,
    createdAt: new Date().toISOString(),
  };

  const nextUsers = [...users, newUserRecord];
  const tmpPath = `${USERS_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextUsers, null, 2), 'utf-8');
  fs.renameSync(tmpPath, USERS_FILE);

  return {
    id: newUserRecord.id,
    username: newUserRecord.username,
    name: newUserRecord.name,
    role: newUserRecord.role,
    centre: newUserRecord.centre,
    designation: newUserRecord.designation,
  };
}

export function createSessionToken(user, options = {}) {
  const now = Date.now();
  const payload = {
    jti: options.jti || crypto.randomBytes(8).toString('hex'),
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    centre: user.centre,
    designation: user.designation,
    tracked: Boolean(options.tracked),
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function extractClientIp(req) {
  const fwd = req?.headers?.['x-forwarded-for'];
  const raw =
    (typeof fwd === 'string' ? fwd.split(',')[0].trim() : '') ||
    req?.headers?.['x-real-ip'] ||
    req?.socket?.remoteAddress ||
    req?.connection?.remoteAddress ||
    'unknown';
  return String(raw).replace(/^::ffff:/, '');
}

function readSessionsStore() {
  try {
    if (!fs.existsSync(SESSIONS_FILE)) return [];
    const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    const now = Date.now();
    return Array.isArray(parsed) ? parsed.filter((s) => s.expiresAt && s.expiresAt > now) : [];
  } catch {
    return [];
  }
}

function writeSessionsStore(sessions) {
  const tmpPath = `${SESSIONS_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(sessions, null, 2), 'utf-8');
  fs.renameSync(tmpPath, SESSIONS_FILE);
}

export function createTrackedSession(user, req) {
  const jti = crypto.randomBytes(8).toString('hex');
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const sessions = readSessionsStore();
  sessions.unshift({
    jti,
    userId: user.id,
    username: user.username,
    role: user.role,
    ip: extractClientIp(req),
    userAgent: String(req?.headers?.['user-agent'] || 'Unknown Device').slice(0, 200),
    createdAt: new Date(now).toISOString(),
    expiresAt,
  });
  writeSessionsStore(sessions);
  return createSessionToken(user, { jti, tracked: true });
}

export function listUserSessions(userId) {
  return readSessionsStore()
    .filter((s) => String(s.userId) === String(userId))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export function revokeUserSession(userId, jti) {
  if (!jti) return false;
  const sessions = readSessionsStore();
  const next = sessions.filter(
    (s) => !(String(s.userId) === String(userId) && String(s.jti) === String(jti))
  );
  if (next.length === sessions.length) return false;
  writeSessionsStore(next);
  return true;
}

export function revokeAllUserSessions(userId) {
  const sessions = readSessionsStore();
  const next = sessions.filter((s) => String(s.userId) !== String(userId));
  const removed = sessions.length - next.length;
  writeSessionsStore(next);
  return removed;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader = '') {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx > -1) {
      const key = pair.slice(0, idx).trim();
      const val = pair.slice(idx + 1).trim();
      cookies[key] = decodeURIComponent(val);
    }
  });
  return cookies;
}

export function getSessionFromRequest(req) {
  const cookies = req.cookies || parseCookies(req.headers?.cookie || '');
  const token = cookies[SESSION_COOKIE_NAME];
  const decoded = verifySessionToken(token);
  if (!decoded) return null;
  if (decoded.tracked) {
    const active = readSessionsStore().some(
      (s) => String(s.jti) === String(decoded.jti) && String(s.userId) === String(decoded.id)
    );
    if (!active) return null;
  }
  return decoded;
}

function isHttpsRequest(req) {
  const forwardedProto = String(req?.headers?.['x-forwarded-proto'] || '').toLowerCase();
  return (
    forwardedProto === 'https' ||
    Boolean(req?.socket?.encrypted) ||
    process.env.FORCE_SECURE_COOKIE === 'true'
  );
}

export function setSessionCookie(res, token, req) {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  // Only set Secure flag over HTTPS so plain HTTP LAN/IP logins (http://<IP>:3000) persist cookies
  const secure = isHttpsRequest(req) ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${secure}`
  );
}

export function clearSessionCookie(res, req) {
  const secure = isHttpsRequest(req) ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
  );
}

export function canPublish(role) {
  return role === 'reviewer' || role === 'super_admin';
}

export const ROLE_PERMISSIONS = {
  admin: {
    role: 'admin',
    label: 'Admin (Content Author)',
    allowedCollections: ['notices', 'projects', 'publications', 'products', 'downloads'],
    canCreate: true,
    canEditOwnDrafts: true,
    canEditAny: false,
    canPublish: false,
    canArchive: false,
    canSendBack: false,
    canDeleteOwnDrafts: true,
    canDeleteAny: false,
    canViewInquiries: false,
    canViewAnalytics: true,
    canManageGallery: true,
    canManageUsers: false,
    defaultWorkflowFilter: 'all',
  },
  reviewer: {
    role: 'reviewer',
    label: 'Reviewer (Editorial Approver)',
    allowedCollections: ['notices', 'projects', 'publications', 'products', 'downloads'],
    canCreate: false,
    canEditOwnDrafts: false,
    canEditAny: true,
    canPublish: true,
    canArchive: true,
    canSendBack: true,
    canDeleteOwnDrafts: false,
    canDeleteAny: false,
    canViewInquiries: true,
    canViewAnalytics: true,
    canManageGallery: true,
    canManageUsers: false,
    defaultWorkflowFilter: 'in_review',
  },
  super_admin: {
    role: 'super_admin',
    label: 'Super Admin (Full Governance)',
    allowedCollections: ['notices', 'projects', 'publications', 'products', 'downloads', 'staff', 'hero'],
    canCreate: true,
    canEditOwnDrafts: true,
    canEditAny: true,
    canPublish: true,
    canArchive: true,
    canSendBack: true,
    canDeleteOwnDrafts: true,
    canDeleteAny: true,
    canViewInquiries: true,
    canViewAnalytics: true,
    canManageGallery: true,
    canManageUsers: true,
    defaultWorkflowFilter: 'all',
  },
};

export function getRolePermissions(role) {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.admin;
}

export function listPublicAdminUsers() {
  return readAdminUsers().map((u) => ({
    id: u.id,
    username: u.username,
    name: u.name,
    email: u.email || '',
    role: u.role,
    centre: u.centre || 'Pune HQ',
    designation: u.designation || '',
    active: u.active !== false,
    createdAt: u.createdAt || null,
  }));
}

export function updateAdminUserRecord({ id, role, active }) {
  const validRoles = new Set(['admin', 'reviewer', 'super_admin']);
  const users = readAdminUsers();
  const idx = users.findIndex((u) => String(u.id) === String(id));
  if (idx === -1) {
    throw new Error('User not found.');
  }

  const next = { ...users[idx] };
  if (role !== undefined) {
    if (!validRoles.has(role)) {
      throw new Error('Invalid role specified.');
    }
    next.role = role;
  }
  if (active !== undefined) {
    next.active = Boolean(active);
  }
  next.updatedAt = new Date().toISOString();

  users[idx] = next;
  const tmpPath = `${USERS_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(users, null, 2), 'utf-8');
  fs.renameSync(tmpPath, USERS_FILE);

  return {
    id: next.id,
    username: next.username,
    name: next.name,
    email: next.email || '',
    role: next.role,
    centre: next.centre || 'Pune HQ',
    designation: next.designation || '',
    active: next.active !== false,
  };
}

export function getActiveSessionsSummary() {
  const now = Date.now();
  const activeSessions = readSessionsStore().filter(
    (s) => !s.expiresAt || new Date(s.expiresAt).getTime() > now
  );
  const uniqueUsers = new Set(activeSessions.map((s) => s.username).filter(Boolean));
  return {
    activeSessionsCount: activeSessions.length,
    uniqueLoggedInUsers: uniqueUsers.size,
    activeUsernames: Array.from(uniqueUsers),
  };
}
