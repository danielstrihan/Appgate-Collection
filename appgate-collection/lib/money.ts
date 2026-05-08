/**
 * Money formatting helpers for multi-currency display.
 * USD totals are stored on every invoice for aggregation;
 * local-currency amounts are shown alongside on detail views.
 */

export type Currency = 'USD' | 'GBP' | 'JPY' | 'BRL' | 'COP' | 'SEK';

// Currencies we format with 0 decimal places (whole-unit currencies)
const ZERO_DECIMAL: Currency[] = ['JPY', 'COP'];

const LOCALE: Record<Currency, string> = {
  USD: 'en-US',
  GBP: 'en-GB',
  JPY: 'ja-JP',
  BRL: 'pt-BR',
  COP: 'es-CO',
  SEK: 'sv-SE',
};

/** Format a money value with the proper symbol, locale, and decimals. */
export function formatMoney(amount: number | null | undefined, currency: Currency = 'USD'): string {
  if (amount == null) return '—';
  const decimals = ZERO_DECIMAL.includes(currency) ? 0 : 2;
  return new Intl.NumberFormat(LOCALE[currency], {
    style: 'currency',
    currency,
    currencyDisplay: currency === 'USD' ? 'symbol' : 'code',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

/** Compact USD-only formatter (used for aggregate totals). */
export function formatUsd(amount: number | null | undefined): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Returns true if the currency is anything other than USD. */
export function isForeign(currency?: string | null): boolean {
  return !!currency && currency !== 'USD';
}
