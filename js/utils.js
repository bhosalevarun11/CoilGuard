/**
 * Utility functions for HTML sanitization, input validation, and formatting.
 * Enforces OWASP A05:2025 (Injection) and A08:2025 (Integrity) standards.
 */

/**
 * Escape HTML special characters to prevent Cross-Site Scripting (XSS).
 * @param {any} str
 * @returns {string}
 */
export function escapeHTML(str) {
  if (str === null || str === undefined) return "";
  const s = String(str);
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Validate booking reference code format (e.g. CG-4K9X2P).
 * @param {string} ref
 * @returns {boolean}
 */
export function isValidRef(ref) {
  if (!ref || typeof ref !== "string") return false;
  return /^CG-[A-Z0-9]{6}$/i.test(ref.trim());
}

/**
 * Validate phone number format (basic international/national standard).
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  if (!phone || typeof phone !== "string") return false;
  return /^[0-9+\-\s()]{8,20}$/.test(phone.trim());
}

/**
 * Truncate input string to a maximum allowed length.
 * @param {string} str
 * @param {number} maxLen
 * @returns {string}
 */
export function sanitizeLength(str, maxLen = 250) {
  if (!str || typeof str !== "string") return "";
  return str.trim().slice(0, maxLen);
}
