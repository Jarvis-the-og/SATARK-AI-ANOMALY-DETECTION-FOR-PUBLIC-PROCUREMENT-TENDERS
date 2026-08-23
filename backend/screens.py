"""
Bid-pattern statistical screens.

These implement the standard collusion-screening statistics from the
bid-rigging detection literature (Huber & Imhof 2019; OECD Bid-Rigging
Detection List): coefficient of variation, spread, the relative distance
between the two lowest bids, and skewness. They are computed directly from
submitted bid amounts -- no ML model or training data is required, which is
why these run independently of the Groq document-screening step.

Thresholds below are illustrative, chosen to demonstrate the mechanism for
a hackathon prototype. A production system should calibrate them against
the buyer's own historical bid data per category, as the slide deck notes.
"""
from __future__ import annotations

import statistics
from typing import Optional


def coefficient_of_variation(amounts: list[float]) -> float:
    if len(amounts) < 2:
        return 0.0
    mean = statistics.mean(amounts)
    if mean == 0:
        return 0.0
    stdev = statistics.pstdev(amounts)
    return (stdev / mean) * 100


def spread(amounts: list[float]) -> float:
    if not amounts:
        return 0.0
    mean = statistics.mean(amounts)
    if mean == 0:
        return 0.0
    return ((max(amounts) - min(amounts)) / mean) * 100


def relative_distance_lowest_two(amounts: list[float]) -> Optional[float]:
    """Gap between L1 (lowest) and L2 (second lowest) bids, relative to L1.
    A very small gap is a classic signature of a designated low bidder with
    a "just under" cover bid from a coordinating partner."""
    if len(amounts) < 2:
        return None
    ordered = sorted(amounts)
    l1, l2 = ordered[0], ordered[1]
    if l1 == 0:
        return None
    return ((l2 - l1) / l1) * 100


def skewness(amounts: list[float]) -> float:
    n = len(amounts)
    if n < 3:
        return 0.0
    mean = statistics.mean(amounts)
    stdev = statistics.pstdev(amounts)
    if stdev == 0:
        return 0.0
    m3 = sum((x - mean) ** 3 for x in amounts) / n
    return m3 / (stdev ** 3)


def run_bid_screens(bids: list[dict]) -> list[dict]:
    """bids: [{"bidder": str, "amount": float}, ...] -> list of pattern flag dicts."""
    amounts = [b["amount"] for b in bids]
    flags: list[dict] = []
    if len(amounts) < 2:
        return flags

    cv = coefficient_of_variation(amounts)
    rd = relative_distance_lowest_two(amounts)
    skew = skewness(amounts)
    ordered_bids = sorted(bids, key=lambda b: b["amount"])

    # Price clustering: unusually small relative distance between L1 and L2
    if rd is not None and rd < 1.0:
        flags.append({
            "id": f"pf-rd-{ordered_bids[0]['bidder']}",
            "type": "price_clustering",
            "severity": "high",
            "metric": "Relative distance between two lowest bids",
            "value": f"{rd:.2f}%",
            "benchmark": "< 1% is flagged; competitive bidding in this category typically spreads 4-8%",
            "description": (
                f"L1 ({ordered_bids[0]['bidder']}) and L2 ({ordered_bids[1]['bidder']}) "
                f"differ by only {rd:.2f}%, tighter than independent pricing normally produces."
            ),
        })
    elif rd is not None and rd < 3.0:
        flags.append({
            "id": f"pf-rd-{ordered_bids[0]['bidder']}",
            "type": "price_clustering",
            "severity": "medium",
            "metric": "Relative distance between two lowest bids",
            "value": f"{rd:.2f}%",
            "benchmark": "1-3% is a borderline signal worth a second look",
            "description": (
                f"L1 ({ordered_bids[0]['bidder']}) and L2 ({ordered_bids[1]['bidder']}) "
                f"are close at {rd:.2f}% apart. Not conclusive on its own."
            ),
        })

    # Cover bidding: low overall CV plus a high outlier
    if len(amounts) >= 3:
        mean = statistics.mean(amounts)
        max_amount = max(amounts)
        outlier_gap = ((max_amount - mean) / mean) * 100 if mean else 0
        if cv < 15 and outlier_gap > 20:
            outlier_bidder = next(b["bidder"] for b in bids if b["amount"] == max_amount)
            flags.append({
                "id": f"pf-cover-{outlier_bidder}",
                "type": "cover_bidding",
                "severity": "medium",
                "metric": "Coefficient of variation across all bids",
                "value": f"{cv:.1f}%",
                "benchmark": "Low CV (<15%) with one bid >20% above the mean is a cover-bid indicator",
                "description": (
                    f"{outlier_bidder}'s bid sits {outlier_gap:.0f}% above the mean while the rest of the "
                    f"field is tightly clustered, a pattern consistent with a cover bid."
                ),
            })

    # Skewness: strongly positive skew with a tight low cluster
    if skew > 1.2 and cv < 20:
        flags.append({
            "id": "pf-skew",
            "type": "price_clustering",
            "severity": "low",
            "metric": "Bid distribution skewness",
            "value": f"{skew:.2f}",
            "benchmark": "> 1.2 alongside low CV suggests a tight low cluster plus high-side padding",
            "description": "The bid distribution is skewed toward a few tightly-clustered low bids with high-side outliers.",
        })

    return flags


def co_occurrence_check(buyer: str, category: str, bidder_names: list[str], historical: list[dict]) -> list[dict]:
    """Look for pairs of bidders that repeatedly alternate as winner/runner-up
    for the same buyer and category in historical award data."""
    relevant = [h for h in historical if h["buyer"] == buyer and h["category"] == category]
    if len(relevant) < 3:
        return []

    pair_counts: dict[tuple[str, str], int] = {}
    for record in relevant:
        pair = tuple(sorted([record["winner"], record["runner_up"]]))
        pair_counts[pair] = pair_counts.get(pair, 0) + 1

    flags: list[dict] = []
    bidder_set = set(bidder_names)
    for (a, b), count in pair_counts.items():
        if count >= 4 and a in bidder_set and b in bidder_set:
            flags.append({
                "id": f"pf-cooc-{a}-{b}",
                "type": "co_occurrence",
                "severity": "high",
                "metric": "L1/L2 alternation rate, same buyer and category",
                "value": f"{count} of {len(relevant)} recent tenders",
                "benchmark": "Repeated alternation between the same two firms across many tenders is a low-probability random event",
                "description": (
                    f"{a} and {b} have alternated as the top two bidders in {count} of the last "
                    f"{len(relevant)} tenders from this buyer in this category, consistent with bid rotation."
                ),
            })
    return flags
