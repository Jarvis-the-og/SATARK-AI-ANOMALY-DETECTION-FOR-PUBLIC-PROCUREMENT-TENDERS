import { RiskBand } from "@/lib/api";
import clsx from "clsx";

const BAND_COLOR: Record<RiskBand, string> = {
  high: "#B3201E",
  medium: "#9A6B0C",
  low: "#276B41",
};

const BAND_LABEL: Record<RiskBand, string> = {
  high: "High risk",
  medium: "Medium risk",
  low: "Low risk",
};

export function RiskStamp({
  score,
  band,
  size = 88,
}: {
  score: number;
  band: RiskBand;
  size?: number;
}) {
  const stroke = size * 0.07;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = (score / 100) * circumference;
  const color = BAND_COLOR[band];

  return (
    <div className="flex flex-col items-center gap-1.5" role="img" aria-label={`Risk score ${score} of 100, ${BAND_LABEL[band]}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E3E5EA"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={`${filled} ${circumference}`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono font-semibold leading-none" style={{ fontSize: size * 0.28, color }}>
            {score}
          </span>
          <span className="font-mono text-[9px] text-ink/40 leading-none mt-0.5">/100</span>
        </div>
      </div>
      <span
        className={clsx("font-mono text-[10px] uppercase tracking-wider font-medium")}
        style={{ color }}
      >
        {BAND_LABEL[band]}
      </span>
    </div>
  );
}
