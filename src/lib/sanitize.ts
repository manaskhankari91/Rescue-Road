/**
 * Input hygiene + safe display helpers.
 *
 * Everything the user types (problem descriptions, chat, feedback, service
 * names) passes through `sanitizeText` before it enters shared state, so no
 * markup or control characters can ever reach the UI. React already escapes
 * text nodes — this is the second layer, and it also keeps stored demo data
 * clean for a future real backend.
 */
export function sanitizeText(value: string, maxLength = 500): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, maxLength);
}

/** Numbers that reach the UI must never be NaN / Infinity / negative. */
export function safeAmount(value: unknown, fallback = 0): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.round(num));
}

export function safeMinutes(value: unknown, fallback = 0): number {
  return safeAmount(value, fallback);
}

/** Rupee formatting that never renders "₹NaN" or a blank price. */
export function formatMoney(value: unknown, fallback = 0): string {
  return `₹${safeAmount(value, fallback).toLocaleString("en-IN")}`;
}

export function formatEta(value: unknown): string {
  const minutes = safeMinutes(value, 0);
  return minutes > 0 ? `${minutes} min` : "Calculating…";
}

export function formatDistance(value: unknown): string {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return "—";
  return `${Math.round(num * 10) / 10} km`;
}

/** Reasonable Indian registration plate check (kept forgiving for the demo). */
export function isValidRegistration(value: string): boolean {
  const cleaned = value.replace(/[\s-]/g, "").toUpperCase();
  return /^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{1,4}$/.test(cleaned);
}

export function isValidPhone(value: string): boolean {
  return /^[0-9]{10}$/.test(value.replace(/[\s+()-]/g, "").replace(/^91/, ""));
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim());
}
