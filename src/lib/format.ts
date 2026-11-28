/**
 * Utility functions for deterministic, hydration-safe formatting in Next.js SSR.
 * Guarantees that server-rendered text matches client-rendered text exactly
 * across all client locales, timezones, and browser environments.
 */

const enUsNumberFormatter = new Intl.NumberFormat('en-US');

/**
 * Formats a number with comma separators deterministically using en-US locale.
 * Prevents hydration mismatches caused by browser/server locale differences
 * (e.g., bn-BD, en-BD, or en-IN numbering systems vs server en-US).
 */
export function formatNumber(num?: number | null): string {
  if (num === undefined || num === null || isNaN(num)) return '0';
  return enUsNumberFormatter.format(num);
}

/**
 * Formats ISO date string to YYYY-MM-DD deterministically without timezone shifts.
 */
export function formatIsoDate(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(0, 10);
}

/**
 * Formats ISO timestamp string to HH:MM deterministically without timezone shifts.
 */
export function formatIsoTime(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(11, 16);
}
