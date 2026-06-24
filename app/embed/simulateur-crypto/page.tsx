import { CryptoSimulator } from "@/components/CryptoSimulator";

// Version nue (sans header ni footer) destinée à l'intégration en iframe sur le
// WordPress sinvestir.fr. Reporte sa hauteur au parent via postMessage.
export default function EmbedPage() {
  return (
    <main className="p-4">
      <CryptoSimulator embed />
    </main>
  );
}
