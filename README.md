# SATARK — AI Anomaly Detection for Public Procurement Tenders

> ⚠️ **Status: Ideation Phase** — This is a proposed solution developed independently ahead of official SIH 2026 problem statements. 

## What is SATARK?

SATARK is a proposed AI-powered vigilance tool that screens public procurement tenders and bids for signs of rigging — **before contracts are awarded**, not after.

India's public procurement is roughly 30% of GDP. GeM alone transacted ₹5.03 lakh crore in FY 2025–26. Yet vigilance review today is manual, sample-based, and reactive. The July 2026 CCI penalty of ₹142 crore against HP India and its resellers for GeM bid rigging surfaced through a **leniency application** — not through any detection system.

SATARK proposes to change that.

## Core Idea

SATARK works at two points where rigging typically occurs:

**1. Pre-bid — Tender Document Screening**
- Reads tender text using NLP and flags restrictive eligibility criteria, tailored specifications, and single-brand language
- Compares cost estimates against historical awards for the same item, region, and quantity

**2. Post-bid-opening — Bid Pattern Screening**
- Detects cover bidding, bid rotation, and suspicious price clustering using statistical screens
- Maps bidder relationships using co-occurrence graphs across multiple tenders

Every flag cites its trigger (a clause or a statistic), so a vigilance officer can accept or dismiss it in seconds. SATARK scores risk — it does not declare guilt.

## Proposed Tech Stack

| Layer | Tools |
|---|---|
| Data Sources | GeM portal, Central Public Procurement Portal (CPP Portal) |
| Document Parsing | Layout-aware PDF extraction |
| NLP | Transformer-based clause classification, multilingual support |
| Statistical Screens | Coefficient of variation, bid spread, gap analysis, skewness |
| ML Models | Random Forest, gradient boosting (tender risk); graph analysis (bidder co-occurrence) |
| Backend | Python, FastAPI, PostgreSQL |
| Frontend | Next.js review dashboard |
| Deployment | Docker |

## Proposed Implementation Phases

```
Phase 1 → Post-award analytics on published tender data (no operational integration)
Phase 2 → Pre-bid advisory screen for buyer orgs and vigilance units
Phase 3 → Integrated risk scoring inside GeM and CPP Portal workflows
```

## Sample Output (Conceptual)

```
Tender 2026/GEM/1148   |   Risk Score: 82/100   |   3 Flags

[FLAG 1] Clause 4.2 demands ₹50 crore annual turnover for a ₹9 crore contract
         — exceeds CVC guidance of 2× estimated value

[FLAG 2] Two of three bids differ by 0.4%, and the same two firms have alternated
         as L1 across 11 tenders by this buyer since 2024
```

## Design Principles

- **Prioritise, don't prosecute** — output is a ranked review queue, not a verdict
- **Explainability first** — every flag includes its trigger clause or statistic
- **Auditable** — scores are logged with model version; any decision can be reviewed
- **Rule-based + ML** — CVC/OECD rule checks stay separable from pattern discovery

## Grounded In

- OECD Guidelines for Fighting Bid Rigging in Public Procurement (2025 update)
- CVC circulars on pre-qualification and transparency in tendering
- General Financial Rules 2017 and Manual for Procurement of Goods
- Academic: Huber & Imhof (2019), Garcia Rodriguez et al. (2022)
- Korea's BRIAS — operational automated bid-rigging detection since 2006

## Team

Developed by **Team ZeroBase** — B.Tech CSE students at SRMIST, as a proposed SIH 2026 Internal Hackathon submission.

---

*This project is in the ideation phase. The problem statement is self-selected pending official SIH 2026 PS release.*
