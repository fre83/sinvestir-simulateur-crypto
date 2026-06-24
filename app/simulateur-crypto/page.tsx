import { CryptoSimulator } from "@/components/CryptoSimulator";

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
      <header className="mb-8 space-y-3">
        <span className="inline-block rounded-pill bg-brand/15 px-3 py-1 text-xs font-medium uppercase tracking-wide text-brand-sky ring-1 ring-brand/30">
          Simulateurs S&apos;investir
        </span>
        <h1 className="text-3xl font-bold sm:text-4xl">
          Simulateur d&apos;investissement crypto
        </h1>
        <p className="max-w-2xl text-ink-muted">
          Estimez ce qu&apos;aurait donné un investissement en Bitcoin, Ethereum ou
          Solana — en une fois, ou via des versements programmés (DCA).
        </p>
      </header>

      <CryptoSimulator />

      <footer className="mt-12 border-t border-white/10 pt-6 text-xs text-ink-muted">
        Données de marché fournies à titre d&apos;exemple. &copy;{" "}
        {new Date().getFullYear()} S&apos;investir.
      </footer>
    </main>
  );
}
