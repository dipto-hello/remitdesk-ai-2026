import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Filter, Landmark } from 'lucide-react';
import { Badge, RuleTag, SyntheticDemoBadge } from '../components/Badge';
import { WorkspaceSubnav } from '../components/WorkspaceSubnav';
import { useApp } from '../context/AppContext';
import { evaluatePrcStatus } from '../engine/guards';
import { formatBdtPaisa, formatBps, formatUsdCents } from '../engine/format';

export function AppTaxPage() {
  const { state } = useApp();
  const [missingPrcOnly, setMissingPrcOnly] = useState(false);
  const [deductibleOnly, setDeductibleOnly] = useState(false);

  const totalPayouts = state.remittance_payouts.length;
  const verifiedPrcCount = state.remittance_payouts.filter(
    (p) => evaluatePrcStatus(p).verified
  ).length;
  const prcPct = totalPayouts > 0 ? Math.round((verifiedPrcCount * 100) / totalPayouts) : 0;

  const filteredPayouts = missingPrcOnly
    ? state.remittance_payouts.filter((p) => !evaluatePrcStatus(p).verified)
    : state.remittance_payouts;

  const filteredExpenses = deductibleOnly
    ? state.tax_expenses.filter((e) => e.deductible_eligible && e.has_proof && e.deductible_paisa > 0)
    : state.tax_expenses;

  const totalDeductiblePaisa = filteredExpenses.reduce((sum, e) => sum + e.deductible_paisa, 0);
  const totalGrossExpensesPaisa = filteredExpenses.reduce((sum, e) => sum + e.amount_paisa, 0);

  return (
    <div className="space-y-6">
      <WorkspaceSubnav />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            PRC Tracker &amp; Deductible Expenses
          </h1>
          <p className="text-sm text-slate-600">
            Aligned as a design target with Bangladesh Income Tax Act 2023 (IT/ITES banking-channel &amp; Sixth Schedule recordkeeping) and Bangladesh Bank FERA 1947 PRC practices. <strong>Not legal or CA advice.</strong>
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">F6 · PRC &amp; Tax Readiness</Badge>
            <SyntheticDemoBadge />
          </div>
        </div>
      </div>

      {/* Filter bar + live KPIs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
            <Filter className="w-4 h-4 text-[#059669]" />
            Filters:
          </span>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <input
              type="checkbox"
              checked={missingPrcOnly}
              onChange={(e) => setMissingPrcOnly(e.target.checked)}
              className="w-4 h-4 accent-[#DC2626]"
            />
            Missing PRC Only
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <input
              type="checkbox"
              checked={deductibleOnly}
              onChange={(e) => setDeductibleOnly(e.target.checked)}
              className="w-4 h-4 accent-[#059669]"
            />
            Deductible Expenses Only
          </label>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-slate-500">PRC Coverage</p>
            <p className="text-xl font-bold tabular-nums text-[#0F172A] mt-0.5">
              {prcPct}% ({verifiedPrcCount}/{totalPayouts})
            </p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5">
            <p className="text-xs text-red-700">Missing PRCs Flagged</p>
            <p className="text-xl font-bold tabular-nums text-[#DC2626] mt-0.5">
              {totalPayouts - verifiedPrcCount}
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-slate-500">Filtered Gross Expenses</p>
            <p className="text-xl font-bold tabular-nums text-[#0F172A] mt-0.5">
              {formatBdtPaisa(totalGrossExpensesPaisa)}
            </p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
            <p className="text-xs text-emerald-700">Deductible BDT Total</p>
            <p className="text-xl font-bold tabular-nums text-[#059669] mt-0.5">
              {formatBdtPaisa(totalDeductiblePaisa)}
            </p>
          </div>
        </div>
      </div>

      {/* BD Cross-Border Readiness Strip */}
      <section className="grid md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-[#0F172A]">AD Bank PRC Coverage</p>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            <strong className="tabular-nums">{prcPct}%</strong> of payouts have a verified AD Bank PRC reference. Missing items trigger <strong>Tax Audit Risk — PRC Pending</strong> (<code className="font-mono">R-08</code>).
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-[#0F172A]">ERQ (Exporter&apos;s Retention Quota)</p>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Track USD retained for SaaS/cloud spend separately from encashed BDT under Bangladesh Bank FERA 1947 practices. Design target only.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-[#0F172A]">PSR (Proof of Submission of Return)</p>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Checklist: link PRCs + Sixth Schedule expense receipts before annual filing. Not legal, CA, or tax advice.
          </p>
        </div>
      </section>

      {/* Remittance payouts & PRC status */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-[#059669]" />
            <h2 className="font-bold text-base text-[#0F172A]">
              Remittance Payouts &amp; PRC Status ({filteredPayouts.length})
            </h2>
          </div>
          <RuleTag id="R-08" />
        </div>

        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3 font-medium">Payout / Invoice</th>
              <th className="py-2 px-2 font-medium">Rail</th>
              <th className="py-2 px-2 font-medium text-right">Gross USD</th>
              <th className="py-2 px-2 font-medium text-right">Net BDT</th>
              <th className="py-2 px-2 font-medium">AD Bank Alias</th>
              <th className="py-2 pl-2 font-medium">PRC Audit Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredPayouts.map((p) => {
              const prc = evaluatePrcStatus(p);
              return (
                <tr key={p.id}>
                  <td className="py-2.5 pr-3">
                    <p className="font-mono text-xs font-semibold text-[#0F172A]">{p.id}</p>
                    <p className="text-[11px] text-slate-500">{p.invoice_id}</p>
                  </td>
                  <td className="py-2.5 px-2 font-medium text-slate-700">{p.rail}</td>
                  <td className="py-2.5 px-2 text-right tabular-nums">{formatUsdCents(p.gross_usd_cents)}</td>
                  <td className="py-2.5 px-2 text-right tabular-nums font-semibold">
                    {formatBdtPaisa(p.net_bdt_paisa)}
                  </td>
                  <td className="py-2.5 px-2 text-slate-600">{p.ad_bank_alias ?? '— missing —'}</td>
                  <td className="py-2.5 pl-2">
                    {prc.verified ? (
                      <Badge tone="emerald">
                        <CheckCircle2 className="w-3 h-3" /> {prc.label}
                      </Badge>
                    ) : (
                      <Badge tone="red">
                        <AlertTriangle className="w-3 h-3" /> {prc.label}
                      </Badge>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Tax Expenses */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="font-bold text-base text-[#0F172A]">
            FY2025-26 Tax Expenses ({filteredExpenses.length})
          </h2>
          <RuleTag id="R-09" />
        </div>

        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3 font-medium">Expense</th>
              <th className="py-2 px-2 font-medium text-right">Amount</th>
              <th className="py-2 px-2 font-medium text-right">Biz % &times; Claim %</th>
              <th className="py-2 px-2 font-medium text-center">Proof</th>
              <th className="py-2 pl-2 font-medium text-right">Deductible BDT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredExpenses.map((e) => (
              <tr key={e.id}>
                <td className="py-2.5 pr-3">
                  <p className="font-semibold text-[#0F172A]">{e.category}</p>
                  <p className="text-[11px] text-slate-500">
                    {e.id} · {e.vendor_alias}
                  </p>
                </td>
                <td className="py-2.5 px-2 text-right tabular-nums">{formatBdtPaisa(e.amount_paisa)}</td>
                <td className="py-2.5 px-2 text-right tabular-nums text-slate-600">
                  {formatBps(e.business_use_bps)} &times; {formatBps(e.annual_claim_bps)}
                </td>
                <td className="py-2.5 px-2 text-center">
                  <Badge tone={e.has_proof ? 'emerald' : 'red'}>
                    {e.has_proof ? 'Receipt Attached' : 'No Proof'}
                  </Badge>
                </td>
                <td
                  className={`py-2.5 pl-2 text-right tabular-nums font-bold ${
                    e.deductible_paisa > 0 ? 'text-[#059669]' : 'text-slate-400'
                  }`}
                >
                  {formatBdtPaisa(e.deductible_paisa)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
