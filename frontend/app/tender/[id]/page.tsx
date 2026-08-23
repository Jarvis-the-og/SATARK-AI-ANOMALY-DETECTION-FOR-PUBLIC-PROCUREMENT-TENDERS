import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { RiskStamp } from "@/components/RiskStamp";
import { ClauseFlagCard } from "@/components/ClauseFlagCard";
import { PatternFlagCard } from "@/components/PatternFlagCard";
import { BidChart } from "@/components/BidChart";

function formatINR(value: number | null) {
  if (value === null || value === undefined) return "—";
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)} L`;
  return `₹${value.toLocaleString("en-IN")}`;
}

export default async function TenderDetailPage({ params }: { params: { id: string } }) {
  let tender;
  try {
    tender = await api.getTender(params.id);
  } catch (e) {
    notFound();
  }

  const totalFlags = tender.doc_flags.length + tender.pattern_flags.length;

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <Link href="/" className="text-sm text-ink/50 hover:text-ink focus-ring">
        ← Back to docket
      </Link>

      <div className="flex items-start justify-between gap-8 mt-6 mb-10 flex-wrap">
        <div className="max-w-xl">
          <p className="font-mono text-xs uppercase tracking-wider text-ink/40 mb-2">{tender.tender_ref}</p>
          <h1 className="font-display text-3xl font-semibold text-ink leading-tight">{tender.title}</h1>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt className="text-ink/40 text-xs uppercase tracking-wide">Buyer</dt>
              <dd className="text-ink/80">{tender.buyer}</dd>
            </div>
            <div>
              <dt className="text-ink/40 text-xs uppercase tracking-wide">Category</dt>
              <dd className="text-ink/80">{tender.category}</dd>
            </div>
            <div>
              <dt className="text-ink/40 text-xs uppercase tracking-wide">Estimated value</dt>
              <dd className="text-ink/80 font-mono">{formatINR(tender.estimated_value)}</dd>
            </div>
            <div>
              <dt className="text-ink/40 text-xs uppercase tracking-wide">Flags raised</dt>
              <dd className="text-ink/80 font-mono">{totalFlags}</dd>
            </div>
          </dl>
        </div>
        <RiskStamp score={tender.risk_score} band={tender.risk_band} size={104} />
      </div>

      {tender.doc_screen_error && (
        <div className="border border-line bg-paper-muted px-4 py-3 text-sm text-ink/60 mb-8">
          Document screening was skipped: {tender.doc_screen_error}
        </div>
      )}

      {tender.bids.length > 0 && (
        <section className="mb-12">
          <h2 className="font-mono text-xs uppercase tracking-wider text-ink/40 mb-4">Bids received</h2>
          <BidChart bids={tender.bids} />
        </section>
      )}

      <section className="mb-12">
        <h2 className="font-mono text-xs uppercase tracking-wider text-ink/40 mb-4">
          Document flags — {tender.doc_flags.length}
        </h2>
        {tender.doc_flags.length === 0 ? (
          <p className="text-sm text-ink/50 border border-dashed border-line p-6">
            No restrictive clauses, tailored specifications, or single-brand language detected.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {tender.doc_flags.map((f) => (
              <ClauseFlagCard key={f.id} flag={f} />
            ))}
          </div>
        )}
      </section>

      <section className="mb-12">
        <h2 className="font-mono text-xs uppercase tracking-wider text-ink/40 mb-4">
          Bid-pattern flags — {tender.pattern_flags.length}
        </h2>
        {tender.pattern_flags.length === 0 ? (
          <p className="text-sm text-ink/50 border border-dashed border-line p-6">
            No collusive bidding signatures detected in the submitted bids.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {tender.pattern_flags.map((f) => (
              <PatternFlagCard key={f.id} flag={f} />
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-line pt-6">
        <details>
          <summary className="cursor-pointer text-sm font-medium text-ink/60 hover:text-ink focus-ring">
            View source tender text
          </summary>
          <pre className="mt-4 whitespace-pre-wrap font-mono text-xs text-ink/70 bg-paper-muted p-4 border border-line leading-relaxed">
{tender.tender_text}
          </pre>
        </details>
        <p className="font-mono text-[11px] text-ink/30 mt-6">
          Model version: {tender.model_version} · Screened {new Date(tender.created_at).toLocaleString("en-IN")}
        </p>
      </section>
    </div>
  );
}
