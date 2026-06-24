import type {
  SimulationParams,
  Transaction,
  TimeSeriesPoint,
  SimulationResult,
} from "./types";
import { generateContributionDates } from "./periods";
import { getPriceAt } from "./prices";

// 1. Transactions. One-shot = 1 achat ; DCA = 1 achat par période. Logique unifiée :
//    les deux modes ne diffèrent que par la liste de dates.
export function buildTransactions(params: SimulationParams): Transaction[] {
  const { asset, amount, mode, frequency, startDate, endDate, currency } = params;
  const dates =
    mode === "oneshot"
      ? [startDate]
      : generateContributionDates(startDate, endDate, frequency);

  const txs: Transaction[] = [];
  for (const date of dates) {
    const price = getPriceAt(asset, date, currency);
    if (price === null || price <= 0) continue; // hors plage de données : versement ignoré
    txs.push({ date, invested: amount, units: amount / price, price });
  }
  return txs;
}

// 2. Série temporelle. À chaque date d'échantillon : cumul investi vs valeur du portefeuille.
export function buildTimeSeries(
  txs: Transaction[],
  params: SimulationParams,
): TimeSeriesPoint[] {
  if (txs.length === 0) return [];
  const sampleDates = sampleBetween(txs[0].date, params.endDate, 180);

  const points: TimeSeriesPoint[] = [];
  for (const date of sampleDates) {
    let units = 0;
    let invested = 0;
    for (const tx of txs) {
      if (tx.date > date) break; // txs triées par date croissante
      units += tx.units;
      invested += tx.invested;
    }
    const price = getPriceAt(params.asset, date, params.currency);
    if (price === null) continue;
    const value = units * price;
    points.push({ date, invested, value, units, price, gain: value - invested });
  }
  return points;
}

// 3. Synthèse chiffrée à partir de la série.
export function summarize(series: TimeSeriesPoint[]) {
  const last = series[series.length - 1];
  const totalInvested = last?.invested ?? 0;
  const finalValue = last?.value ?? 0;
  const gainAbs = finalValue - totalInvested;
  const gainPct = totalInvested > 0 ? (gainAbs / totalInvested) * 100 : 0;
  return { totalInvested, finalValue, gainAbs, gainPct };
}

// 4. Orchestrateur public.
export function runSimulation(params: SimulationParams): SimulationResult {
  const txs = buildTransactions(params);
  const series = buildTimeSeries(txs, params);
  const { totalInvested, finalValue, gainAbs, gainPct } = summarize(series);
  const finalUnits = txs.reduce((sum, t) => sum + t.units, 0);

  return {
    totalInvested,
    finalValue,
    finalUnits,
    gainAbs,
    gainPct,
    series,
    transactions: txs,
    currency: params.currency,
    asset: params.asset,
  };
}

// Échantillonne des dates entre start et end avec un plafond de points, pour garder
// le graphe lisible et léger même sur un DCA quotidien de plusieurs années.
function sampleBetween(start: string, end: string, maxPoints: number): string[] {
  const startMs = Date.parse(start + "T00:00:00Z");
  const endMs = Date.parse(end + "T00:00:00Z");
  if (endMs <= startMs) return [start];

  const totalDays = Math.round((endMs - startMs) / 86_400_000);
  const step = Math.max(1, Math.ceil(totalDays / maxPoints));

  const out: string[] = [];
  for (let d = 0; d <= totalDays; d += step) {
    out.push(new Date(startMs + d * 86_400_000).toISOString().slice(0, 10));
  }
  const lastIso = new Date(endMs).toISOString().slice(0, 10);
  if (out[out.length - 1] !== lastIso) out.push(lastIso);
  return out;
}
