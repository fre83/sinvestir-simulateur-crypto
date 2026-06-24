export function Stat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "up" | "down";
}) {
  const color =
    tone === "up"
      ? "text-emerald-400"
      : tone === "down"
        ? "text-rose-400"
        : "text-ink";
  return (
    <div className="space-y-1">
      <div className="text-xs uppercase tracking-wide text-ink-muted">{label}</div>
      <div className={`font-display text-2xl font-semibold tabular-nums ${color}`}>
        {value}
      </div>
    </div>
  );
}
