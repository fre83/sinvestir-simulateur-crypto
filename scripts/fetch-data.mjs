// scripts/fetch-data.mjs — Node 18+ (fetch natif), aucune dépendance.
// Usage : node scripts/fetch-data.mjs
// Produit data/prices.json (prix en USD) et data/fx.json (taux USD->EUR).
import { writeFile, mkdir } from "node:fs/promises";

const ASSETS = {
  BTC: "BTCUSDT",
  ETH: "ETHUSDT",
  SOL: "SOLUSDT",
  BNB: "BNBUSDT",
  XRP: "XRPUSDT",
};
const START_YEAR = 2020;
const START_MS = Date.UTC(START_YEAR, 0, 1);

// --- 1. Prix crypto en USD via les klines publiques Binance (sans clé) ---
async function fetchPrices(symbol) {
  const out = [];
  let from = START_MS;
  const now = Date.now();
  while (from < now) {
    const url =
      `https://api.binance.com/api/v3/klines?symbol=${symbol}` +
      `&interval=1d&startTime=${from}&limit=1000`;
    const candles = await (await fetch(url)).json();
    if (!Array.isArray(candles) || candles.length === 0) break;
    for (const c of candles) {
      out.push({
        date: new Date(c[0]).toISOString().slice(0, 10), // open time -> YYYY-MM-DD
        price: Number(c[4]), // close
      });
    }
    from = candles[candles.length - 1][0] + 86_400_000;
    if (candles.length < 1000) break;
  }
  return out;
}

// --- 2. Taux USD->EUR quotidiens via Frankfurter (données BCE, sans clé) ---
// rate = nombre d'EUR pour 1 USD à cette date. prixEUR = prixUSD * rate.
async function fetchFx() {
  const out = [];
  const endYear = new Date().getUTCFullYear();
  for (let y = START_YEAR; y <= endYear; y++) {
    // Découpé par année pour rester sous la limite de plage de l'API.
    const url = `https://api.frankfurter.dev/v1/${y}-01-01..${y}-12-31?base=USD&symbols=EUR`;
    const { rates } = await (await fetch(url)).json();
    if (rates) {
      for (const [date, r] of Object.entries(rates)) {
        out.push({ date, rate: r.EUR });
      }
    }
  }
  out.sort((a, b) => a.date.localeCompare(b.date));
  return out;
}

const prices = {};
for (const [asset, symbol] of Object.entries(ASSETS)) {
  process.stdout.write(`Prix ${asset} (${symbol})… `);
  prices[asset] = await fetchPrices(symbol);
  console.log(`${prices[asset].length} jours`);
}

process.stdout.write("Taux USD→EUR (BCE)… ");
const fx = await fetchFx();
console.log(`${fx.length} jours`);

await mkdir("data", { recursive: true });
await writeFile("data/prices.json", JSON.stringify(prices));
await writeFile("data/fx.json", JSON.stringify({ USD_EUR: fx }));
console.log("✓ data/prices.json + data/fx.json écrits");
