"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, Bid } from "@/lib/api";

const SAMPLE = {
  title: "Supply and Installation of Solar Street Lighting Units",
  buyer: "Municipal Corporation, District Works Division",
  category: "Solar & Lighting Equipment",
  estimated_value: 32000000,
  tender_ref: "2026/GEM/1521",
  tender_text: `Clause 4.1 Eligibility: The bidder must have a minimum average annual turnover of Rs 3,20,00,000 in each of the last three financial years, and must be an MSE-registered unit for at least two years.
Clause 5.1 Technical Specification: LED street lighting fixture of 60W to 90W, IP66 rated, with photovoltaic panel of 150-200W monocrystalline or polycrystalline, compliant with IS 16101 and IS/IEC 60598. Equivalent products from any manufacturer meeting these standards are acceptable.
Clause 6.1 Experience: Bidder must have executed at least one solar lighting project of comparable scale (500+ units) for a government or PSU client in the last five years.
Clause 7.1 Delivery: Installation and commissioning within 90 days of purchase order, in three phases across the district.
Estimated contract value: Rs 3,20,00,000.`,
  bids: [
    { bidder: "Suryoday Solar Solutions", amount: 30800000 },
    { bidder: "Brightpath Energy Systems", amount: 31650000 },
    { bidder: "GreenBeam Infratech", amount: 29200000 },
  ] as Bid[],
};

const STAGES = [
  "Reading tender text…",
  "Screening clauses for restrictive language…",
  "Running bid-pattern statistics…",
  "Checking bidder history…",
  "Scoring and building the review queue…",
];

export default function NewTenderPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [buyer, setBuyer] = useState("");
  const [category, setCategory] = useState("");
  const [tenderRef, setTenderRef] = useState("");
  const [estimatedValue, setEstimatedValue] = useState<string>("");
  const [tenderText, setTenderText] = useState("");
  const [bids, setBids] = useState<Bid[]>([{ bidder: "", amount: 0 }]);
  const [submitting, setSubmitting] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function fillSample() {
    setTitle(SAMPLE.title);
    setBuyer(SAMPLE.buyer);
    setCategory(SAMPLE.category);
    setTenderRef(SAMPLE.tender_ref);
    setEstimatedValue(String(SAMPLE.estimated_value));
    setTenderText(SAMPLE.tender_text);
    setBids(SAMPLE.bids);
  }

  function updateBid(i: number, field: keyof Bid, value: string) {
    setBids((prev) =>
      prev.map((b, idx) => (idx === i ? { ...b, [field]: field === "amount" ? Number(value) : value } : b))
    );
  }

  function addBidRow() {
    setBids((prev) => [...prev, { bidder: "", amount: 0 }]);
  }

  function removeBidRow(i: number) {
    setBids((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    setStageIndex(0);
    intervalRef.current = setInterval(() => {
      setStageIndex((i) => Math.min(i + 1, STAGES.length - 1));
    }, 900);

    try {
      const tender = await api.createTender({
        title,
        buyer,
        category,
        tender_ref: tenderRef || undefined,
        estimated_value: estimatedValue ? Number(estimatedValue) : undefined,
        tender_text: tenderText,
        bids: bids.filter((b) => b.bidder.trim() && b.amount > 0),
      });
      router.push(`/tender/${tender.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  }

  if (submitting) {
    return (
      <div className="max-w-lg mx-auto px-6 py-32 text-center">
        <div className="inline-block w-8 h-8 border-2 border-ink/20 border-t-ink rounded-full animate-spin mb-6" />
        <p className="font-mono text-sm text-ink/60">{STAGES[stageIndex]}</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink/40 mb-2">New submission</p>
          <h1 className="font-display text-3xl font-semibold text-ink">Screen a tender</h1>
          <p className="text-ink/60 mt-2 max-w-lg">
            Paste the tender text and, if bids have opened, the bid amounts. Document screening runs on Groq;
            the bid-pattern screen is computed statistically.
          </p>
        </div>
        <button
          type="button"
          onClick={fillSample}
          className="font-mono text-xs uppercase tracking-wider border border-line px-3 py-2 text-ink/60 hover:text-ink hover:border-ink/40 focus-ring shrink-0"
        >
          Fill sample tender
        </button>
      </div>

      {error && (
        <div className="border border-risk-high bg-risk-high-bg text-risk-high px-4 py-3 text-sm mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Title" required>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="Supply of…" />
          </Field>
          <Field label="Tender reference">
            <input value={tenderRef} onChange={(e) => setTenderRef(e.target.value)} className="input" placeholder="2026/GEM/…" />
          </Field>
          <Field label="Buyer / department" required>
            <input required value={buyer} onChange={(e) => setBuyer(e.target.value)} className="input" placeholder="Department name" />
          </Field>
          <Field label="Category" required>
            <input required value={category} onChange={(e) => setCategory(e.target.value)} className="input" placeholder="e.g. Medical Equipment" />
          </Field>
          <Field label="Estimated contract value (₹)">
            <input
              type="number"
              value={estimatedValue}
              onChange={(e) => setEstimatedValue(e.target.value)}
              className="input font-mono"
              placeholder="9000000"
            />
          </Field>
        </div>

        <Field label="Tender text" required hint="Paste eligibility, specification, and value clauses.">
          <textarea
            required
            value={tenderText}
            onChange={(e) => setTenderText(e.target.value)}
            rows={10}
            className="input font-mono text-sm leading-relaxed"
            placeholder="Clause 4.1 Eligibility: …"
          />
        </Field>

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-ink">Bids received (optional — leave blank if bids haven&rsquo;t opened)</label>
            <button type="button" onClick={addBidRow} className="text-xs font-mono text-accent hover:underline focus-ring">
              + Add bid
            </button>
          </div>
          <div className="space-y-2">
            {bids.map((b, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={b.bidder}
                  onChange={(e) => updateBid(i, "bidder", e.target.value)}
                  placeholder="Bidder name"
                  className="input flex-1"
                />
                <input
                  type="number"
                  value={b.amount || ""}
                  onChange={(e) => updateBid(i, "amount", e.target.value)}
                  placeholder="Bid amount (₹)"
                  className="input w-48 font-mono"
                />
                {bids.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBidRow(i)}
                    className="px-3 text-ink/40 hover:text-risk-high focus-ring"
                    aria-label="Remove bid"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="bg-ink text-white px-6 py-3 font-medium hover:bg-ink/90 focus-ring">
          Run screening pipeline
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">
        {label} {required && <span className="text-risk-high">*</span>}
      </span>
      {hint && <span className="block text-xs text-ink/40 mt-0.5 mb-1.5">{hint}</span>}
      <div className={hint ? "" : "mt-1.5"}>{children}</div>
    </label>
  );
}
