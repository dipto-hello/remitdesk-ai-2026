import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { Badge, SyntheticDemoBadge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import { formatBps, formatUsdCents } from '../engine/format';

export function DemoAdminPage() {
  const { state } = useApp();
  const enabledRules = state.rules.filter((r) => r.enabled).length;
  const approvalQueue = state.invoices.filter((i) => i.approval_required && i.status === 'Overdue');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Demo Admin Governance Snapshot
          </h1>
          <p className="text-sm text-slate-600">
            Preview live workspace caps, rule coverage, and pending human-approval gates without any shared passwords or real auth secrets.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">
              <ShieldCheck className="w-3.5 h-3.5" />
              Synthetic Admin Preview
            </Badge>
            <SyntheticDemoBadge />
          </div>
        </div>

        <Link
          to="/admin"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Open Editable Admin Console (F7)
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Approval Threshold (R-07)</p>
          <p className="text-2xl font-bold tabular-nums text-[#0F172A] mt-1">
            {formatUsdCents(state.policy.approvalThresholdUsdCents)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">FX Fee + Spread Cap (R-03)</p>
          <p className="text-2xl font-bold tabular-nums text-[#0F172A] mt-1">
            {formatBps(state.policy.fxCapBps)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Active Rules Enabled</p>
          <p className="text-2xl font-bold tabular-nums text-[#059669] mt-1">
            {enabledRules}/{state.rules.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Pending Overdue Approvals</p>
          <p className="text-2xl font-bold tabular-nums text-[#D97706] mt-1">
            {approvalQueue.length}
          </p>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-[#0F172A]">Open Approval Queue</h2>
          <Link to="/app/invoices" className="text-xs font-semibold text-[#059669] hover:underline inline-flex items-center gap-1">
            Resolve in /app/invoices <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {approvalQueue.length === 0 ? (
          <p className="text-sm text-slate-500">
            Zero overdue invoices currently waiting for human approval.
          </p>
        ) : (
          <div className="space-y-2">
            {approvalQueue.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-mono font-bold text-[#0F172A]">{inv.id}</span>
                  <span className="text-slate-600 ml-2">
                    {formatUsdCents(inv.amount_cents)} · {inv.days_overdue}d overdue
                  </span>
                </div>
                <Badge tone="amber">R-07 Human Approval Required</Badge>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
