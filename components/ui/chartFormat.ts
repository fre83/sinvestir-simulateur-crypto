import type { Currency } from "@/lib/types";

// Format compact pour les axes (ex. 90 k €, -10 k €).
export function compactCurrency(value: number, currency: Currency): string {
  const s = new Intl.NumberFormat("fr-FR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
  return currency === "EUR" ? `${s} €` : `$${s}`;
}
