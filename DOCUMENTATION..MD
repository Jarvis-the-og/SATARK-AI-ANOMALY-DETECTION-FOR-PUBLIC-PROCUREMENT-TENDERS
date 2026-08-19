# SATARK — Project Documentation

**Version:** 0.1 (Ideation)
**Status:** Proposed Solution — Pre-development
**Event:** Smart India Hackathon 2026 Internal Hackathon (SIH 2026)
**Team:** ZeroBase | SRMIST

---

> This document describes SATARK as a proposed system. No code, database, or infrastructure exists yet. All architecture, flows, and outputs described here are design-level proposals intended to guide future development.

---

## Table of Contents

1. [Problem Context](#1-problem-context)
2. [Proposed Solution Overview](#2-proposed-solution-overview)
3. [System Architecture (Proposed)](#3-system-architecture-proposed)
4. [Screening Methodology](#4-screening-methodology)
5. [Feasibility Analysis](#5-feasibility-analysis)
6. [Risks and Mitigations](#6-risks-and-mitigations)
7. [Impact and Benefits](#7-impact-and-benefits)
8. [References and Prior Work](#8-references-and-prior-work)
9. [Roadmap](#9-roadmap)

---

## 1. Problem Context

### Scale of Public Procurement in India

Public procurement constitutes approximately **30% of India's GDP**. The Government e-Marketplace (GeM) alone recorded transactions worth **₹5.03 lakh crore in FY 2025–26**, making it one of the largest procurement platforms in the world.

### The Rigging Problem

Bid rigging in public procurement typically occurs at two stages:

**Stage 1 — Tender Design:**
Tenders are written to favour a predetermined vendor through restrictive eligibility criteria (unreasonably high turnover requirements, brand-specific specifications, narrow timelines). The competition is eliminated before bids are even invited.

**Stage 2 — Bid Coordination:**
Competing firms coordinate in advance. Some submit artificially high "cover bids" to make the cartel's chosen winner appear competitive. This keeps prices high while maintaining the appearance of a fair auction.

### Why Current Systems Fall Short

The July 2026 CCI case against HP India and its resellers — penalised ₹142.37 crore for GeM bid rigging — is instructive. The cartel was exposed through a **leniency application**, not through any detection system. This reflects a systemic gap:

- Vigilance review is **manual and sample-based** — most tenders are never reviewed
- Review happens **after contract award**, when corrections are expensive or impossible
- Officers work from scattered checklists with no automated support
- Statistical signals (like 11 consecutive bid rotations) are invisible without aggregated data

---

## 2. Proposed Solution Overview

SATARK (the name is a working title) proposes an automated screening layer that operates at **both rigging stages**:

### Pre-bid Tender Screen

Reads each tender document before bids are invited and flags:
- Eligibility criteria disproportionate to contract size (benchmarked against CVC guidance)
- Technical specifications that appear tailored to a single brand or vendor
- Single-brand language or supplier-specific clauses
- Cost estimates that deviate significantly from historical awards for similar items

### Post-bid-opening Pattern Screen

After bids are opened, analyses bid data and flags:
- Cover bidding (bids clustered just above the lowest bid)
- Bid rotation (the same firms alternating as L1 across multiple tenders by the same buyer)
- Suspicious price clustering (coefficient of variation, gap between two lowest bids)
- Bidder co-occurrence patterns across historical tenders

### Output Philosophy

SATARK produces a **prioritised review queue**, not a list of accused firms. Every flag includes:
- The clause text or statistic that triggered it
- The benchmark it was measured against (CVC rule, historical average, etc.)
- A risk score (not a binary pass/fail)

A vigilance officer reviews flagged items and makes the final decision. Scores are logged with model version for auditability.

---

## 3. System Architecture (Proposed)

The following describes the conceptual pipeline. This is a design proposal — no implementation exists.

```
┌─────────────────────────────────────────────────────────┐
│                     DATA INGESTION                      │
│  GeM portal bulk data  │  CPP Portal tender records     │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│                    PARSE & EXTRACT                      │
│  Layout-aware PDF parsing                               │
│  Extracts: eligibility, specs, value, timeline, vendor  │
└────────────────────────┬────────────────────────────────┘
                         │
              ┌──────────┴──────────┐
              │                     │
┌─────────────▼──────┐   ┌──────────▼──────────────────┐
│  DOCUMENT SCREEN   │   │      PATTERN SCREEN          │
│                    │   │                              │
│  NLP clause        │   │  Bid statistics:             │
│  classification    │   │  - Coefficient of variation  │
│  Multilingual      │   │  - Bid gap analysis          │
│  support           │   │  - Price spread / skewness   │
│                    │   │                              │
│  Flags:            │   │  Graph analysis:             │
│  - Restrictive     │   │  - Bidder co-occurrence      │
│    eligibility     │   │  - L1 rotation patterns      │
│  - Tailored specs  │   │  - Network clustering        │
│  - Single-brand    │   │                              │
│    language        │   │  Models:                     │
│                    │   │  - Random Forest             │
│                    │   │  - Gradient Boosting         │
└─────────────┬──────┘   └──────────┬──────────────────┘
              │                     │
┌─────────────▼─────────────────────▼──────────────────┐
│                  SCORE & EXPLAIN                      │
│  Combine document and pattern signals                 │
│  Assign risk score (0–100)                           │
│  Attach trigger evidence to every flag                │
│  Log model version + timestamp                        │
└────────────────────────┬──────────────────────────────┘
                         │
┌────────────────────────▼──────────────────────────────┐
│              REVIEW DASHBOARD (Next.js)               │
│  Ranked queue of flagged tenders                      │
│  Officer actions: accept flag / dismiss with reason   │
│  Dismissed reasons feed back to reduce false flags    │
└───────────────────────────────────────────────────────┘
```

### Proposed Stack

| Component | Technology |
|---|---|
| Backend API | Python, FastAPI |
| Database | PostgreSQL |
| NLP Models | Transformer-based (multilingual) |
| ML Models | Scikit-learn (RF, GBM), NetworkX (graph) |
| PDF Parsing | Layout-aware extraction library (TBD) |
| Frontend Dashboard | Next.js |
| Deployment | Docker |
| Data Sources | GeM bulk data, CPP Portal APIs |

---

## 4. Screening Methodology

### Document Screening — NLP

**Goal:** Classify tender clauses as potentially restrictive or neutral.

Proposed approach:
- Fine-tune a multilingual transformer model on clause-level classification
- Training signal: CVC findings, CCI orders, manually labelled clause examples
- Handle regional language tender text (Hindi, Tamil, etc.)

Key flags targeted:
- Turnover/net worth requirements exceeding 2× the estimated contract value (per CVC guidance)
- Specifications referencing a single brand or exact product model
- Timeline set too short for any new entrant to prepare a competitive bid

### Bid Pattern Screening — Statistics

Well-validated screens from academic literature and international enforcement bodies:

| Screen | What It Detects |
|---|---|
| Coefficient of Variation (CV) | Low CV across bids indicates coordination |
| Relative Distance (RD) | Gap between winning bid and next-lowest, normalised |
| Bid Gap | Unusually small difference between first and second lowest |
| Skewness | Distributional asymmetry inconsistent with competitive bidding |
| Cover Bid Clustering | Multiple bids within a narrow band just above the lowest |

These screens are validated on Swiss, Japanese, Italian, Brazilian, and Korean procurement datasets.

### Bidder Co-occurrence Graph

- Nodes: firms
- Edges: firms that bid together on the same tender
- Weighted by frequency and recency
- Community detection identifies groups of firms that repeatedly appear together across multiple tenders by the same buyer

Flagging logic: if the same cluster of firms has alternated as L1 (lowest bidder) across N tenders by the same buyer, this is surfaced as a rotation signal.

---

## 5. Feasibility Analysis

### Data Availability

- Tender documents and award data on GeM and CPP Portal are publicly available in bulk — no special access is required for the prototype
- Historical award data enables benchmarking cost estimates and building co-occurrence graphs

### Methodological Validation

- Statistical screens are well-established and peer-reviewed (see References)
- Korea's BRIAS has operated automated bid-rigging detection since 2006, demonstrating operational feasibility
- CVC and OECD already publish the rule set that the document screen automates — SATARK is not inventing new criteria, only applying existing ones consistently

### Prototype Scope

For SIH 2026, the proposed prototype would:
- Cover one procurement category (e.g., IT hardware on GeM)
- Cover one buyer organisation
- Evaluate flags against published CCI orders as ground truth

---

## 6. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Scarce labelled training data (few confirmed collusion cases) | Model accuracy | Use CCI orders and CVC findings as ground truth; apply unsupervised anomaly detection where labels are absent |
| Concentrated markets that look collusive but aren't | False positives | Report risk score with contributing factors, never a binary accusation; let buyers submit written justifications |
| False accusation damaging a legitimate firm | Reputational / legal | Every flag must cite its trigger clause or statistic; officers retain final authority |
| Wide variation in tender document formats and languages | Parsing accuracy | Layout-aware extraction + multilingual NLP; rule-based fallback for structured fields |
| Restrictive criteria that are technically justified | False positives | Context-aware classification; officer dismissals with reasons train the model to reduce repeat flags |

---

## 7. Impact and Benefits

### Scale of Opportunity

| Metric | Value |
|---|---|
| Public procurement share of GDP | ~30% |
| GeM transactions FY 2025–26 | ₹5.03 lakh crore |
| Potential savings (OECD estimate) | 20%+ price reduction if bid rigging is eliminated |

### Beneficiaries

**Procurement and vigilance officers:** Every tender screened automatically. Ranked queue replaces manual sample-based review.

**CCI and CVC:** Earlier, better-evidenced leads — not dependent on leniency applications filed years after the fact.

**MSMEs and first-time bidders:** Restrictive eligibility criteria surfaced before bidding closes, protecting genuine competition. Directly supports GeM's MSE mandate.

**Taxpayers:** Rigged tenders caught at the drafting stage, before public money is committed.

### What Success Looks Like

- Rigged tenders corrected at drafting stage instead of litigated after award
- Vigilance review moves from a sample to complete coverage with prioritisation
- Every flag carries its trigger, enabling officers to act in seconds
- Fewer cases reaching CCI because problems are caught upstream

---

## 8. References and Prior Work

### Policy and Regulatory

- OECD Guidelines for Fighting Bid Rigging in Public Procurement, 2025 update — Bid-Rigging Detection List and Tender Design List. [oecd.org](https://oecd.org)
- CCI orders of 13 July 2026 — HP India and resellers, ₹142.37 crore penalty for GeM bid rigging. [cci.gov.in](https://cci.gov.in)
- CVC circulars on pre-qualification criteria, generic specifications and transparency in tendering. [cvc.gov.in](https://cvc.gov.in)
- General Financial Rules 2017 and Manual for Procurement of Goods
- GeM and CPP Portal published data. [gem.gov.in](https://gem.gov.in) | [eprocure.gov.in](https://eprocure.gov.in)

### Academic

- Huber, M. & Imhof, D. (2019). Machine Learning with Screens for Detecting Bid-Rigging Cartels. *International Journal of Industrial Organization.*
- Garcia Rodriguez et al. (2022). Collusion Detection in Public Procurement Auctions with Machine Learning Algorithms. *Automation in Construction.*
- Wallimann, Imhof & Huber (2022). A Machine Learning Approach for Flagging Incomplete Bid-Rigging Cartels. *Computational Economics.*

### Systems

- Korean Fair Trade Commission — Bid-Rigging Indicator Analysis System (BRIAS), operational since 2006
- Open Contracting Partnership — Red Flags in Public Procurement: a guide to using data to detect collusion

### Gap This Proposal Fills

Existing e-procurement portals (GeM, CPP Portal) enforce **process compliance** but do not analyse whether tender text itself restricts competition. Academic screening work analyses bid data alone — it does not read the tender document, where rigging often begins. SATARK proposes combining both.

---

## 9. Roadmap

### Phase 1 — Post-award Analytics (Prototype Target for SIH 2026)

- Ingest and parse historical tender and award data from GeM for one category
- Implement statistical bid screens on historical data
- Validate flags against published CCI orders
- Build basic review dashboard for officers
- No live operational integration

### Phase 2 — Pre-bid Advisory Screen

- Deploy document NLP screen on new tenders before bids are invited
- Integrate with buyer organisations and vigilance units
- Feedback loop: officer dismissal reasons reduce false flags

### Phase 3 — Portal Integration

- Integrated risk scoring inside GeM and CPP Portal workflows
- Flags surfaced to buyers at the point of tender creation
- Full audit trail per tender per model version

---

*This documentation reflects the ideation-phase design of SATARK as proposed for SIH 2026. All figures, architectures, and flows are proposals subject to revision during development.*
