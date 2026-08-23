"""
Document screening via Groq.

Sends the tender text to a Groq-hosted LLM and asks it to flag restrictive
eligibility criteria, tailored specifications, and single-brand language,
grounded in CVC pre-qualification guidance and the OECD Bid-Rigging
Detection List. The model returns structured JSON; this module validates
and normalises it before it reaches the API response.

This is the piece the slide deck calls "NLP: transformer-based clause
classification" -- for the prototype we use a hosted LLM with a tightly
constrained prompt instead of a fine-tuned classifier, which is the
pragmatic swap-in for a hackathon timeline. Swapping in a fine-tuned model
later only means replacing this module; the rest of the pipeline is
unaffected.
"""
from __future__ import annotations

import json
import os
from typing import Any

from groq import Groq

MODEL = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

SYSTEM_PROMPT = """You are an assistant to a government vigilance officer reviewing a tender document \
before bids open. You screen ONLY for signs the tender text itself was written to favour a single \
bidder or restrict competition, following Central Vigilance Commission (CVC) pre-qualification \
guidance and the OECD Bid-Rigging Detection List (Tender Design List).

Flag exactly three categories, and only when the text clearly supports it:
- "restrictive_eligibility": turnover, experience, or certification thresholds set far above what the \
contract value or scope would reasonably require (CVC guidance is roughly up to twice the estimated \
contract value for turnover).
- "tailored_spec": technical specifications so narrow they match one product/model rather than a \
functional requirement.
- "single_brand": clauses naming a specific brand or manufacturer with no "or equivalent" language.

For each flag, quote the exact clause text (verbatim from the input), state the concrete trigger \
(a number, ratio, or comparison -- not a vague impression), and a one-sentence explanation of why it \
restricts competition. Do not flag reasonable, proportionate requirements. If a clause is ambiguous \
or could be operationally justified, do not flag it -- the design principle of this system is to \
raise a hypothesis with evidence attached, not an accusation.

Respond with ONLY a JSON object, no other text, in this exact shape:
{"flags": [{"type": "restrictive_eligibility|tailored_spec|single_brand", "severity": "high|medium|low", \
"clause_text": "...", "trigger": "...", "explanation": "..."}]}

If no clauses warrant a flag, respond with {"flags": []}.
"""


class GroqAnalysisError(Exception):
    pass


def analyze_tender_text(tender_text: str, estimated_value: float | None) -> list[dict[str, Any]]:
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise GroqAnalysisError(
            "GROQ_API_KEY is not set. Add it to backend/.env (see .env.example) to run live document screening."
        )

    client = Groq(api_key=api_key)

    user_content = f"Estimated contract value: {estimated_value if estimated_value else 'not specified'}\n\n"
    user_content += f"Tender text:\n{tender_text}"

    try:
        completion = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
            temperature=0.1,
            response_format={"type": "json_object"},
        )
    except Exception as exc:  # network/auth/rate-limit errors from the Groq SDK
        raise GroqAnalysisError(f"Groq request failed: {exc}") from exc

    raw = completion.choices[0].message.content
    try:
        parsed = json.loads(raw)
    except (json.JSONDecodeError, TypeError) as exc:
        raise GroqAnalysisError(f"Groq returned non-JSON output: {exc}") from exc

    flags = parsed.get("flags", [])
    normalised: list[dict[str, Any]] = []
    for i, flag in enumerate(flags):
        if not isinstance(flag, dict):
            continue
        if flag.get("type") not in ("restrictive_eligibility", "tailored_spec", "single_brand"):
            continue
        normalised.append({
            "id": f"df-{i+1}",
            "type": flag.get("type"),
            "severity": flag.get("severity", "medium") if flag.get("severity") in ("high", "medium", "low") else "medium",
            "clause_text": flag.get("clause_text", "").strip(),
            "trigger": flag.get("trigger", "").strip(),
            "explanation": flag.get("explanation", "").strip(),
        })
    return normalised
