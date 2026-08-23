from __future__ import annotations

import json
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from groq_service import GroqAnalysisError, analyze_tender_text
from scoring import combine_score
from screens import co_occurrence_check, run_bid_screens

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

DATA_DIR = Path(__file__).parent / "data"
MODEL_VERSION = "satark-doc-v0.1-groq-llama3.3-70b + satark-screen-v0.1"

app = FastAPI(title="SATARK API", description="AI anomaly detection for public procurement tenders")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- in-memory store, seeded from the bundled sample data -------------------
# A prototype-scale store. Swap for PostgreSQL (as in the architecture slide)
# by replacing this dict with a repository layer; every function below only
# touches TENDERS and HISTORICAL_AWARDS, so the swap is contained here.
TENDERS: dict[str, dict] = {}
HISTORICAL_AWARDS: list[dict] = []


def _load_seed_data() -> None:
    with open(DATA_DIR / "sample_tenders.json") as f:
        for tender in json.load(f):
            TENDERS[tender["id"]] = tender
    with open(DATA_DIR / "historical_awards.json") as f:
        HISTORICAL_AWARDS.extend(json.load(f))


_load_seed_data()


# --- schemas ------------------------------------------------------------
class BidIn(BaseModel):
    bidder: str
    amount: float


class TenderCreate(BaseModel):
    title: str
    buyer: str
    category: str
    estimated_value: Optional[float] = None
    tender_text: str
    tender_ref: Optional[str] = None
    bids: list[BidIn] = Field(default_factory=list)


class TenderSummary(BaseModel):
    id: str
    tender_ref: str
    title: str
    buyer: str
    category: str
    estimated_value: Optional[float]
    risk_score: int
    risk_band: str
    flag_count: int
    status: str
    created_at: str


def _to_summary(t: dict) -> dict:
    return {
        "id": t["id"],
        "tender_ref": t["tender_ref"],
        "title": t["title"],
        "buyer": t["buyer"],
        "category": t["category"],
        "estimated_value": t.get("estimated_value"),
        "risk_score": t["risk_score"],
        "risk_band": t["risk_band"],
        "flag_count": len(t.get("doc_flags", [])) + len(t.get("pattern_flags", [])),
        "status": t["status"],
        "created_at": t["created_at"],
    }


# --- endpoints ------------------------------------------------------------
@app.get("/api/health")
def health():
    return {"status": "ok", "groq_configured": bool(os.environ.get("GROQ_API_KEY"))}


@app.get("/api/tenders")
def list_tenders():
    tenders = sorted(TENDERS.values(), key=lambda t: t["risk_score"], reverse=True)
    return [_to_summary(t) for t in tenders]


@app.get("/api/tenders/{tender_id}")
def get_tender(tender_id: str):
    tender = TENDERS.get(tender_id)
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")
    return tender


@app.post("/api/tenders", status_code=201)
def create_tender(payload: TenderCreate):
    tender_id = f"t-{uuid.uuid4().hex[:8]}"
    bids = [b.model_dump() for b in payload.bids]

    # 1. Document screen (Groq). If the key isn't configured or the call
    #    fails, we don't fail the whole pipeline -- the pattern screen still
    #    runs, and the document step is reported as skipped with a reason.
    doc_flags: list[dict] = []
    doc_error: Optional[str] = None
    try:
        doc_flags = analyze_tender_text(payload.tender_text, payload.estimated_value)
    except GroqAnalysisError as exc:
        doc_error = str(exc)

    # 2. Pattern screen (pure statistics, always runs if bids were given)
    pattern_flags = run_bid_screens(bids) if bids else []
    if bids:
        bidder_names = [b["bidder"] for b in bids]
        pattern_flags += co_occurrence_check(payload.buyer, payload.category, bidder_names, HISTORICAL_AWARDS)

    # 3. Score
    score, band = combine_score(doc_flags, pattern_flags)

    tender = {
        "id": tender_id,
        "tender_ref": payload.tender_ref or tender_id.upper(),
        "title": payload.title,
        "buyer": payload.buyer,
        "category": payload.category,
        "estimated_value": payload.estimated_value,
        "tender_text": payload.tender_text,
        "bids": bids,
        "doc_flags": doc_flags,
        "pattern_flags": pattern_flags,
        "doc_screen_error": doc_error,
        "risk_score": score,
        "risk_band": band,
        "status": "screened",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "model_version": MODEL_VERSION,
    }
    TENDERS[tender_id] = tender
    return tender


@app.get("/api/stats")
def stats():
    tenders = list(TENDERS.values())
    if not tenders:
        return {"total": 0, "high": 0, "medium": 0, "low": 0, "avg_score": 0}
    return {
        "total": len(tenders),
        "high": sum(1 for t in tenders if t["risk_band"] == "high"),
        "medium": sum(1 for t in tenders if t["risk_band"] == "medium"),
        "low": sum(1 for t in tenders if t["risk_band"] == "low"),
        "avg_score": round(sum(t["risk_score"] for t in tenders) / len(tenders), 1),
    }
