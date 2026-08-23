"""
Combines document flags and bid-pattern flags into a single risk score.

Kept deliberately simple and fully transparent for the prototype: each flag
contributes points by severity, capped at 100. A production version would
calibrate weights against confirmed CCI cases, per the "Strategies for
overcoming these challenges" slide (ground truth from CCI orders / CVC
findings, unsupervised anomaly detection where labels are absent). What
matters for the demo is that the score is always traceable back to the
specific flags that produced it -- never a black box.
"""
from __future__ import annotations

SEVERITY_POINTS = {"high": 22, "medium": 13, "low": 6}


def combine_score(doc_flags: list[dict], pattern_flags: list[dict]) -> tuple[int, str]:
    total = 0
    for flag in doc_flags:
        total += SEVERITY_POINTS.get(flag.get("severity", "low"), 6)
    for flag in pattern_flags:
        total += SEVERITY_POINTS.get(flag.get("severity", "low"), 6)

    score = min(total, 100)

    if score >= 60:
        band = "high"
    elif score >= 30:
        band = "medium"
    else:
        band = "low"

    return score, band
