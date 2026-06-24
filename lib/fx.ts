import fxData from "@/data/fx.json";
import { findAtOrBefore } from "./lookup";

type RatePoint = { date: string; rate: number };
const SERIES = (fxData as { USD_EUR: RatePoint[] }).USD_EUR;

// Nombre d'EUR pour 1 USD à la date donnée (dernier taux ouvré BCE connu <= date).
// Source en prod : taux de référence quotidiens de la BCE (via Frankfurter).
export function eurPerUsdAt(isoDate: string): number {
  const hit = findAtOrBefore(SERIES, isoDate) ?? SERIES[0];
  return hit.rate;
}
