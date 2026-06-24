import type { Currency } from "./types";

const LOCALE = "fr-FR";

export function formatCurrency(value: number, currency: Currency): string {
  // Au-delà de 1000, on masque les centimes. On fixe min ET max ensemble : sinon
  // Intl conserve un minimum de 2 décimales pour les devises et lève un RangeError.
  const digits = Math.abs(value) >= 1000 ? 0 : 2;
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatSignedCurrency(value: number, currency: Currency): string {
  const sign = value > 0 ? "+\u00a0" : value < 0 ? "\u2212\u00a0" : "";
  return sign + formatCurrency(Math.abs(value), currency);
}

export function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return (
    sign +
    new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 }).format(value) +
    "\u00a0%"
  );
}

export function formatUnits(value: number): string {
  return new Intl.NumberFormat(LOCALE, {
    maximumFractionDigits: value < 1 ? 6 : 4,
  }).format(value);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso + "T00:00:00Z"));
}
