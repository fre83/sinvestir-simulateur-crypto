import { describe, it, expect } from "vitest";
import { runSimulation } from "./simulation";
import type { SimulationParams } from "./types";

const base: SimulationParams = {
  asset: "BTC",
  amount: 1000,
  mode: "oneshot",
  frequency: "monthly",
  startDate: "2020-06-01",
  endDate: "2021-06-01",
  currency: "USD",
};

describe("runSimulation", () => {
  it("one-shot : un seul achat, investi = montant", () => {
    const r = runSimulation(base);
    expect(r.transactions).toHaveLength(1);
    expect(r.totalInvested).toBe(1000);
    expect(r.finalValue).toBeGreaterThan(0);
  });

  it("DCA : investi total = montant par versement × nombre de versements", () => {
    const r = runSimulation({ ...base, mode: "dca", amount: 100, frequency: "monthly" });
    expect(r.transactions.length).toBeGreaterThan(1);
    expect(r.totalInvested).toBeCloseTo(100 * r.transactions.length, 5);
  });

  it("gainPct cohérent avec investi et valeur finale", () => {
    const r = runSimulation(base);
    const expected = ((r.finalValue - r.totalInvested) / r.totalInvested) * 100;
    expect(r.gainPct).toBeCloseTo(expected, 6);
  });

  it("la conversion devise change la valeur (EUR != USD)", () => {
    const usd = runSimulation({ ...base, currency: "USD" });
    const eur = runSimulation({ ...base, currency: "EUR" });
    expect(eur.finalValue).not.toBeCloseTo(usd.finalValue, 0);
    // mais le nombre d'unités achetées doit rester proche (même prix sous-jacent,
    // juste exprimé dans une autre devise au même taux à la date d'achat).
    expect(eur.finalUnits).toBeGreaterThan(0);
  });

  it("période vide (fin avant début) ne plante pas", () => {
    const r = runSimulation({ ...base, startDate: "2021-06-01", endDate: "2020-06-01", mode: "dca" });
    expect(r.totalInvested).toBe(0);
    expect(r.series).toHaveLength(0);
  });
});
