/**
 * C-MET Formatting and Localization Utilities
 * @file lib/utils.js
 */

/**
 * Formats an ISO date string into a localized display date
 * @param {string|Date} dateInput - ISO date string or Date object
 * @param {string} [locale='en'] - 'en' or 'hi'
 * @param {Intl.DateTimeFormatOptions} [options]
 * @returns {string}
 */
export function formatDate(dateInput, locale = 'en', options = {}) {
  if (!dateInput) return '';

  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return String(dateInput);

  const loc = locale === 'hi' ? 'hi-IN' : 'en-IN';

  const defaultOptions = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  };

  try {
    return new Intl.DateTimeFormat(loc, defaultOptions).format(date);
  } catch (err) {
    return date.toLocaleDateString(loc);
  }
}

/**
 * Formats numbers according to Indian numbering system (e.g. Lakhs, Crores)
 * Supports Devanagari numerals for Hindi locale
 * @param {number|string} numberInput
 * @param {string} [locale='en'] - 'en' or 'hi'
 * @param {boolean} [useDevanagariNumerals=false] - Whether to use Devanagari digits (१, २, ३)
 * @returns {string}
 */
export function formatNumber(numberInput, locale = 'en', useDevanagariNumerals = false) {
  const num = typeof numberInput === 'string' ? parseFloat(numberInput) : numberInput;
  if (isNaN(num)) return String(numberInput);

  let loc = 'en-IN';
  if (locale === 'hi') {
    loc = useDevanagariNumerals ? 'hi-IN-u-nu-deva' : 'hi-IN';
  }

  try {
    return new Intl.NumberFormat(loc).format(num);
  } catch (err) {
    return String(num);
  }
}

/**
 * Formats Indian Currency (INR / ₹)
 * @param {number|string} amount
 * @param {string} [locale='en']
 * @returns {string}
 */
export function formatCurrency(amount, locale = 'en') {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return String(amount);

  const loc = locale === 'hi' ? 'hi-IN' : 'en-IN';

  try {
    return new Intl.NumberFormat(loc, {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  } catch (err) {
    return `₹${num}`;
  }
}

/**
 * Truncates text cleanly at word boundary with ellipsis
 * @param {string} text
 * @param {number} maxChars
 * @returns {string}
 */
export function truncate(text, maxChars = 150) {
  if (!text || text.length <= maxChars) return text;
  const sub = text.slice(0, maxChars);
  const lastSpace = sub.lastIndexOf(' ');
  return (lastSpace > 0 ? sub.slice(0, lastSpace) : sub) + '...';
}
