# RemitDesk AI

**Challenge C: AI Freelance Invoice, Milestone & Cross-Border Tax Readiness Copilot**

[![Live Demo](https://img.shields.io/badge/Live_Demo-remitdesk--ai--2026.vercel.app-059669?style=flat-square)](https://remitdesk-ai-2026.vercel.app)
[![CI](https://github.com/dipto-hello/remitdesk-ai-2026/actions/workflows/ci.yml/badge.svg)](https://github.com/dipto-hello/remitdesk-ai-2026/actions/workflows/ci.yml)
[![React 19](https://img.shields.io/badge/React-19-0F172A?style=flat-square)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square)](https://tailwindcss.com)
[![Vitest](https://img.shields.io/badge/Tests-Vitest_15%2F15-6E9F18?style=flat-square)](https://vitest.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate?style=flat-square)](./LICENSE)

RemitDesk AI helps Bangladeshi freelance developers, designers, and 2–5 person studios billing US and EU clients convert informal WhatsApp, Slack, or email threads into locked milestone SOWs, calculate exact Net BDT payouts after FX spreads, gate overdue late fees behind human approval, and keep remittance records PRC-ready for tax season.

Live Demo: **https://remitdesk-ai-2026.vercel.app**  
All 18 routes load directly with zero login wall. Demo edits stay local in browser storage with automatic in-memory fallback.

---

## Architecture

RemitDesk AI isolates unstructured text parsing from deterministic financial math. AI agents never guess money, compute FX rates, edit locked SOWs, or auto-send emails.

```mermaid
flowchart LR
  Chat["Client Chat\n(English / Banglish)"] --> AgentA["Agent A: Intake\n(Read-only lookupRules)"]
  AgentA --> Engine["Deterministic Engine\n(Integer Cents & Paisa)"]
  Engine --> Rules["Rules KB (R-01..R-12)\n& State Machine"]
  Rules --> Gate["Human Approval Gate\n(Explicit Click, R-07)"]
  Gate --> AgentB["Agent B: Drafter\n(Change Order / Notice)"]
  Gate --> Storage["src/lib/storage.ts\n(localStorage + Memory Fallback)"]
  Gate --> Audit["/audit Log &\nE1–E10 Eval Suite"]
  Storage -. "Production Blueprint" .-> RLS["docs/schema.sql\n(PostgreSQL + RLS)"]
```

## Feature Verification Matrix (F1–F10)

| ID | Feature | Live Route | What to Test |
|---|---|---|---|
| **F1** | Milestone SOW Extraction | [`/app`](https://remitdesk-ai-2026.vercel.app/app) | Pick "US SaaS Dashboard Redesign" and click **Extract Milestones**; test **Create Invoice Draft** `R-01` gate |
| **F2** | Net BDT & FX Calculator | [`/app/payout`](https://remitdesk-ai-2026.vercel.app/app/payout) | Load **US$2,400 Payoneer** -> `US$72` fee, `BDT 6,984` spread loss, `BDT 272,376` net + leakage bar & Wise/SWIFT table |
| **F3** | Scope Creep Blocker | [`/app/contracts`](https://remitdesk-ai-2026.vercel.app/app/contracts) | Pick "Unpriced Mobile App Add-on" -> `R-04` block, unchanged SOW total, Agent B Change Order draft |
| **F4** | Overdue Approval Gate | [`/app/invoices`](https://remitdesk-ai-2026.vercel.app/app/invoices) | Select `INV-2026-004` (`US$4,800`, 35d overdue) and approve `US$72.00` late-fee notice |
| **F5** | Duplicate & Negative Guard | [`/app/invoices`](https://remitdesk-ai-2026.vercel.app/app/invoices) | Click **Test Duplicate & Negative Amount Guard** -> `R-05` / `R-06` rejections, unchanged ledger |
| **F6** | Tax & Missing PRC Filter | [`/app/tax`](https://remitdesk-ai-2026.vercel.app/app/tax) | Toggle **Missing PRC Only** and **Deductible Expenses Only** -> live totals + `R-08` / `R-09` flags |
| **F7** | Admin Policy & Rule Toggles | [`/admin`](https://remitdesk-ai-2026.vercel.app/admin) | Edit USD cap (`2500` -> `1500`) or toggle `R-03` off and click **Save Policy**; resets cleanly |
| **F8** | 10-Case AI Self-Eval | [`/audit`](https://remitdesk-ai-2026.vercel.app/audit) | Click **Run All 10 Evaluation Cases** (`E1–E10`) incl. `R-11` injection defense & `R-12` fallback |
| **F9** | US$100M & Global Roadmap | [`/pitchdeck`](https://remitdesk-ai-2026.vercel.app/pitchdeck) | Switch 5-Year, Local, National, and Global (Philippines, Pakistan, Brazil) tabs |
| **F10** | JSON Export & Reset | [`/data`](https://remitdesk-ai-2026.vercel.app/data) | Inspect 7-table schema & `docs/schema.sql`, export synthetic JSON, or reset demo data |

## Deterministic Formulas (Integer Minor Units)

All money math runs in integer USD cents and BDT paisa (`src/engine/math.ts`):

- **Rule 1 (Net BDT & FX Spread):**
  - `rail_fee_cents = Math.round(gross_usd_cents * rail_fee_bps / 10000)`
  - `net_usd_cents = gross_usd_cents - rail_fee_cents - flat_wire_cents`
  - `effective_rate_paisa = Math.round(mid_market_paisa_per_usd * (10000 - fx_spread_bps) / 10000)`
  - `mid_market_bdt_paisa = Math.round(net_usd_cents * mid_market_paisa_per_usd / 100)`
  - `net_bdt_paisa = Math.round(net_usd_cents * effective_rate_paisa / 100)`
  - `fx_spread_loss_paisa = mid_market_bdt_paisa - net_bdt_paisa`
  - Worked example: `US$2,400.00` Payoneer (`300 bps`, `BDT 120.00/USD`, `250 bps` spread) -> `BDT 272,376.00` net, `BDT 6,984.00` spread loss, `BDT 15,624.00` total leakage (`5.43%`).
- **Rule 2 (Aging & Late Fee):**
  - `billable_days = Math.max(0, days_overdue - grace_days)`
  - `months = Math.ceil(billable_days / 30)` (when `billable_days > 0`)
  - `late_fee_cents = Math.min(Math.round(invoice_cents * monthly_rate_bps * months / 10000), Math.round(invoice_cents * max_cap_bps / 10000))`
  - Worked example: `US$4,800.00`, `35d` overdue, `5d` grace -> `US$72.00`.
- **Rule 3 (Deductible Expense):**
  - `eligible && has_proof ? Math.round(amount_paisa * business_use_bps * annual_claim_bps / 1e8) : 0`
  - Worked example: `BDT 120,000` laptop × `80%` business × `30%` annual claim = `BDT 28,800.00`.
- **Rule 4 (State Machine):**
  - Enforces `Draft -> Pending_Approval -> Issued -> Overdue -> Issued_Notice_Demo -> Paid_Pending_PRC -> Reconciled_PRC_Verified` (`Overdue -> Written_Off` only after human approval). Blocks `Draft -> Paid_Pending_PRC`, `Draft -> Written_Off`, and edits to `Reconciled_PRC_Verified` totals.

## Repository Structure

```text
.
├── .github/workflows/ci.yml   # GitHub Actions: npm ci, vitest, tsc + vite build
├── docs/schema.sql            # Production PostgreSQL + RLS blueprint (not active cloud DB)
├── public/_redirects          # SPA rewrite fallback
├── vercel.json                # Vercel SPA rewrite rules
├── src/
│   ├── ai/                    # Agent A/B deterministic fallback harness & E1–E10 eval suite
│   ├── components/            # Layout, brand mark, Badge, ErrorBoundary, LaunchKitCard
│   ├── context/               # AppContext with safe local persistence & audit logging
│   ├── data/                  # Rules KB (R-01..R-12), 19 synthetic seeds, verification snapshot
│   ├── engine/                # Pure integer math, state machine, guards, formatters, Vitest suite
│   ├── lib/storage.ts         # Safe localStorage wrapper with in-memory fallback
│   └── pages/                 # 18 public routes + catch-all 404
├── LICENSE                    # MIT License
└── README.md
```

## Local Setup & Verification

```bash
npm install
npm run dev      # Start Vite dev server
npm test         # Run Vitest unit suite (15 tests)
npm run build    # TypeScript check + Vite production bundle
```

## Prototype Disclaimers

- **AI Mode:** Runs with zero client API keys in transparent **AI Unavailable — Deterministic Fallback Mode**.
- **Data:** All 19 seeded records are **Synthetic Demo Data** with zero real PII, NID, TIN, or bank numbers.
- **Forecasts:** All business, unit-economics, and revenue figures are labeled **Projection**.
- **Regulatory:** References to Bangladesh Income Tax Act 2023 and Bangladesh Bank FERA 1947 PRC/ERQ practices are design alignment targets, **not legal, CA, or tax advice**.
- **Database:** `docs/schema.sql` is a production PostgreSQL + Row-Level Security blueprint, not an active cloud database in this open browser demo.
