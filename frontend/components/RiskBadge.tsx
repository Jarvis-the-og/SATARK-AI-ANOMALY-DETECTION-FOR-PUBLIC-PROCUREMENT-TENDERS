import { RiskBand } from "@/lib/api";
import clsx from "clsx";

const STYLES: Record<RiskBand, string> = {
  high: "bg-risk-high-bg text-risk-high",
  medium: "bg-risk-medium-bg text-risk-medium",
  low: "bg-risk-low-bg text-risk-low",
};

export function RiskBadge({ band, score }: { band: RiskBand; score: number }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium tracking-wide",
        STYLES[band]
      )}
    >
      {score}/100
    </span>
  );
}
