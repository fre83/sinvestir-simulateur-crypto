import type { Frequency } from "./types";

// Arithmétique de dates en UTC pour éviter tout décalage de fuseau.

function addDaysUTC(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function addMonthsUTC(iso: string, months: number): string {
  const d = new Date(iso + "T00:00:00Z");
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  // Clamp au dernier jour du mois cible (ex. 31 janv. + 1 mois -> 28/29 févr.).
  const lastDay = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d.toISOString().slice(0, 10);
}

const STEP: Record<Frequency, (iso: string) => string> = {
  daily: (iso) => addDaysUTC(iso, 1),
  weekly: (iso) => addDaysUTC(iso, 7),
  monthly: (iso) => addMonthsUTC(iso, 1),
};

// Dates de versement du DCA, de start (inclus) jusqu'à end (inclus), au pas choisi.
export function generateContributionDates(
  start: string,
  end: string,
  freq: Frequency,
): string[] {
  const out: string[] = [];
  let cur = start;
  let guard = 0;
  while (cur <= end && guard++ < 100_000) {
    out.push(cur);
    cur = STEP[freq](cur);
  }
  return out;
}
