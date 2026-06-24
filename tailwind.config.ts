import type { Config } from "tailwindcss";

// Tokens relevés sur simulateurs.sinvestir.fr (devtools) :
// fond navy très sombre, accent bleu, texte blanc, cards 20px, boutons pilule,
// Lexend (corps) + Plus Jakarta Sans (titres).
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        "surface-soft": "rgb(var(--color-surface-soft) / <alpha-value>)",
        "surface-elevated": "rgb(var(--color-surface-elevated) / <alpha-value>)",
        ink: "rgb(var(--color-text) / <alpha-value>)",
        "ink-muted": "rgb(var(--color-text-muted) / <alpha-value>)",
        ring: "rgb(var(--color-ring) / <alpha-value>)",
        brand: { DEFAULT: "#0049c6", sky: "#1098f7" },
      },
      borderRadius: { card: "20px", pill: "999px" },
      fontFamily: {
        sans: ["var(--font-lexend)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "var(--font-lexend)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
