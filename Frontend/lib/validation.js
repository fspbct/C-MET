/**
 * Shared Input Validation & Security Sanitization Helpers
 * Used across both client forms (React) and Next.js API routes.
 * @file lib/validation.js
 */

const DANGEROUS_MARKUP_RE =
  /<\s*\/?\s*(script|iframe|object|embed|svg|style)\b|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|\bon[a-z]+\s*=|\0/i;

const CONTROL_CHARS_SINGLELINE_RE = /[\u0000-\u001F\u007F]/g;
const CONTROL_CHARS_MULTILINE_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function hasUnsafeMarkup(value) {
  if (value === null || value === undefined) return false;
  return DANGEROUS_MARKUP_RE.test(String(value));
}

export function sanitizeText(value, { maxLength = 500, multiline = false } = {}) {
  if (value === null || value === undefined) return '';
  const stripped = String(value).replace(
    multiline ? CONTROL_CHARS_MULTILINE_RE : CONTROL_CHARS_SINGLELINE_RE,
    ' '
  );
  return stripped.trim().slice(0, maxLength);
}

export function isValidEmail(email) {
  const clean = String(email || '').trim();
  if (!clean || clean.length > 120) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

export function isValidPhone(phone) {
  const clean = String(phone || '').trim();
  if (!clean) return true;
  if (!/^[+\d\s().-]{7,20}$/.test(clean)) return false;
  const digits = clean.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidUsername(username) {
  const clean = String(username || '').trim().toLowerCase();
  return /^[a-z0-9._-]{3,40}$/.test(clean);
}

export function isValidIsoDate(value) {
  const clean = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return false;
  const [y, m, d] = clean.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    Number.isFinite(dt.getTime()) &&
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isSafeAttachmentUrl(url) {
  const clean = String(url || '').trim();
  if (!clean || hasUnsafeMarkup(clean)) return false;
  if (clean.includes('..')) return false;
  if (clean.startsWith('/uploads/') || clean.startsWith('/')) {
    return !clean.startsWith('//');
  }
  try {
    const parsed = new URL(clean);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validatePasswordStrength(password, { requireComplex = true } = {}) {
  const pwd = String(password || '');
  if (!pwd) return 'Password is required.';
  if (/[\u0000-\u001F\u007F]/.test(pwd)) {
    return 'Password contains invalid control characters.';
  }
  if (pwd.length > 100) {
    return 'Password cannot exceed 100 characters.';
  }
  if (!requireComplex) {
    return pwd.length >= 6 ? '' : 'Password must be at least 6 characters.';
  }
  if (pwd.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(pwd)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[a-z]/.test(pwd)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/\d/.test(pwd)) {
    return 'Password must include at least one number.';
  }
  if (!/[^A-Za-z0-9\s]/.test(pwd)) {
    return 'Password must include at least one special character (e.g., @, #, $, !).';
  }
  return '';
}

export function validateLoginInput({ username, password, role, captchaToken, captchaAnswer }) {
  const errors = {};
  const cleanUser = sanitizeText(username, { maxLength: 60 }).toLowerCase();

  if (!cleanUser) {
    errors.username = 'Username is required.';
  } else if (hasUnsafeMarkup(cleanUser) || !isValidUsername(cleanUser)) {
    errors.username = 'Username must be 3-40 valid characters (letters, numbers, ., _, -).';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else {
    const pwdErr = validatePasswordStrength(password, { requireComplex: false });
    if (pwdErr) errors.password = pwdErr;
  }

  if (role && !['admin', 'reviewer', 'super_admin'].includes(role)) {
    errors.role = 'Invalid role selected.';
  }

  const ansStr = String(captchaAnswer ?? '').trim();
  if (!captchaToken || !ansStr || !/^-?\d+$/.test(ansStr)) {
    errors.captcha = 'Please solve the math CAPTCHA with a valid whole number.';
  }

  const firstMsg = Object.values(errors)[0] || '';
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstMsg,
  };
}

export function validateRegisterInput(
  { name, username, email = '', password, confirmPassword, centre, designation = '', captchaToken, captchaAnswer },
  { requireConfirm = true, requireCaptcha = true } = {}
) {
  const errors = {};
  const cleanName = sanitizeText(name, { maxLength: 120 });
  const cleanUser = sanitizeText(username, { maxLength: 60 }).toLowerCase();
  const cleanEmail = sanitizeText(email, { maxLength: 120 });
  const cleanDesig = sanitizeText(designation, { maxLength: 120 });

  if (!cleanName || cleanName.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  } else if (hasUnsafeMarkup(cleanName) || !/^[a-zA-Z0-9 .,'()-]{2,120}$/.test(cleanName)) {
    errors.name = 'Full name contains unsupported or unsafe characters.';
  }

  if (!cleanUser || !isValidUsername(cleanUser)) {
    errors.username = 'Username must be 3-40 lowercase characters (letters, numbers, ., _, -).';
  }

  if (cleanEmail && (!isValidEmail(cleanEmail) || hasUnsafeMarkup(cleanEmail))) {
    errors.email = 'Please enter a valid official email address.';
  }

  if (cleanDesig && (hasUnsafeMarkup(cleanDesig) || cleanDesig.length > 120)) {
    errors.designation = 'Designation contains invalid or unsafe text.';
  }

  if (centre && hasUnsafeMarkup(centre)) {
    errors.centre = 'Invalid centre selection.';
  }

  const pwdErr = validatePasswordStrength(password, { requireComplex: true });
  if (pwdErr) {
    errors.password = pwdErr;
  }

  if (requireConfirm && password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (requireCaptcha) {
    const ansStr = String(captchaAnswer ?? '').trim();
    if (!captchaToken || !ansStr || !/^-?\d+$/.test(ansStr)) {
      errors.captcha = 'Please solve the math CAPTCHA with a valid whole number.';
    }
  }

  const firstMsg = Object.values(errors)[0] || '';
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstMsg,
  };
}

export function validateContactInput({
  name,
  email,
  phone = '',
  organisation = '',
  centre = '',
  subject,
  message,
  honeypot = '',
}) {
  const errors = {};
  if (honeypot) {
    errors.honeypot = 'Invalid submission.';
  }

  const cleanName = sanitizeText(name, { maxLength: 120 });
  const cleanEmail = sanitizeText(email, { maxLength: 120 });
  const cleanPhone = sanitizeText(phone, { maxLength: 30 });
  const cleanOrg = sanitizeText(organisation, { maxLength: 160 });
  const cleanSubject = sanitizeText(subject, { maxLength: 200 });
  const cleanMsg = sanitizeText(message, { maxLength: 2000, multiline: true });

  if (!cleanName || cleanName.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  } else if (hasUnsafeMarkup(cleanName)) {
    errors.name = 'Full name contains unsafe markup.';
  }

  if (!isValidEmail(cleanEmail) || hasUnsafeMarkup(cleanEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (cleanPhone && !isValidPhone(cleanPhone)) {
    errors.phone = 'Phone number must be 7-15 digits (optional +, -, spaces).';
  }

  if (cleanOrg && hasUnsafeMarkup(cleanOrg)) {
    errors.organisation = 'Organisation field contains unsafe markup.';
  }

  if (centre && hasUnsafeMarkup(centre)) {
    errors.centre = 'Invalid centre selection.';
  }

  if (!cleanSubject || cleanSubject.length < 3) {
    errors.subject = 'Subject must be at least 3 characters.';
  } else if (hasUnsafeMarkup(cleanSubject)) {
    errors.subject = 'Subject contains unsafe markup.';
  }

  if (!cleanMsg || cleanMsg.length < 10) {
    errors.message = 'Message must be at least 10 characters long.';
  } else if (hasUnsafeMarkup(cleanMsg)) {
    errors.message = 'Message contains disallowed HTML or script markup.';
  }

  const firstMsg = Object.values(errors)[0] || '';
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstMsg,
  };
}

export function validateCmsRecordInput(collection, body = {}, { isPatch = false } = {}) {
  const errors = {};
  const rawTitleEn = typeof body.title === 'object' ? body.title?.en : body.title || body.name || '';
  const rawTitleHi = typeof body.title === 'object' ? body.title?.hi : body.titleHi || '';
  const rawSummaryEn = typeof body.summary === 'object' ? body.summary?.en : body.summary || '';
  const rawSummaryHi = typeof body.summary === 'object' ? body.summary?.hi : body.summaryHi || '';

  if (!isPatch || body.title !== undefined || body.name !== undefined) {
    const cleanTitleEn = sanitizeText(rawTitleEn, { maxLength: 300 });
    if (!cleanTitleEn || cleanTitleEn.length < 3) {
      errors.titleEn = 'English Title is required (minimum 3 characters).';
    } else if (hasUnsafeMarkup(rawTitleEn)) {
      errors.titleEn = 'English Title contains disallowed HTML or script content.';
    }
    if (rawTitleHi && (String(rawTitleHi).length > 400 || hasUnsafeMarkup(rawTitleHi))) {
      errors.titleHi = 'Hindi Title exceeds 400 characters or contains unsafe markup.';
    }
  }

  if (rawSummaryEn && (String(rawSummaryEn).length > 4000 || hasUnsafeMarkup(rawSummaryEn))) {
    errors.summaryEn = 'English Summary contains unsafe markup or exceeds 4000 characters.';
  }
  if (rawSummaryHi && (String(rawSummaryHi).length > 4000 || hasUnsafeMarkup(rawSummaryHi))) {
    errors.summaryHi = 'Hindi Summary contains unsafe markup or exceeds 4000 characters.';
  }

  const refNo = body.refNo !== undefined ? String(body.refNo).trim() : '';
  if (refNo) {
    if (refNo.length > 120 || hasUnsafeMarkup(refNo) || !/^[a-zA-Z0-9./_\-\s()]+$/.test(refNo)) {
      errors.refNo = 'Reference No. may only include letters, numbers, spaces, and / . - _ ( ).';
    }
  }

  const pubDate = body.publishedOn ? String(body.publishedOn).trim() : '';
  const closeDate = body.closingOn ? String(body.closingOn).trim() : '';
  if (pubDate && !isValidIsoDate(pubDate)) {
    errors.publishedOn = 'Publish Date must be a valid YYYY-MM-DD calendar date.';
  }
  if (closeDate && !isValidIsoDate(closeDate)) {
    errors.closingOn = 'Closing / Last Date must be a valid YYYY-MM-DD calendar date.';
  }
  if (pubDate && closeDate && isValidIsoDate(pubDate) && isValidIsoDate(closeDate) && closeDate < pubDate) {
    errors.closingOn = 'Closing / Last Date cannot be earlier than Publish Date.';
  }

  if (collection === 'publications' && body.year !== undefined && body.year !== '') {
    const yr = Number(body.year);
    const maxYear = new Date().getFullYear() + 2;
    if (!Number.isInteger(yr) || yr < 1985 || yr > maxYear) {
      errors.year = `Year must be an integer between 1985 and ${maxYear}.`;
    }
  }

  ['authors', 'pi', 'journalOrAgency', 'sponsor', 'reviewNote', 'category', 'trl'].forEach((field) => {
    const val = body[field];
    if (val && (String(val).length > 500 || hasUnsafeMarkup(val))) {
      errors[field] = `${field} exceeds 500 characters or contains disallowed markup.`;
    }
  });

  if (body.workflowStatus && !['draft', 'in_review', 'published', 'archived'].includes(body.workflowStatus)) {
    errors.workflowStatus = 'Invalid workflow status.';
  }

  if (body.files !== undefined) {
    if (!Array.isArray(body.files) || body.files.length > 20) {
      errors.files = 'Attachments list must contain at most 20 files.';
    } else {
      const badFile = body.files.find(
        (f) => !f || !f.url || !isSafeAttachmentUrl(f.url) || hasUnsafeMarkup(f.name || '')
      );
      if (badFile) {
        errors.files = 'One or more attached file URLs or names failed security validation.';
      }
    }
  }

  const firstMsg = Object.values(errors)[0] || '';
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstMsg,
  };
}

export function isSafeImageUrl(url) {
  if (!isSafeAttachmentUrl(url)) return false;
  const cleanPath = String(url).split('?')[0].toLowerCase();
  return (
    cleanPath.endsWith('.jpg') ||
    cleanPath.endsWith('.jpeg') ||
    cleanPath.endsWith('.png') ||
    cleanPath.endsWith('.webp')
  );
}

export function validateGalleryPhotoInput(body = {}, { isPatch = false } = {}) {
  const errors = {};
  const rawTitleEn = typeof body.title === 'object' ? body.title?.en : body.title || body.titleEn || '';
  const rawTitleHi = typeof body.title === 'object' ? body.title?.hi : body.titleHi || '';
  const rawCaptionEn =
    typeof body.caption === 'object' ? body.caption?.en : body.caption || body.captionEn || '';
  const rawCaptionHi = typeof body.caption === 'object' ? body.caption?.hi : body.captionHi || '';

  if (!isPatch || body.title !== undefined || body.titleEn !== undefined) {
    const cleanTitle = sanitizeText(rawTitleEn, { maxLength: 200 });
    if (!cleanTitle || cleanTitle.length < 3) {
      errors.titleEn = 'Photo title is required (minimum 3 characters).';
    } else if (hasUnsafeMarkup(rawTitleEn)) {
      errors.titleEn = 'Photo title contains unsafe HTML or script content.';
    }
    if (rawTitleHi && (String(rawTitleHi).length > 260 || hasUnsafeMarkup(rawTitleHi))) {
      errors.titleHi = 'Hindi title exceeds 260 characters or contains unsafe markup.';
    }
  }

  if (rawCaptionEn && (String(rawCaptionEn).length > 1000 || hasUnsafeMarkup(rawCaptionEn))) {
    errors.captionEn = 'Caption exceeds 1000 characters or contains unsafe markup.';
  }
  if (rawCaptionHi && (String(rawCaptionHi).length > 1000 || hasUnsafeMarkup(rawCaptionHi))) {
    errors.captionHi = 'Hindi caption exceeds 1000 characters or contains unsafe markup.';
  }

  if (!isPatch || body.event !== undefined) {
    const cleanEvent = sanitizeText(body.event || '', { maxLength: 150 });
    if (!cleanEvent || cleanEvent.length < 2) {
      errors.event = 'Event / occasion name is required (minimum 2 characters).';
    } else if (hasUnsafeMarkup(body.event)) {
      errors.event = 'Event name contains unsafe markup.';
    }
  }

  if (!isPatch || body.eventDate !== undefined) {
    const dt = String(body.eventDate || '').trim();
    if (!dt || !isValidIsoDate(dt)) {
      errors.eventDate = 'Valid Event Date (YYYY-MM-DD) is required.';
    }
  }

  if (!isPatch || body.centre !== undefined) {
    const centre = sanitizeText(body.centre || '', { maxLength: 60 });
    if (!centre || hasUnsafeMarkup(centre)) {
      errors.centre = 'Please select a valid C-MET Centre.';
    }
  }

  if (body.visibility !== undefined && !['public', 'private'].includes(body.visibility)) {
    errors.visibility = 'Visibility must be either public or private.';
  }

  if (!isPatch || body.imageUrl !== undefined) {
    const imgUrl = String(body.imageUrl || '').trim();
    if (!imgUrl) {
      errors.imageUrl = 'Please upload a JPG, PNG, or WEBP photo.';
    } else if (!isSafeImageUrl(imgUrl)) {
      errors.imageUrl = 'Photo URL must be a valid JPG, JPEG, PNG, or WEBP image.';
    }
  }

  const firstMsg = Object.values(errors)[0] || '';
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstMsg,
  };
}
