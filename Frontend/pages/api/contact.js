/**
 * POST /api/contact
 * Stores Citizen / Industry inquiry submissions in data/inquiries.json and returns a ticket reference.
 * @file pages/api/contact.js
 */

import fs from 'fs';
import path from 'path';
import { recordVisit } from '@/lib/cms/analytics';
import { validateContactInput, sanitizeText } from '@/lib/validation';

const INQUIRIES_FILE = path.join(process.cwd(), 'data', 'inquiries.json');

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  recordVisit({ kind: 'api', path: '/api/contact' });

  const { name, email, phone, organisation, centre, subject, message, honeypot } = req.body || {};

  // Simple bot honeypot check
  if (honeypot) {
    return res.status(400).json({ error: 'Invalid submission.' });
  }

  const validation = validateContactInput({
    name,
    email,
    phone,
    organisation,
    centre,
    subject,
    message,
    honeypot,
  });
  if (!validation.valid) {
    return res.status(400).json({ error: validation.message, fieldErrors: validation.errors });
  }

  const ticketId = `CMET-INQ-${Date.now().toString().slice(-6)}`;
  const entry = {
    ticketId,
    name: sanitizeText(name, { maxLength: 120 }),
    email: sanitizeText(email, { maxLength: 120 }),
    phone: sanitizeText(phone || '', { maxLength: 30 }),
    organisation: sanitizeText(organisation || '', { maxLength: 160 }),
    centre: sanitizeText(centre || 'Pune HQ', { maxLength: 60 }),
    subject: sanitizeText(subject, { maxLength: 200 }),
    message: sanitizeText(message, { maxLength: 2000, multiline: true }),
    submittedAt: new Date().toISOString(),
    status: 'received',
  };

  try {
    let current = [];
    if (fs.existsSync(INQUIRIES_FILE)) {
      current = JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf-8'));
      if (!Array.isArray(current)) current = [];
    }
    current.unshift(entry);
    fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(current, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist contact inquiry:', err.message);
  }

  return res.status(201).json({
    ok: true,
    ticketId,
    message: 'Your inquiry has been registered successfully.',
  });
}
