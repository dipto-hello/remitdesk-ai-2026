# RemitDesk AI

**Challenge C: AI Freelance Invoice, Milestone & Cross-Border Tax Readiness Copilot**

Live Demo: `https://remitdesk-ai-2026.vercel.app`  
Repository: `https://github.com/dipto-hello/remitdesk-ai-2026`

## What It Solves
Bangladeshi freelance developers, designers, and 2–5 person studios billing US/EU clients lose money and time to unstructured WhatsApp/Slack/email deals, silent scope creep, hidden FX spreads, late Net-30 payments, and missing AD Bank Proceeds Realization Certificates (PRCs).

RemitDesk AI pairs constrained chat extraction and drafting (`src/ai/harness.ts`) with deterministic integer-unit TypeScript math (`src/engine/`, USD cents and BDT paisa — zero floating-point money math and zero LLM arithmetic).

## Features (F1–F10)
- **F1 (`/app`)**: Milestone SOW extraction with verbatim quotes, `null` alerts, and `R-01`/`R-02` citations.
- **F2 (`/app/payout`)**: Exact Net BDT & FX spread calculator (`US$2,400` Payoneer -> `BDT 272,376.00` net, `BDT 6,984.00` spread loss) + neutral Payoneer/Wise/SWIFT comparison.
- **F3 (`/app/contracts`)**: Scope creep blocker (`R-04`) preventing silent SOW edits and drafting priced Change Orders.
- **F4 (`/app/invoices`)**: Overdue human approval gate (`INV-2026-004`, `US$4,800`, 35d overdue -> `US$72.00` fee) logged to `/audit`.
- **F5 (`/app/invoices`)**: Duplicate (`R-05`) and negative amount (`R-06`) idempotency/bounds guard.
- **F6 (`/app/tax`)**: Missing PRC filter (`R-08`) and deductible expense filter (`R-09`).
- **F7 (`/admin`)**: Live approval threshold, FX cap bps, and `R-01..R-12` toggles.
- **F8 (`/audit`)**: Append-only demo audit trail + runnable `E1–E10` evaluation suite.
- **F9 (`/pitchdeck`)**: 5-year `US$100M` **Projection** table + Local, National, and Global (Philippines, Pakistan, Brazil) expansion specs.
- **F10 (`/data`)**: 7-table schema mirror, Postgres + RLS blueprint (`docs/schema.sql`), synthetic JSON export, and reset.

## Local Development & Verification
```powershell
npm install
npm test        # runs vitest run
npm run build   # runs tsc --noEmit && vite build
```

## Honest Prototype Disclaimers
- Runs in **AI Unavailable — Deterministic Fallback Mode** with zero client API keys.
- All 19 seeded records are **Synthetic Demo Data** (zero real PII, NID, TIN, or bank account numbers).
- All business and revenue forecasts are labeled **Projection**.
- Regulatory references (Bangladesh Income Tax Act 2023 and Bangladesh Bank FERA 1947 PRC/ERQ practices) are design alignment targets — **not legal, CA, or tax advice**.
- `docs/schema.sql` is a production PostgreSQL + Row-Level Security blueprint, not an active cloud database in this open browser demo.
