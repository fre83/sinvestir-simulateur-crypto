"use client";

import { useState } from "react";
import { useSimulation } from "@/hooks/useSimulation";
import { useIframeAutoResize } from "@/hooks/useIframeAutoResize";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { SimulatorForm } from "./SimulatorForm";
import { ResultCard } from "./ResultCard";
import { PortfolioChart } from "./PortfolioChart";
import { MobileChartsModal } from "./MobileChartsModal";
import { Disclaimer } from "./Disclaimer";

// Composant autoporté et réutilisable. `embed` n'active que le report de hauteur
// vers la page parente (iframe) ; le rendu reste identique.
export function CryptoSimulator({ embed = false }: { embed?: boolean }) {
  const { params, update, result, bounds, assets } = useSimulation();
  useIframeAutoResize(embed);

  // Détail des graphes adapté au petit écran (axe secondaire et zoom masqués).
  const compact = !useMediaQuery("(min-width: 640px)");
  const [chartsOpen, setChartsOpen] = useState(false);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <section className="min-w-0 rounded-card bg-surface-soft/60 p-5 ring-1 ring-white/10 sm:p-6">
        <SimulatorForm
          params={params}
          bounds={bounds}
          assets={assets}
          onChange={update}
        />
      </section>

      <div className="flex min-w-0 flex-col gap-6">
        <section className="rounded-card bg-surface-soft/60 p-5 ring-1 ring-white/10 sm:p-6">
          <ResultCard result={result} />
          {/* Mobile uniquement : graphes ouverts à la demande dans une modale,
              pour garder le résultat visible sans un long défilement. */}
          <button
            type="button"
            onClick={() => setChartsOpen(true)}
            className="mt-5 w-full rounded-pill bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
          >
            Voir les graphiques
          </button>
        </section>

        {/* Desktop : graphe unifié affiché en ligne (masqué sous le point de rupture). */}
        <div className="hidden sm:block">
          <ChartCard title="Évolution du portefeuille">
            <PortfolioChart result={result} compact={compact} />
          </ChartCard>
        </div>

        <Disclaimer />
      </div>

      {/* La modale n'a de sens qu'en petit écran. En paysage large (≥640px) on repasse
          en disposition desktop : on la démonte (au lieu de seulement la masquer en CSS)
          pour ne pas la laisser « ouverte » avec le défilement du body verrouillé. */}
      {chartsOpen && compact && (
        <MobileChartsModal result={result} onClose={() => setChartsOpen(false)} />
      )}
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-card bg-surface-soft/60 p-5 ring-1 ring-white/10 sm:p-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-ink-muted">
        {title}
      </h2>
      {children}
    </section>
  );
}
