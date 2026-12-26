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
import { Badge, FallbackModeBadge, ProjectionBadge, SyntheticDemoBadge } from '../components/Badge';
import { LaunchKitCard } from '../components/LaunchKitCard';

export function LandingPage() {
  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs">
        <div className="flex flex-wrap gap-2 mb-5">
          <Badge tone="emerald">Challenge C — Live Demo</Badge>
          <SyntheticDemoBadge />
          <FallbackModeBadge />
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] max-w-4xl leading-[1.12]">
          Stop losing 5%+ to hidden FX spreads, silent scope creep, and missing PRCs.
        </h1>
        <p className="text-base sm:text-lg text-slate-600 mt-4 max-w-3xl leading-relaxed">
          RemitDesk AI helps Bangladeshi freelance developers, designers, and 2–5 person studios billing US/EU clients turn messy chats into locked milestone SOWs, calculate exact integer-unit Net BDT payouts, gate overdue late fees behind human approval, and stay PRC-ready for tax season.
        </p>

        <div className="flex flex-wrap gap-3 mt-7">
          <Link
            to="/app"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#059669] text-white font-semibold text-sm hover:bg-emerald-700 transition-colors"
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

        {/* Highlight KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500 font-medium">Illustrative Monthly FX Loss</p>
            <p className="text-lg sm:text-xl font-bold tabular-nums text-[#DC2626] mt-1">
              BDT 12k–30k
            </p>
            <p className="text-[11px] text-slate-500 mt-1">On US$3,000 billings (estimate)</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500 font-medium">Worked Payoneer Example (F2)</p>
            <p className="text-lg sm:text-xl font-bold tabular-nums text-[#0F172A] mt-1">
              BDT 272,376.00
            </p>
            <p className="text-[11px] text-slate-500 mt-1">5.43% total leakage vs gross</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500 font-medium">Admin Prep Target</p>
            <p className="text-lg sm:text-xl font-bold tabular-nums text-[#059669] mt-1">
              &lt;35 min/mo
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Down from 4.5 hrs (not measured)</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-500 font-medium">Year 5 Revenue Target</p>
              <ProjectionBadge />
            </div>
            <p className="text-lg sm:text-xl font-bold tabular-nums text-[#0F172A] mt-1">
              US$100M/yr
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Bangladesh &rarr; Global (3 countries)</p>
          </div>
        </div>
      </section>

      {/* Workflow pipeline */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#0F172A]">End-to-End RemitDesk Workflow</h2>
          <Link to="/architecture" className="text-sm font-medium text-[#059669] hover:underline">
            View Architecture Diagram &rarr;
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              step: '1',
              title: 'Chat Intake',
              desc: 'Parse messy English/Banglish threads into milestone cards with quotes & null alerts (R-01/R-02).',
              icon: MessageSquareText,
              to: '/app',
            },
            {
              step: '2',
              title: 'Scope Lock',
              desc: 'Block silent scope creep ("free iOS + dark mode") and draft priced Change Orders (R-04).',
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
              desc: 'Integer-unit Payoneer vs. Wise vs. SWIFT FX leakage breakdown (R-03).',
              icon: Calculator,
              to: '/app/payout',
            },
            {
              step: '5',
              title: 'PRC & Tax Pack',
              desc: 'Flag missing PRCs ("Tax Audit Risk — PRC Pending") and compute deductible expenses (R-08/R-09).',
              icon: Landmark,
              to: '/app/tax',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.step}
                to={item.to}
                className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-[#059669] hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-8 h-8 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-400">
                      0{item.step}
                    </span>
                  </div>
                  <h3 className="font-semibold text-[#0F172A] text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
                <span className="text-xs font-medium text-[#059669] mt-4 inline-flex items-center gap-1">
                  Open step <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why AI + Deterministic Math */}
      <section className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-5 h-5 text-[#059669]" />
            <h2 className="text-lg font-bold text-[#0F172A]">Why AI + Deterministic TS Math</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Informal English/Banglish client threads contain implicit deliverables, missing currencies/dates, and casual add-ons like <em>&ldquo;add dark mode and iOS&rdquo;</em>. Static forms cannot interpret unstructured chats or compare requests against locked SOWs.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed mt-3">
            RemitDesk AI pairs constrained extraction and drafting (<strong>Agent A &amp; Agent B</strong>) with pure integer-unit TypeScript math (USD cents and BDT paisa) so AI <strong>never guesses</strong> money, FX spreads, late fees, or tax deductions.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="w-5 h-5 text-[#D97706]" />
            <h2 className="text-lg font-bold text-[#0F172A]">Honest Prototype Boundaries</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>• Runs with zero client API keys in transparent <strong>Deterministic Fallback Mode</strong>.</li>
            <li>• All 19 seeded records are fictional <strong>Synthetic Demo Data</strong> (zero real PII/NID/TIN).</li>
            <li>• Regulatory references (Income Tax Act 2023, FERA 1947 PRC/ERQ) are design alignment targets, <strong>not legal or CA advice</strong>.</li>
            <li>• Every route loads directly without login walls; demo edits persist safely in local browser storage with in-memory fallback.</li>
          </ul>
          <div className="flex flex-wrap gap-3 mt-4 text-xs font-medium">
            <Link to="/audit" className="text-[#059669] hover:underline">Run 10-Case Eval Suite &rarr;</Link>
            <Link to="/security" className="text-[#059669] hover:underline">Read Security &amp; Responsible AI &rarr;</Link>
          </div>
        </div>
      </section>

      {/* Launch & Marketing Kit */}
      <LaunchKitCard />
    </div>
  );
}
