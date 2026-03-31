/**
 * Common helper utilities
 */

/**
 * Generate URL-safe slug from a string
 */
const slugify = (text, suffix = '') => {
  const base = text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return suffix ? `${base}-${suffix}` : base;
};

/**
 * Generate a unique order number
 */
const generateOrderNumber = () => {
  const year = new Date().getFullYear();
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substr(2, 4).toUpperCase();
  return `ORD-${year}-${ts}${rand}`;
};

/**
 * Safe JSON parse — returns null on failure
 */
const safeJSON = (str) => {
  try { return JSON.parse(str); } catch { return null; }
};

/**
 * Paginate helper — returns offset and metadata
 */
const paginate = (page = 1, limit = 20, total = 0) => {
  const p = Math.max(1, parseInt(page));
  const l = Math.min(100, Math.max(1, parseInt(limit)));
  return {
    page: p,
    limit: l,
    offset: (p - 1) * l,
    pages: Math.ceil(total / l),
    total,
  };
};

/**
 * Format phone number to Safaricom format (254xxxxxxxxx)
 */
const formatMpesaPhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('254')) return cleaned;
  if (cleaned.startsWith('0')) return '254' + cleaned.slice(1);
  if (cleaned.startsWith('7') || cleaned.startsWith('1')) return '254' + cleaned;
  return cleaned;
};

/**
 * Currency format (KES)
 */
const formatKES = (amount) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', minimumFractionDigits: 0 }).format(amount || 0);

/**
 * Pick only allowed keys from an object
 */
const pick = (obj, keys) =>
  Object.fromEntries(keys.filter(k => k in obj).map(k => [k, obj[k]]));

/**
 * Omit keys from an object
 */
const omit = (obj, keys) =>
  Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));

module.exports = { slugify, generateOrderNumber, safeJSON, paginate, formatMpesaPhone, formatKES, pick, omit };
