import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  FileWarning,
  Landmark,
  Lock,
  MessageSquareText,
  ShieldAlert,
} from 'lucide-react';
import { FallbackModeBadge, ProjectionBadge, SyntheticDemoBadge } from '../components/Badge';
import { LaunchKitCard } from '../components/LaunchKitCard';
import { formatBdtPaisa, formatBps, formatRatePaisa, formatUsdCents } from '../engine/format';
import { calculatePayout, compareRails } from '../engine/math';

export function LandingPage() {
  const payoneer = calculatePayout({
    gross_usd_cents: 240000,
    rail_fee_bps: 300,
    flat_wire_cents: 0,
    mid_market_paisa_per_usd: 12000,
    fx_spread_bps: 250,
  });
  const rails = compareRails(240000, 12000);
  const wiseRow = rails.find((r) => r.rail === 'Wise');
  const wiseSavingsPaisa =
    payoneer.ok && wiseRow ? wiseRow.result.net_bdt_paisa - payoneer.net_bdt_paisa : 0;

  return (
    <div className="space-y-12">
      {/* Asymmetric 2-column Hero over subtle ledger grid */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white bg-ledger-grid px-6 py-10 sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-white/90 to-emerald-50/50"
        />

        <div className="relative grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left copy column — no eyebrow pill stack above H1 */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#0F172A] leading-[1.08]">
              Stop losing 5%+ to hidden FX spreads, silent scope creep, and missing PRCs.
            </h1>

            <p className="text-base sm:text-[17px] text-slate-600 max-w-[58ch] leading-relaxed">
              Built for Bangladeshi freelancers and 2–5 person studios billing US/EU clients. Convert informal chats into locked milestone SOWs, compute exact integer-unit Net BDT payouts, gate overdue late fees behind human approval, and keep every remittance PRC-ready.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#059669] text-white font-semibold text-sm hover:bg-emerald-700 transition-colors shadow-sm"
              >
                Open Live Workspace (F1–F6)
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0F172A] text-white font-semibold text-sm hover:bg-slate-800 transition-colors"
              >
                Test F1–F10 Checklist
              </Link>
              <Link
                to="/app/payout"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white text-[#0F172A] font-semibold text-sm hover:bg-slate-50 transition-colors"
              >
                <Calculator className="w-4 h-4 text-[#059669]" />
                Try US$2,400 FX Calculator
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <SyntheticDemoBadge />
              <FallbackModeBadge />
            </div>
          </div>

          {/* Right column: Live deterministic Payout Statement Artifact */}
          <div className="lg:col-span-5">
            {payoneer.ok && (
              <div className="panel-elevated rounded-2xl overflow-hidden">
                <div className="bg-[#0F172A] text-white px-5 py-3.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-emerald-300">Worked Payout Statement</p>
                    <p className="text-sm font-bold tracking-tight mt-0.5">
                      US$2,400 Payoneer &rarr; BDT
                    </p>
                  </div>
                  <span className="text-[11px] font-mono bg-white/10 text-slate-100 px-2 py-1 rounded">
                    INT MATH
                  </span>
                </div>

                <div className="p-5 space-y-3 text-sm tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Gross Invoice</span>
                    <span className="font-semibold text-[#0F172A]">
                      {formatUsdCents(payoneer.gross_usd_cents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Payoneer Fee (3.00%)</span>
                    <span className="font-medium text-[#D97706]">
                      -{formatUsdCents(payoneer.rail_fee_cents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Effective FX Rate</span>
                    <span className="font-mono text-xs font-semibold text-slate-800">
                      {formatRatePaisa(payoneer.effective_rate_paisa)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">FX Spread Loss (2.50%)</span>
                    <span className="font-semibold text-[#DC2626]">
                      -{formatBdtPaisa(payoneer.fx_spread_loss_paisa)}
                    </span>
                  </div>

                  <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500">Net BDT Credit (Projection)</p>
                      <p className="text-xl font-extrabold text-[#059669]">
                        {formatBdtPaisa(payoneer.net_bdt_paisa)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Total Leakage</p>
                      <p className="text-sm font-bold text-[#DC2626]">
                        {formatBps(payoneer.total_leakage_bps)}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="text-emerald-900 font-medium">
                      Wise saves <strong className="font-bold">+{formatBdtPaisa(wiseSavingsPaisa)}</strong>
                    </span>
                    <Link
                      to="/app/payout"
                      className="font-semibold text-[#047857] hover:underline whitespace-nowrap"
                    >
                      Compare rails &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Hairline-divided Key Metrics Strip */}
      <section className="panel rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Illustrative Monthly FX Loss</p>
          <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#DC2626] mt-1">
            BDT 12k–30k
          </p>
          <p className="text-xs text-slate-500 mt-1">On US$3,000 billings (estimate)</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Worked Payoneer Example (F2)</p>
          <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#0F172A] mt-1">
            BDT 272,376.00
          </p>
          <p className="text-xs text-slate-500 mt-1">5.43% total leakage vs gross</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Admin Prep Target</p>
          <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#059669] mt-1">
            &lt;35 min/mo
          </p>
          <p className="text-xs text-slate-500 mt-1">Down from 4.5 hrs (not measured)</p>
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">Year 5 Revenue Target</p>
            <ProjectionBadge />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#0F172A] mt-1">
            US$100M/yr
          </p>
          <p className="text-xs text-slate-500 mt-1">Bangladesh &rarr; Global (3 countries)</p>
        </div>
      </section>

      {/* Connected 5-step Deal-to-Tax Workflow */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#0F172A]">
              Deal-to-Tax Workflow
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Every stage enforces deterministic rules (R-01 to R-12) before state changes.
            </p>
          </div>
          <Link to="/architecture" className="text-sm font-semibold text-[#059669] hover:underline">
            View Architecture Diagram &rarr;
          </Link>
        </div>

        <div className="panel rounded-2xl overflow-hidden grid sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {[
            {
              step: '1',
              title: 'Chat Intake',
              desc: 'Parse English/Banglish threads into milestone cards with quotes & null alerts (R-01/R-02).',
              icon: MessageSquareText,
              to: '/app',
            },
            {
              step: '2',
              title: 'Scope Lock',
              desc: 'Block silent scope creep ("free iOS + dark mode") and draft Change Orders (R-04).',
              icon: Lock,
              to: '/app/contracts',
            },
            {
              step: '3',
              title: 'Invoice & Gate',
              desc: 'Enforce idempotency (R-05), bounds (R-06), and human approval on late fees (R-07).',
              icon: FileWarning,
              to: '/app/invoices',
            },
            {
              step: '4',
              title: 'Rail & Net BDT',
              desc: 'Exact integer Payoneer vs. Wise vs. SWIFT FX leakage breakdown (R-03).',
              icon: Calculator,
              to: '/app/payout',
            },
            {
              step: '5',
              title: 'PRC & Tax Pack',
              desc: 'Flag missing PRCs and compute deductible expenses with proof rules (R-08/R-09).',
              icon: Landmark,
              to: '/app/tax',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.step}
                to={item.to}
                className="group p-5 hover:bg-emerald-50/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-emerald-100 text-[#0F172A] group-hover:text-[#047857] flex items-center justify-center transition-colors">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-400">
                      {item.step}/5
                    </span>
                  </div>
                  <h3 className="font-bold text-[#0F172A] text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
                <span className="text-xs font-semibold text-[#059669] mt-4 inline-flex items-center gap-1">
                  Open <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why AI + Deterministic Math vs Honest Boundaries */}
      <section className="grid md:grid-cols-2 gap-6">
        <div className="panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#059669]" />
            <h2 className="text-lg font-bold text-[#0F172A]">Why AI + Deterministic TS Math</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed max-w-[65ch]">
            Informal English/Banglish client threads carry implicit deliverables, missing currencies/dates, and casual add-ons like <em>&ldquo;add dark mode and iOS&rdquo;</em>. Static forms cannot interpret unstructured chats or check requests against locked SOWs.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed max-w-[65ch]">
            RemitDesk AI pairs constrained extraction and drafting (<strong>Agent A &amp; Agent B</strong>) with pure integer-unit TypeScript math (USD cents and BDT paisa) so AI <strong>never guesses</strong> money, FX spreads, late fees, or tax deductions.
          </p>
        </div>

        <div className="panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#D97706]" />
            <h2 className="text-lg font-bold text-[#0F172A]">Honest Prototype Boundaries</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>Runs with zero client API keys in transparent <strong>Deterministic Fallback Mode</strong>.</li>
            <li>All 19 seeded records are fictional <strong>Synthetic Demo Data</strong> (zero real PII/NID/TIN).</li>
            <li>Regulatory references (Income Tax Act 2023, FERA 1947 PRC/ERQ) are design targets, <strong>not legal or CA advice</strong>.</li>
            <li>Every route loads directly without login walls; edits stay local with in-memory fallback.</li>
          </ul>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold">
            <Link to="/audit" className="text-[#059669] hover:underline">Run 10-Case Eval Suite &rarr;</Link>
            <Link to="/security" className="text-[#059669] hover:underline">Security &amp; Responsible AI &rarr;</Link>
          </div>
        </div>
      </section>

      <LaunchKitCard />
    </div>
  );
}
