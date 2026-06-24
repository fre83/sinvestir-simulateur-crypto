import type { SimulationResult } from "@/lib/types";
import { ASSETS } from "@/data/assets";
import {
  formatCurrency,
  formatPercent,
  formatSignedCurrency,
  formatUnits,
} from "@/lib/format";
import { Stat } from "./ui/Stat";

export function ResultCard({ result }: { result: SimulationResult }) {
  const tone = result.gainAbs >= 0 ? "up" : "down";
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
      <Stat
        label="Total investi"
        value={formatCurrency(result.totalInvested, result.currency)}
      />
      <Stat
        label="Valeur finale"
        value={formatCurrency(result.finalValue, result.currency)}
      />
      <Stat
        label="Plus/moins-value"
        value={formatSignedCurrency(result.gainAbs, result.currency)}
        tone={tone}
      />
      <Stat label="Performance" value={formatPercent(result.gainPct)} tone={tone} />
      <p className="col-span-2 text-sm text-ink-muted sm:col-span-4">
        Soit {formatUnits(result.finalUnits)} {ASSETS[result.asset].symbol} accumulés.
      </p>
    </div>
  );
}
