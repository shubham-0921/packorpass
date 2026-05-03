type Props = {
  usedKg: number;
  totalKg: number;
  checkedCount: number;
  totalCount: number;
};

export default function WeightBar({ usedKg, totalKg, checkedCount, totalCount }: Props) {
  const pct = Math.min((usedKg / totalKg) * 100, 100);
  const remaining = Math.max(totalKg - usedKg, 0);
  const isOver = usedKg > totalKg;

  const barGradient =
    pct >= 100
      ? "linear-gradient(90deg, #ef4444, #dc2626)"
      : pct >= 80
      ? "linear-gradient(90deg, #f59e0b, #ef4444)"
      : "linear-gradient(90deg, #10b981, #0d9488)";

  const weightColor =
    pct >= 100 ? "#f87171" : pct >= 80 ? "#fbbf24" : "#34d399";

  return (
    <div
      className="fixed bottom-0 left-0 right-0 px-4 py-3 z-50"
      style={{
        background: "rgba(10, 15, 20, 0.95)",
        backdropFilter: "blur(12px)",
        borderTop: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 -8px 32px rgba(0,0,0,0.4)",
      }}
    >
      <div className="max-w-2xl mx-auto">
        {/* Progress bar */}
        <div
          className="h-1.5 rounded-full overflow-hidden mb-2.5"
          style={{ background: "rgba(255,255,255,0.08)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, background: barGradient }}
          />
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <span className="font-bold" style={{ color: weightColor }}>
              {usedKg.toFixed(1)} kg
            </span>
            <span className="text-white/40 text-xs">of {totalKg} kg</span>
          </div>

          <div className="flex items-center gap-3">
            {isOver ? (
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ color: "#f87171", background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}
              >
                {(usedKg - totalKg).toFixed(1)} kg over limit
              </span>
            ) : (
              <span className="text-xs text-white/30">
                {remaining.toFixed(1)} kg remaining
              </span>
            )}
            <span className="text-xs text-white/30">
              {checkedCount}/{totalCount} items
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
