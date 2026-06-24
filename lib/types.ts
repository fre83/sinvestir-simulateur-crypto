// Types partagés entre données, calcul et UI. Aucune logique ici : juste le contrat.

export type Mode = "oneshot" | "dca";
export type Frequency = "daily" | "weekly" | "monthly";
export type AssetId = "BTC" | "ETH" | "SOL" | "BNB" | "XRP";
export type Currency = "EUR" | "USD";

export interface SimulationParams {
  asset: AssetId;
  /** One-shot : montant total. DCA : montant par versement. */
  amount: number;
  mode: Mode;
  /** Pas des versements (ignoré en one-shot). */
  frequency: Frequency;
  /** Date ISO yyyy-mm-dd. */
  startDate: string;
  endDate: string;
  currency: Currency;
}

export interface Transaction {
  date: string;
  invested: number;
  units: number;
  price: number;
}

export interface TimeSeriesPoint {
  date: string;
  /** Cumul investi à cette date. */
  invested: number;
  /** Valeur de marché du portefeuille à cette date. */
  value: number;
  /** Unités cumulées détenues (série « Acquis »). */
  units: number;
  /** Prix unitaire de l'actif à cette date. */
  price: number;
  /** Plus/moins-value à cette date (valeur − investi). */
  gain: number;
}

export interface SimulationResult {
  totalInvested: number;
  finalValue: number;
  finalUnits: number;
  gainAbs: number;
  gainPct: number;
  series: TimeSeriesPoint[];
  transactions: Transaction[];
  currency: Currency;
  asset: AssetId;
}
