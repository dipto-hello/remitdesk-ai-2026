import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, UserCheck } from 'lucide-react';
import { Badge, SyntheticDemoBadge } from '../components/Badge';
import { useApp } from '../context/AppContext';

const JOURNEY_STEPS = [
  { step: '1', label: 'Extract Milestones (F1)', to: '/app', detail: 'Parse "US SaaS Dashboard Redesign" into cards, quotes & null alerts.' },
  { step: '2', label: 'Calculate Net BDT & FX (F2)', to: '/app/payout', detail: 'Run US$2,400 Payoneer math -> BDT 272,376 net & rail comparison.' },
  { step: '3', label: 'Block Scope Creep (F3)', to: '/app/contracts', detail: 'Test "Unpriced Mobile App Add-on" -> R-04 block + CO draft.' },
  { step: '4', label: 'Approve Overdue Notice & Guards (F4/F5)', to: '/app/invoices', detail: 'Approve INV-2026-004 (US$72.00 fee) & run duplicate/negative guards.' },
  { step: '5', label: 'Filter Missing PRCs & Tax Deductions (F6)', to: '/app/tax', detail: 'Check Income Tax Act 2023 alignment target & deductible totals.' },
];

export function DemoUserPage() {
  const { state, resetDemoData } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            1-Click Demo User Tour
          </h1>
          <p className="text-sm text-slate-600">
            Walk through the complete freelance studio workflow without any login wall. Current state holds{' '}
            <strong>{state.contracts.length}</strong> contracts, <strong>{state.invoices.length}</strong> invoices,{' '}
            <strong>{state.remittance_payouts.length}</strong> payouts, and <strong>{state.tax_expenses.length}</strong> expenses.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="emerald">
              <UserCheck className="w-3.5 h-3.5" />
              Freelancer / Studio User Journey
            </Badge>
            <SyntheticDemoBadge />
          </div>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-[#0F172A] hover:bg-slate-50"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Demo Data
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {JOURNEY_STEPS.map((s) => (
          <Link
            key={s.step}
            to={s.to}
            className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-[#059669] hover:shadow-sm transition-all flex flex-col justify-between"
          >
            <div>
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 text-[#059669] font-mono text-xs font-bold mb-3">
                {s.step}
              </span>
              <h2 className="font-bold text-[#0F172A] text-sm">{s.label}</h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{s.detail}</p>
            </div>
            <span className="text-xs font-semibold text-[#059669] mt-4 inline-flex items-center gap-1">
              Launch step <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        ))}

        <Link
          to="/audit"
          className="bg-[#0F172A] text-white rounded-2xl p-5 hover:bg-slate-800 transition-colors flex flex-col justify-between"
        >
          <div>
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold mb-3">
              6
            </span>
            <h2 className="font-bold text-sm">Inspect Audit Log &amp; Run E1–E10</h2>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Verify every logged action and run the 10-case AI evaluation suite live in one click.
            </p>
          </div>
          <span className="text-xs font-semibold text-emerald-300 mt-4 inline-flex items-center gap-1">
            Open /audit <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>
    </div>
  );
}
