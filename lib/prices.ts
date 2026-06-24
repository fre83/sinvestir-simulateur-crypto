import pricesData from "@/data/prices.json";
import { findAtOrBefore } from "./lookup";
import { eurPerUsdAt } from "./fx";
import type { AssetId, Currency } from "./types";

type PricePoint = { date: string; price: number };
const PRICES = pricesData as Record<AssetId, PricePoint[]>;

export function getAvailableAssets(): AssetId[] {
  return Object.keys(PRICES) as AssetId[];
}

export function getDateBounds(asset: AssetId): { min: string; max: string } {
  const series = PRICES[asset];
  return { min: series[0].date, max: series[series.length - 1].date };
}

// Prix en USD au dernier jour coté <= date. null si antérieur au premier point connu.
function priceUsdAt(asset: AssetId, isoDate: string): number | null {
  const hit = findAtOrBefore(PRICES[asset], isoDate);
  return hit ? hit.price : null;
}

// Prix dans la devise demandée. La conversion est isolée ici, ce qui laisse le
// moteur de simulation totalement agnostique à la devise : il manipule des prix,
// pas des euros ou des dollars.
export function getPriceAt(
  asset: AssetId,
  isoDate: string,
  currency: Currency,
): number | null {
  const usd = priceUsdAt(asset, isoDate);
  if (usd === null) return null;
  return currency === "EUR" ? usd * eurPerUsdAt(isoDate) : usd;
}
