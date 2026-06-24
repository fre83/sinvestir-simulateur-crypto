"use client";

import { useEffect } from "react";
import type { SimulationResult } from "@/lib/types";
import { PortfolioChart } from "./PortfolioChart";

// Affiche le graphe unifié en plein écran sur mobile (déclenché par un bouton).
// Évite un long défilement : on l'ouvre à la demande. `sm:hidden` garantit qu'elle
// ne s'affiche jamais sur desktop, même si l'état restait ouvert.
export function MobileChartsModal({
  result,
  onClose,
}: {
  result: SimulationResult;
  onClose: () => void;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // verrouille le défilement de fond
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Graphiques"
      className="fixed inset-0 z-50 flex flex-col bg-surface/95 backdrop-blur-sm sm:hidden"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
          Évolution du portefeuille
        </h2>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="rounded-pill px-3 py-1.5 text-sm font-medium text-ink ring-1 ring-white/15 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Fermer
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <PortfolioChart result={result} compact initialHidden={["investi", "acquis", "prix"]} />
      </div>
    </div>
  );
}
