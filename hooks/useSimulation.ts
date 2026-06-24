"use client";

import { useCallback, useMemo, useState } from "react";
import { runSimulation } from "@/lib/simulation";
import { getAvailableAssets, getDateBounds } from "@/lib/prices";
import type { SimulationParams } from "@/lib/types";

function isoMinusYears(iso: string, years: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCFullYear(d.getUTCFullYear() - years);
  return d.toISOString().slice(0, 10);
}

function defaultParams(): SimulationParams {
  const asset = getAvailableAssets()[0];
  const { min, max } = getDateBounds(asset);
  const start = isoMinusYears(max, 3);
  return {
    asset,
    amount: 150,
    mode: "dca",
    frequency: "monthly",
    startDate: start < min ? min : start,
    endDate: max,
    currency: "EUR",
  };
}

function clampDate(iso: string, min: string, max: string): string {
  return iso < min ? min : iso > max ? max : iso;
}

// Maintient les dates dans la plage de données de l'actif et start <= end.
// Important au changement d'actif (ex. SOL ne cote que depuis 2020).
function clampParams(p: SimulationParams): SimulationParams {
  const { min, max } = getDateBounds(p.asset);
  let startDate = clampDate(p.startDate, min, max);
  const endDate = clampDate(p.endDate, min, max);
  if (startDate > endDate) startDate = endDate;
  const amount = Number.isFinite(p.amount) && p.amount > 0 ? p.amount : 0;
  return { ...p, startDate, endDate, amount };
}

// Tout l'état vit ici. Le composant ne fait que câbler params -> UI -> result.
export function useSimulation() {
  const [params, setParams] = useState<SimulationParams>(defaultParams);

  const update = useCallback((patch: Partial<SimulationParams>) => {
    setParams((prev) => clampParams({ ...prev, ...patch }));
  }, []);

  const bounds = useMemo(() => getDateBounds(params.asset), [params.asset]);
  const result = useMemo(() => runSimulation(params), [params]);

  return { params, update, result, bounds, assets: getAvailableAssets() };
}
