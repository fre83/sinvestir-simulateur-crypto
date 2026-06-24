import type { AssetId } from "@/lib/types";

// Métadonnées d'affichage. La couleur sert la courbe « Valeur » du graphe.
export const ASSETS: Record<AssetId, { label: string; symbol: string; color: string }> = {
  BTC: { label: "Bitcoin", symbol: "BTC", color: "#f7931a" },
  ETH: { label: "Ethereum", symbol: "ETH", color: "#8aa0ff" },
  SOL: { label: "Solana", symbol: "SOL", color: "#14f195" },
  BNB: { label: "BNB", symbol: "BNB", color: "#f0b90b" },
  XRP: { label: "XRP", symbol: "XRP", color: "#23a7de" },
};
