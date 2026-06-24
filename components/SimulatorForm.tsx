"use client";

import type { SimulationParams, AssetId } from "@/lib/types";
import { ASSETS } from "@/data/assets";
import { Field } from "./ui/Field";
import { SegmentedControl } from "./ui/SegmentedControl";

interface Props {
  params: SimulationParams;
  bounds: { min: string; max: string };
  assets: AssetId[];
  onChange: (patch: Partial<SimulationParams>) => void;
}

const inputClass =
  "w-full rounded-xl bg-surface px-3 py-2 text-ink ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-ring";

export function SimulatorForm({ params, bounds, assets, onChange }: Props) {
  const isDca = params.mode === "dca";
  const amountLabel = isDca ? "Montant par versement" : "Montant investi";

  return (
    <div className="space-y-5">
      <Field label="Crypto-actif">
        <div className="relative">
          <select
            value={params.asset}
            onChange={(e) => onChange({ asset: e.target.value as AssetId })}
            aria-label="Crypto-actif"
            className={`${inputClass} appearance-none pr-10 [color-scheme:dark]`}
          >
            {assets.map((a) => (
              <option key={a} value={a}>
                {ASSETS[a].symbol} — {ASSETS[a].label}
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          >
            <path
              d="M6 8l4 4 4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </Field>

      <Field label="Stratégie">
        <SegmentedControl
          ariaLabel="Stratégie d'investissement"
          value={params.mode}
          onChange={(v) => onChange({ mode: v })}
          options={[
            { value: "dca", label: "Programmé (DCA)" },
            { value: "oneshot", label: "En une fois" },
          ]}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label={amountLabel}>
          <input
            type="number"
            min={1}
            inputMode="decimal"
            value={params.amount || ""}
            onChange={(e) => onChange({ amount: Number(e.target.value) })}
            className={inputClass}
            aria-label={amountLabel}
          />
        </Field>
        <Field label="Devise">
          <SegmentedControl
            ariaLabel="Devise"
            value={params.currency}
            onChange={(v) => onChange({ currency: v })}
            options={[
              { value: "EUR", label: "EUR €" },
              { value: "USD", label: "USD $" },
            ]}
          />
        </Field>
      </div>

      {isDca && (
        <Field label="Fréquence des versements">
          <SegmentedControl
            ariaLabel="Fréquence des versements"
            value={params.frequency}
            onChange={(v) => onChange({ frequency: v })}
            options={[
              { value: "daily", label: "Quotidien" },
              { value: "weekly", label: "Hebdo" },
              { value: "monthly", label: "Mensuel" },
            ]}
          />
        </Field>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Date de début">
          <input
            type="date"
            value={params.startDate}
            min={bounds.min}
            max={bounds.max}
            onChange={(e) => onChange({ startDate: e.target.value })}
            className={inputClass}
            aria-label="Date de début"
          />
        </Field>
        <Field label="Date de fin">
          <input
            type="date"
            value={params.endDate}
            min={bounds.min}
            max={bounds.max}
            onChange={(e) => onChange({ endDate: e.target.value })}
            className={inputClass}
            aria-label="Date de fin"
          />
        </Field>
      </div>
    </div>
  );
}
