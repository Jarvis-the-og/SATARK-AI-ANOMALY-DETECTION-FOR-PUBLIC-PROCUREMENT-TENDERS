import Link from "next/link";
import { api } from "@/lib/api";
import { RiskBadge } from "@/components/RiskBadge";

function formatINR(value: number | null) {
  if (value === null) return "—";
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)} L`;
  return `₹${value.toLocaleString("en-IN")}`;
}

export default async function DashboardPage() {
  let tenders, stats;
  try {
    [tenders, stats] = await Promise.all([api.listTenders(), api.getStats()]);
  } catch (e) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold mb-3">Can&rsquo;t reach the SATARK API</h1>
        <p className="text-ink/60">
          Make sure the FastAPI backend is running at <code className="font-mono bg-paper-muted px-1.5 py-0.5">{process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000"}</code>.
          See the project README for setup.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink/40 mb-2">Vigilance review docket</p>
          <h1 className="font-display text-3xl font-semibold text-ink">Tenders awaiting review</h1>
          <p className="text-ink/60 mt-2 max-w-xl">
            Sorted by risk score, highest first. Every score traces back to the clause or statistic that produced it.
          </p>
        </div>
        <div className="flex gap-6 font-mono">
          <Stat label="Screened" value={stats.total} />
          <Stat label="High risk" value={stats.high} tone="high" />
          <Stat label="Avg score" value={stats.avg_score} />
        </div>
      </div>

      {tenders.length === 0 ? (
        <div className="border border-dashed border-line p-12 text-center text-ink/50">
          No tenders screened yet. <Link href="/new" className="text-accent underline">Screen your first tender</Link>.
        </div>
      ) : (
        <div className="border-t border-line">
          {tenders.map((t) => (
            <Link
              key={t.id}
              href={`/tender/${t.id}`}
              className="flex items-center gap-6 py-5 border-b border-line hover:bg-paper-muted/60 transition-colors focus-ring group"
            >
              <div className="w-32 shrink-0">
                <span className="font-mono text-xs text-ink/40">{t.tender_ref}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-lg text-ink group-hover:underline decoration-1 underline-offset-2 truncate">
                  {t.title}
                </p>
                <p className="text-sm text-ink/50 mt-0.5">
                  {t.buyer} · {t.category} · Est. {formatINR(t.estimated_value)}
                </p>
              </div>
              <div className="hidden sm:block text-sm text-ink/50 font-mono w-28 text-right">
                {t.flag_count} flag{t.flag_count === 1 ? "" : "s"}
              </div>
              <RiskBadge band={t.risk_band} score={t.risk_score} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "high" }) {
  return (
    <div className="text-right">
      <div className={`text-2xl font-semibold ${tone === "high" ? "text-risk-high" : "text-ink"}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-ink/40">{label}</div>
    </div>
  );
}
