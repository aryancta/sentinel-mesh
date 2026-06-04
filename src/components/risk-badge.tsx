import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/lib/types";

const levelStyle: Record<RiskLevel, { dot: string; text: string; bg: string; label: string }> = {
  low: {
    dot: "bg-emerald-400",
    text: "text-emerald-300",
    bg: "bg-emerald-500/10 border-emerald-500/30",
    label: "Low",
  },
  medium: {
    dot: "bg-amber-400",
    text: "text-amber-300",
    bg: "bg-amber-500/10 border-amber-500/30",
    label: "Medium",
  },
  high: {
    dot: "bg-orange-400",
    text: "text-orange-300",
    bg: "bg-orange-500/10 border-orange-500/30",
    label: "High",
  },
  critical: {
    dot: "bg-red-400",
    text: "text-red-300",
    bg: "bg-red-500/10 border-red-500/40",
    label: "Critical",
  },
};

export function RiskBadge({
  level,
  score,
  className,
}: {
  level: RiskLevel;
  score: number;
  className?: string;
}) {
  const s = levelStyle[level];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        s.bg,
        s.text,
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", s.dot)} />
      {s.label}
      <span className="font-mono opacity-80">{score}</span>
    </span>
  );
}

export function RiskMeter({ score, level }: { score: number; level: RiskLevel }) {
  const s = levelStyle[level];
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn("h-full rounded-full transition-all", s.dot)}
          style={{ width: `${Math.max(4, score)}%` }}
        />
      </div>
      <span className={cn("font-mono text-sm font-semibold", s.text)}>
        {score}
      </span>
    </div>
  );
}
