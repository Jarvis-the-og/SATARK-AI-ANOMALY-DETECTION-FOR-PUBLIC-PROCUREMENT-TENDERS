const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export type RiskBand = "high" | "medium" | "low";

export interface TenderSummary {
  id: string;
  tender_ref: string;
  title: string;
  buyer: string;
  category: string;
  estimated_value: number | null;
  risk_score: number;
  risk_band: RiskBand;
  flag_count: number;
  status: string;
  created_at: string;
}

export interface ClauseFlag {
  id: string;
  type: "restrictive_eligibility" | "tailored_spec" | "single_brand";
  severity: RiskBand;
  clause_text: string;
  trigger: string;
  explanation: string;
}

export interface PatternFlag {
  id: string;
  type: "price_clustering" | "cover_bidding" | "co_occurrence";
  severity: RiskBand;
  metric: string;
  value: string;
  benchmark: string;
  description: string;
}

export interface Bid {
  bidder: string;
  amount: number;
}

export interface TenderDetail extends TenderSummary {
  tender_text: string;
  bids: Bid[];
  doc_flags: ClauseFlag[];
  pattern_flags: PatternFlag[];
  doc_screen_error?: string | null;
  model_version: string;
}

export interface Stats {
  total: number;
  high: number;
  medium: number;
  low: number;
  avg_score: number;
}

export interface TenderCreatePayload {
  title: string;
  buyer: string;
  category: string;
  estimated_value?: number;
  tender_text: string;
  tender_ref?: string;
  bids: Bid[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${body}`);
  }
  return res.json();
}

export const api = {
  listTenders: () => request<TenderSummary[]>("/api/tenders"),
  getTender: (id: string) => request<TenderDetail>(`/api/tenders/${id}`),
  getStats: () => request<Stats>("/api/stats"),
  createTender: (payload: TenderCreatePayload) =>
    request<TenderDetail>("/api/tenders", { method: "POST", body: JSON.stringify(payload) }),
};
