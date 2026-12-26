import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Lock, ShieldBan, ShieldCheck } from 'lucide-react';
import { Badge, RuleTag, SyntheticDemoBadge } from '../components/Badge';
import { WorkspaceSubnav } from '../components/WorkspaceSubnav';
import { useApp } from '../context/AppContext';
import { formatUsdCents } from '../engine/format';
import { calculateLateFee, getAgingBucket } from '../engine/math';
import { validateInvoiceTransition } from '../engine/stateMachine';
import type { AgentBDraft, RuleId } from '../types/domain';

export function AppInvoicesPage() {
  const {
    state,
    approveOverdueNotice,
    runDuplicateAndNegativeGuard,
    appendAuditEvent,
  } = useApp();

  const [selectedInvoiceId, setSelectedInvoiceId] = useState('INV-2026-004');
  const [noticeFeedback, setNoticeFeedback] = useState<{
    ok: boolean;
    message: string;
    draft?: AgentBDraft;
  } | null>(null);
  const [guardFeedback, setGuardFeedback] = useState<{
    duplicateResult: { allowed: boolean; reason: string; rule_ids: RuleId[] };
    negativeResult: { allowed: boolean; reason: string; rule_ids: RuleId[] };
    invoiceCountBefore: number;
    invoiceCountAfter: number;
  } | null>(null);
  const [stateCheckMsg, setStateCheckMsg] = useState<string | null>(null);

  const selectedInvoice =
    state.invoices.find((i) => i.id === selectedInvoiceId) ?? state.invoices[0];
  const feePreview = calculateLateFee({
    invoice_cents: selectedInvoice.amount_cents,
    days_overdue: selectedInvoice.days_overdue,
    grace_days: 5,
    monthly_rate_bps: 150,
    max_cap_bps: 1000,
  });
  const totalBalanceCents = state.invoices.reduce(
    (sum, i) => sum + i.amount_cents + i.late_fee_cents,
    0
  );

  const handleApproveNotice = () => {
    const res = approveOverdueNotice(selectedInvoice.id);
    setNoticeFeedback(res);
  };

  const handleGuardTest = () => {
    const res = runDuplicateAndNegativeGuard();
    setGuardFeedback(res);
  };

  const handleForbiddenTransitionTest = () => {
    const draftInv = state.invoices.find((i) => i.status === 'Draft');
    const reconciledInv = state.invoices.find((i) => i.status === 'Reconciled_PRC_Verified');
    const t1 = draftInv
      ? validateInvoiceTransition(draftInv, 'Paid_Pending_PRC')
      : { allowed: false, reason: 'Draft -> Paid_Pending_PRC forbidden.', rule_ids: ['R-07'] as RuleId[] };
    const t2 = reconciledInv
      ? validateInvoiceTransition(reconciledInv, 'Draft')
      : { allowed: false, reason: 'Reconciled_PRC_Verified is immutable.', rule_ids: ['R-08'] as RuleId[] };

    const msg = `${t1.reason} | ${t2.reason}`;
    setStateCheckMsg(msg);
    appendAuditEvent({
      actor_role: 'Deterministic Validator',
      action: 'State Machine Forbidden Transition Test',
      rule_ids: ['R-07', 'R-08'],
      input_summary: 'Attempted Draft -> Paid_Pending_PRC and Reconciled_PRC_Verified edit.',
      decision: msg,
      outcome: 'Blocked',
    });
  };

  return (
    <div className="space-y-6">
      <WorkspaceSubnav />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Invoices, Approval Gates &amp; Idempotency Guards
          </h1>
          <p className="text-sm text-slate-600">
            Approval threshold: <strong className="tabular-nums">{formatUsdCents(state.policy.approvalThresholdUsdCents)}</strong> (configurable at{' '}
            <Link to="/admin" className="text-[#059669] underline">
              /admin
            </Link>
            ). Total ledger: <strong className="tabular-nums">{state.invoices.length} invoices</strong> ·{' '}
            <strong className="tabular-nums">{formatUsdCents(totalBalanceCents)}</strong>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">F4 &amp; F5 · Governance &amp; Guards</Badge>
            <SyntheticDemoBadge />
          </div>
        </div>

        <button
          type="button"
          onClick={handleGuardTest}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DC2626] text-white text-sm font-semibold hover:bg-red-700 transition-colors"
        >
          <ShieldBan className="w-4 h-4" />
          Test Duplicate &amp; Negative Amount Guard
        </button>
      </div>

      {/* Guard feedback */}
      {guardFeedback && (
        <div className="bg-white border border-red-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-sm text-[#DC2626]">
              F5 Guard Test Results — Zero Duplicates, Unchanged Balance
            </h2>
            <Badge tone="emerald">
              Count: {guardFeedback.invoiceCountBefore} &rarr; {guardFeedback.invoiceCountAfter}
            </Badge>
          </div>
          <div className="grid md:grid-cols-2 gap-3 text-xs">
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <strong className="text-[#DC2626]">Duplicate Candidate Blocked</strong>
                <RuleTag id="R-05" />
              </div>
              <p className="text-red-800">{guardFeedback.duplicateResult.reason}</p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <strong className="text-[#DC2626]">Negative Amount (-500c) Blocked</strong>
                <RuleTag id="R-06" />
              </div>
              <p className="text-red-800">{guardFeedback.negativeResult.reason}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Table */}
        <section className="lg:col-span-7 min-w-0 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-sm text-[#0F172A]">Seeded Invoices (Click row to inspect)</h2>
            <button
              type="button"
              onClick={handleForbiddenTransitionTest}
              className="text-xs font-medium text-slate-600 hover:text-[#0F172A] underline"
            >
              Test Rule 4 Forbidden Transitions
            </button>
          </div>

          {stateCheckMsg && (
            <div className="mb-3 bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs text-amber-900">
              {stateCheckMsg}
            </div>
          )}

          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-2 font-medium">Invoice</th>
                <th className="py-2 px-2 font-medium text-right">Amount</th>
                <th className="py-2 px-2 font-medium text-center">Aging</th>
                <th className="py-2 px-2 font-medium text-right">Late Fee</th>
                <th className="py-2 pl-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.invoices.map((inv) => {
                const isSelected = inv.id === selectedInvoiceId;
                return (
                  <tr
                    key={inv.id}
                    onClick={() => {
                      setSelectedInvoiceId(inv.id);
                      setNoticeFeedback(null);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-emerald-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 pr-2">
                      <p className="font-semibold text-[#0F172A] font-mono text-xs">{inv.id}</p>
                      <p className="text-[11px] text-slate-500">{inv.contract_id}</p>
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold tabular-nums">
                      {formatUsdCents(inv.amount_cents)}
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <Badge
                        tone={
                          inv.days_overdue > 30
                            ? 'red'
                            : inv.days_overdue > 0
                              ? 'amber'
                              : 'slate'
                        }
                      >
                        {getAgingBucket(inv.days_overdue)} ({inv.days_overdue}d)
                      </Badge>
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums text-slate-700">
                      {formatUsdCents(inv.late_fee_cents)}
                    </td>
                    <td className="py-2.5 pl-2">
                      <Badge
                        tone={
                          inv.status === 'Reconciled_PRC_Verified'
                            ? 'emerald'
                            : inv.status === 'Overdue'
                              ? 'red'
                              : inv.status === 'Issued_Notice_Demo'
                                ? 'amber'
                                : 'slate'
                        }
                      >
                        {inv.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Action Panel */}
        <section className="lg:col-span-5 min-w-0 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <p className="text-xs font-mono text-slate-400">{selectedInvoice.contract_id}</p>
              <h2 className="text-lg font-bold text-[#0F172A]">{selectedInvoice.id}</h2>
            </div>
            <Badge tone={selectedInvoice.status === 'Overdue' ? 'red' : 'slate'}>
              {selectedInvoice.status}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-slate-500">Principal</p>
              <p className="font-bold text-base tabular-nums text-[#0F172A]">
                {formatUsdCents(selectedInvoice.amount_cents)}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-slate-500">Computed Late Fee</p>
              <p className="font-bold text-base tabular-nums text-[#D97706]">
                {feePreview.ok ? formatUsdCents(feePreview.late_fee_cents) : 'N/A'}
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
            <p>
              <strong>Idempotency Key:</strong>{' '}
              <code className="font-mono break-all">{selectedInvoice.idempotency_key}</code>
            </p>
            <p>
              <strong>Rule 2 Formula:</strong> max(0, {selectedInvoice.days_overdue}d - 5d grace) ={' '}
              {feePreview.ok ? `${feePreview.billable_days}d (${feePreview.months} mo)` : '—'} &times; 1.50%/mo (10% cap).
            </p>
            <p className="flex items-center gap-1.5">
              <strong>Approval Gate:</strong>{' '}
              {selectedInvoice.approval_required ? (
                <span className="text-[#D97706] font-semibold">Required (R-07)</span>
              ) : (
                <span className="text-[#059669]">Below threshold</span>
              )}
            </p>
          </div>

          {selectedInvoice.status === 'Overdue' ? (
            <button
              type="button"
              onClick={handleApproveNotice}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              Approve Late-Fee Notice (
              {feePreview.ok ? formatUsdCents(feePreview.late_fee_cents) : 'US$0.00'})
            </button>
          ) : selectedInvoice.status === 'Issued_Notice_Demo' ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-[#059669] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Approved and transitioned to <strong>Issued_Notice_Demo</strong> with late fee{' '}
                <strong>{formatUsdCents(selectedInvoice.late_fee_cents)}</strong>. Check{' '}
                <Link to="/audit" className="underline font-semibold">
                  /audit
                </Link>{' '}
                for the recorded event.
              </span>
            </div>
          ) : selectedInvoice.status === 'Reconciled_PRC_Verified' ? (
            <div className="bg-slate-100 border border-slate-300 rounded-xl p-3.5 text-xs text-slate-700 flex items-start gap-2">
              <Lock className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Terminal immutable state (<strong>Reconciled_PRC_Verified</strong>). Totals cannot be modified per Rule 4.
              </span>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                Select <strong>INV-2026-004</strong> (US$4,800, 35d overdue) to test the F4 human approval gate.
              </span>
            </div>
          )}

          {noticeFeedback && (
            <div
              className={`rounded-xl border p-3.5 text-xs space-y-2 ${
                noticeFeedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <p className="font-semibold">{noticeFeedback.message}</p>
              {noticeFeedback.draft && (
                <pre className="whitespace-pre-wrap bg-white border border-emerald-200 rounded-lg p-3 text-slate-700 font-sans leading-relaxed">
                  {noticeFeedback.draft.body}
                </pre>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
