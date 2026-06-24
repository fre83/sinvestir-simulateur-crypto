"use client";

import { useId, useState } from "react";
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Brush,
} from "recharts";
import type { SimulationResult, Currency, TimeSeriesPoint } from "@/lib/types";
import { ASSETS } from "@/data/assets";
import { useElementSize } from "@/hooks/useElementSize";
import { formatCurrency, formatDate, formatPercent, formatUnits } from "@/lib/format";
import { compactCurrency } from "./ui/chartFormat";

const GOLD = "rgb(250,204,21)";
const PURPLE = "#a78bfa";
const GREEN = "#34d399";
const RED = "#fb7185";
const PRICE = "#7dd3fc"; // bleu acier doux : série de contexte, ne vole pas la vedette

export type SeriesKey = "valeur" | "investi" | "gain" | "acquis" | "prix";

// Graphe unifié du portefeuille. Toutes les séries dérivent des points déjà calculés
// (value, invested, units, price). La légende est cliquable pour masquer/afficher
// chaque série. « Gain/Perte » est une bande bicolore entre Valeur et Investi, rendue
// via trois aires NON négatives empilées sur `low = min(valeur, investi)` (évite
// l'empilement signé de recharts). Dimensions mesurées (pas de ResponsiveContainer).
export function PortfolioChart({
  result,
  compact = false,
  initialHidden = ["acquis", "prix"],
}: {
  result: SimulationResult;
  compact?: boolean;
  initialHidden?: SeriesKey[];
}) {
  const { series, currency, asset } = result;
  const color = ASSETS[asset].color;
  const symbol = ASSETS[asset].symbol;
  const gid = useId().replace(/:/g, ""); // id de dégradé sûr pour url(#...)
  const { ref, width, height } = useElementSize<HTMLDivElement>();

  const [hidden, setHidden] = useState<Set<SeriesKey>>(
    () => new Set(initialHidden),
  );
  const shown = (k: SeriesKey) => !hidden.has(k);
  const toggle = (k: SeriesKey) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });

  const heightClass = compact ? "h-64" : "h-80";
  const empty = series.length === 0;
  const data = series.map((p) => ({
    ...p,
    t: Date.parse(p.date + "T00:00:00Z"), // axe X en temps réel (pas en catégories)
    low: Math.min(p.value, p.invested),
    gainBand: Math.max(0, p.value - p.invested),
    lossBand: Math.max(0, p.invested - p.value),
  }));

  // Graduations X calées sur des frontières de calendrier (1ᵉʳ du mois / années),
  // pas sur les dates d'échantillonnage arbitraires. Moins de graduations sur mobile.
  const startMs = data.length ? data[0].t : 0;
  const endMs = data.length ? data[data.length - 1].t : 0;
  const { ticks: xTicks, yearly } = buildDateTicks(startMs, endMs, compact ? 4 : 7);

  // Prix sur son PROPRE axe à droite (échelle dédiée) pour ne pas écraser le
  // portefeuille : l'axe gauche se cale automatiquement sur Valeur/Investi/Gain,
  // l'axe droit sur le cours de l'actif (0 → max prix). Tout en euros réels.
  const priceTop = Math.max(1, ...data.map((d) => d.price)) * 1.04;

  const items: { key: SeriesKey; label: string; color: string }[] = [
    { key: "valeur", label: "Valeur", color },
    { key: "investi", label: "Investi", color: PURPLE },
    { key: "gain", label: "Gain/Perte", color: GREEN },
    { key: "acquis", label: "Acquis", color: GOLD },
    { key: "prix", label: "Prix", color: PRICE },
  ];

  return (
    <div className="space-y-3">
      <ChartLegend items={items} shown={shown} onToggle={toggle} />
      <div ref={ref} className={`${heightClass} w-full`}>
        {empty ? (
          <div className="flex h-full items-center justify-center rounded-xl bg-surface/40 text-sm text-ink-muted">
            Choisissez une période valide pour voir le graphe.
          </div>
        ) : width > 0 && height > 0 ? (
          <ComposedChart
            width={width}
            height={height}
            data={data}
            margin={{ top: 8, right: 8, bottom: 0, left: 8 }}
            // Désactive la couche d'accessibilité focalisable : au tap mobile, elle
            // captait le focus et le navigateur dessinait un cadre blanc autour du graphe.
            accessibilityLayer={false}
          >
            <defs>
              <linearGradient id={`${gid}-value`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey="t"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              ticks={xTicks}
              tickFormatter={(ms) => formatAxisDate(ms, yearly)}
              tick={{ fill: "rgb(156,163,175)", fontSize: 11 }}
              minTickGap={10}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="money"
              tickFormatter={(v) => compactCurrency(v, currency)}
              tick={{ fill: "rgb(156,163,175)", fontSize: 11 }}
              width={52}
              axisLine={false}
              tickLine={false}
            />
            {/* Acquis (unités) : axe toujours masqué (échelle 0,12 ฿ sans rapport avec
                les €). La ligne garde son échelle, la valeur reste dans le tooltip. */}
            <YAxis
              yAxisId="units"
              orientation="right"
              hide
              tickFormatter={(v) => formatUnits(v)}
              width={0}
            />
            {/* Prix : axe de droite en euros, ÉCHELLE PROPRE (0 → max prix), indépendante
                de l'axe gauche. Couleur dédiée (graduations + titre) pour la relier à
                la courbe Prix. Masqué sur mobile et quand Prix est désactivé. */}
            <YAxis
              yAxisId="price"
              orientation="right"
              domain={[0, priceTop]}
              hide={compact || !shown("prix")}
              tickFormatter={(v) => compactCurrency(v, currency)}
              tick={{ fill: PRICE, fontSize: 11 }}
              label={{
                value: "Prix",
                angle: -90,
                position: "insideRight",
                fill: PRICE,
                fontSize: 11,
              }}
              width={52}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={
                <ChartTooltip
                  currency={currency}
                  symbol={symbol}
                  shown={shown}
                  color={color}
                />
              }
            />

            {shown("valeur") && (
              <Area
                yAxisId="money"
                type="monotone"
                dataKey="value"
                name="Valeur"
                stroke={color}
                fill={`url(#${gid}-value)`}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {/* Gain/Perte : bande bicolore entre Valeur et Investi. */}
            {shown("gain") && (
              <>
                <Area
                  yAxisId="money"
                  type="monotone"
                  dataKey="low"
                  stackId="band"
                  stroke="none"
                  fill="none"
                  fillOpacity={0}
                  isAnimationActive={false}
                  activeDot={false}
                />
                <Area
                  yAxisId="money"
                  type="monotone"
                  dataKey="gainBand"
                  stackId="band"
                  stroke="none"
                  fill={GREEN}
                  fillOpacity={0.3}
                  isAnimationActive={false}
                  activeDot={false}
                />
                <Area
                  yAxisId="money"
                  type="monotone"
                  dataKey="lossBand"
                  stackId="band"
                  stroke="none"
                  fill={RED}
                  fillOpacity={0.3}
                  isAnimationActive={false}
                  activeDot={false}
                />
              </>
            )}

            {shown("investi") && (
              <Line
                yAxisId="money"
                type="monotone"
                dataKey="invested"
                name="Investi"
                stroke={PURPLE}
                strokeDasharray="4 3"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            )}
            {shown("acquis") && (
              <Line
                yAxisId="units"
                type="monotone"
                dataKey="units"
                name="Acquis"
                stroke={GOLD}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            )}
            {shown("prix") && (
              <Line
                yAxisId="price"
                type="monotone"
                dataKey="price"
                name="Prix"
                stroke={PRICE}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {!compact && (
              <Brush
                dataKey="date"
                height={20}
                travellerWidth={8}
                stroke="rgba(255,255,255,0.25)"
                fill="rgba(255,255,255,0.04)"
                tickFormatter={() => ""}
              />
            )}
          </ComposedChart>
        ) : null}
      </div>
    </div>
  );
}

function ChartLegend({
  items,
  shown,
  onToggle,
}: {
  items: { key: SeriesKey; label: string; color: string }[];
  shown: (k: SeriesKey) => boolean;
  onToggle: (k: SeriesKey) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map(({ key, label, color }) => {
        const on = shown(key);
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(key)}
            className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-medium ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              on ? "bg-surface text-ink ring-white/15" : "text-ink-muted ring-white/5 hover:text-ink"
            }`}
          >
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: on ? color : "transparent",
                boxShadow: `inset 0 0 0 1.5px ${color}`,
                opacity: on ? 1 : 0.55,
              }}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}

// Graduations alignées sur des frontières de calendrier. On choisit un pas (en mois)
// — 1, 2, 3, 4, 6, 12, 24… — assez grand pour ne pas dépasser `maxTicks`, puis on
// génère les 1ᵉʳ du mois (ou 1ᵉʳ janvier si pas annuel) compris dans la plage.
function buildDateTicks(
  startMs: number,
  endMs: number,
  maxTicks: number,
): { ticks: number[]; yearly: boolean } {
  if (!startMs || endMs <= startMs) return { ticks: [startMs], yearly: false };
  const start = new Date(startMs);
  const end = new Date(endMs);
  const months =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (end.getUTCMonth() - start.getUTCMonth());
  const steps = [1, 2, 3, 4, 6, 12, 24, 36, 60, 120];
  const stepM = steps.find((s) => months / s <= maxTicks - 1) ?? 120;
  const yearly = stepM >= 12;

  let y = start.getUTCFullYear();
  let m: number;
  if (yearly) {
    const yStep = stepM / 12;
    y = Math.ceil(y / yStep) * yStep;
    m = 0;
  } else {
    m = Math.ceil(start.getUTCMonth() / stepM) * stepM;
  }
  let cur = Date.UTC(y, m, 1);
  while (cur < startMs) {
    const d = new Date(cur);
    cur = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + stepM, 1);
  }
  const ticks: number[] = [];
  while (cur <= endMs) {
    ticks.push(cur);
    const d = new Date(cur);
    cur = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + stepM, 1);
  }
  return { ticks: ticks.length ? ticks : [startMs, endMs], yearly };
}

const MONTH_FMT = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });

function formatAxisDate(ms: number, yearly: boolean): string {
  const d = new Date(ms);
  if (yearly) return String(d.getUTCFullYear());
  return `${MONTH_FMT.format(d)} ${String(d.getUTCFullYear()).slice(2)}`;
}

interface TooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: { payload: TimeSeriesPoint }[];
  currency: Currency;
  symbol: string;
  color: string;
  shown: (k: SeriesKey) => boolean;
}

function ChartTooltip({
  active,
  payload,
  currency,
  symbol,
  color,
  shown,
}: TooltipProps) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  const gain = p.value - p.invested;
  const pct = p.invested > 0 ? (gain / p.invested) * 100 : 0;
  const positive = gain >= 0;
  return (
    <div className="rounded-xl bg-surface-elevated px-3 py-2 text-xs ring-1 ring-white/10">
      <div className="mb-1 font-medium text-ink">{formatDate(p.date)}</div>
      {shown("valeur") && (
        <div style={{ color }}>Valeur : {formatCurrency(p.value, currency)}</div>
      )}
      {shown("investi") && (
        <div style={{ color: PURPLE }}>Investi : {formatCurrency(p.invested, currency)}</div>
      )}
      {shown("gain") && (
        <div style={{ color: positive ? GREEN : RED }}>
          {formatCurrency(gain, currency)} ({formatPercent(pct)})
        </div>
      )}
      {shown("acquis") && (
        <div style={{ color: GOLD }}>
          Acquis : {formatUnits(p.units)} {symbol}
        </div>
      )}
      {shown("prix") && (
        <div style={{ color: PRICE }}>Prix : {formatCurrency(p.price, currency)}</div>
      )}
    </div>
  );
}
