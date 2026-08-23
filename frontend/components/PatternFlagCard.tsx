import { PatternFlag } from "@/lib/api";
import clsx from "clsx";

const TYPE_LABEL: Record<PatternFlag["type"], string> = {
  price_clustering: "Price clustering",
  cover_bidding: "Cover bidding",
  co_occurrence: "Bidder co-occurrence",
};

const SEVERITY_BAR: Record<PatternFlag["severity"], string> = {
  high: "bg-risk-high",
  medium: "bg-risk-medium",
  low: "bg-risk-low",
};

export function PatternFlagCard({ flag }: { flag: PatternFlag }) {
  return (
    <div className="border border-line bg-paper-muted/50 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink/60">
          {TYPE_LABEL[flag.type]}
        </span>
        <span
          className={clsx("inline-block w-1.5 h-1.5 rounded-full", SEVERITY_BAR[flag.severity])}
          aria-label={`${flag.severity} severity`}
        />
      </div>
      <div className="flex items-baseline gap-3 mb-3">
        <span className="font-mono text-2xl font-semibold text-ink">{flag.value}</span>
        <span className="text-sm text-ink/50">{flag.metric}</span>
      </div>
      <p className="text-sm text-ink/80 mb-3">{flag.description}</p>
      <p className="font-mono text-[11px] text-ink/40 border-t border-line pt-2">
        Benchmark — {flag.benchmark}
      </p>
    </div>
  );
}
