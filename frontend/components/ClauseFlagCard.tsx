import { ClauseFlag } from "@/lib/api";
import clsx from "clsx";

const TYPE_LABEL: Record<ClauseFlag["type"], string> = {
  restrictive_eligibility: "Restrictive eligibility",
  tailored_spec: "Tailored specification",
  single_brand: "Single-brand language",
};

const SEVERITY_BAR: Record<ClauseFlag["severity"], string> = {
  high: "bg-risk-high",
  medium: "bg-risk-medium",
  low: "bg-risk-low",
};

export function ClauseFlagCard({ flag }: { flag: ClauseFlag }) {
  return (
    <div className="border border-line bg-paper-muted/50 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink/60">
          {TYPE_LABEL[flag.type]}
        </span>
        <span
          className={clsx(
            "inline-block w-1.5 h-1.5 rounded-full",
            SEVERITY_BAR[flag.severity]
          )}
          aria-label={`${flag.severity} severity`}
        />
      </div>
      <blockquote className="font-display text-base italic text-ink leading-relaxed border-l-2 border-ink/20 pl-4 mb-4">
        &ldquo;{flag.clause_text}&rdquo;
      </blockquote>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-wider text-ink/40 mb-0.5">Trigger</dt>
          <dd className="text-ink/80">{flag.trigger}</dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-wider text-ink/40 mb-0.5">Why it matters</dt>
          <dd className="text-ink/80">{flag.explanation}</dd>
        </div>
      </dl>
    </div>
  );
}
