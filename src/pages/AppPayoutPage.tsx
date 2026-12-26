import { useState } from 'react';
import { AlertTriangle, Calculator, CheckCircle2 } from 'lucide-react';
import {
  Badge,
  ProjectionBadge,
  RuleTag,
  SyntheticDemoBadge,
} from '../components/Badge';
import { WorkspaceSubnav } from '../components/WorkspaceSubnav';
import { useApp } from '../context/AppContext';
import {
  formatBdtPaisa,
  formatBps,
  formatRatePaisa,
  formatUsdCents,
} from '../engine/format';
import { calculatePayout, compareRails } from '../engine/math';
import type { PayoutError, PayoutResult, RailComparisonRow } from '../types/domain';

export function AppPayoutPage() {
  const { state, appendAuditEvent } = useApp();
  const r03Enabled = state.rules.some((r) => r.id === 'R-03' && r.enabled);

  const [grossUsdInput, setGrossUsdInput] = useState('2400.00');
  const [railFeeBpsInput, setRailFeeBpsInput] = useState('300');
  const [flatWireUsdInput, setFlatWireUsdInput] = useState('0.00');
  const [midMarketBdtInput, setMidMarketBdtInput] = useState('120.00');
  const [fxSpreadBpsInput, setFxSpreadBpsInput] = useState('250');

  const [calcResult, setCalcResult] = useState<PayoutResult | PayoutError | null>(() =>
    calculatePayout(
      {
        gross_usd_cents: 240000,
        rail_fee_bps: 300,
        flat_wire_cents: 0,
        mid_market_paisa_per_usd: 12000,
        fx_spread_bps: 250,
      },
      state.policy.fxCapBps,
      r03Enabled
    )
  );
  const [comparison, setComparison] = useState<RailComparisonRow[]>(() =>
    compareRails(240000, 12000, state.policy.fxCapBps, r03Enabled)
  );

  const parseToMinor = (str: string): number => {
    const cleaned = str.replace(/,/g, '').trim();
    if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) return NaN;
    const neg = cleaned.startsWith('-');
    const unsigned = neg ? cleaned.slice(1) : cleaned;
    const [whole, frac = ''] = unsigned.split('.');
    const val = parseInt(whole, 10) * 100 + parseInt(frac.padEnd(2, '0'), 10);
    return neg ? -val : val;
  };

  const loadPayoneerPreset = () => {
    setGrossUsdInput('2400.00');
    setRailFeeBpsInput('300');
    setFlatWireUsdInput('0.00');
    setMidMarketBdtInput('120.00');
    setFxSpreadBpsInput('250');
  };

  const handleCalculate = () => {
    const gross_usd_cents = parseToMinor(grossUsdInput);
    const rail_fee_bps = parseInt(railFeeBpsInput, 10);
    const flat_wire_cents = parseToMinor(flatWireUsdInput);
    const mid_market_paisa_per_usd = parseToMinor(midMarketBdtInput);
    const fx_spread_bps = parseInt(fxSpreadBpsInput, 10);

    const res = calculatePayout(
      {
        gross_usd_cents,
        rail_fee_bps,
        flat_wire_cents,
        mid_market_paisa_per_usd,
        fx_spread_bps,
      },
      state.policy.fxCapBps,
      r03Enabled
    );
    setCalcResult(res);

    if (res.ok) {
      setComparison(compareRails(gross_usd_cents, mid_market_paisa_per_usd, state.policy.fxCapBps, r03Enabled));
      appendAuditEvent({
        actor_role: 'User (Demo)',
        action: 'Calculated Net BDT Payout & FX Spread',
        rule_ids: res.rule_ids,
        input_summary: `Gross ${formatUsdCents(gross_usd_cents)}, fee ${formatBps(rail_fee_bps)}, spread ${formatBps(fx_spread_bps)}, mid ${formatRatePaisa(mid_market_paisa_per_usd)}`,
        decision: `Net ${formatBdtPaisa(res.net_bdt_paisa)} | Total leakage ${formatBdtPaisa(res.total_leakage_paisa)} (${formatBps(res.total_leakage_bps)}).`,
        outcome: res.fxCapExceeded ? 'Warning' : 'Allowed',
      });
    } else {
      appendAuditEvent({
        actor_role: 'Deterministic Validator',
        action: 'Rejected Invalid Payout Inputs',
        rule_ids: res.rule_ids,
        input_summary: `gross=${grossUsdInput}, fx=${midMarketBdtInput}, fee_bps=${railFeeBpsInput}`,
        decision: res.error,
        outcome: 'Blocked',
      });
    }
  };

  return (
    <div className="space-y-6">
      <WorkspaceSubnav />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Net BDT &amp; FX Spread Calculator
          </h1>
          <p className="text-sm text-slate-600">
            All calculations run in exact integer USD cents and BDT paisa with zero floating-point money math. Admin FX cap:{' '}
            <strong className="tabular-nums">{formatBps(state.policy.fxCapBps)}</strong>{' '}
            (R-03 is {r03Enabled ? 'ON' : 'OFF'}).
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">F2 · Rule 1 Integer Math</Badge>
            <SyntheticDemoBadge />
            <ProjectionBadge />
          </div>
        </div>
        <button
          type="button"
          onClick={loadPayoneerPreset}
          className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-[#0F172A] hover:bg-slate-50"
        >
          Load US$2,400 Payoneer
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Form */}
        <section className="lg:col-span-5 min-w-0 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="gross-usd" className="block text-xs font-semibold text-slate-700 mb-1">
                Gross Invoice (USD)
              </label>
              <input
                id="gross-usd"
                type="text"
                value={grossUsdInput}
                onChange={(e) => setGrossUsdInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="mid-rate" className="block text-xs font-semibold text-slate-700 mb-1">
                Mid-Market Rate (BDT/USD)
              </label>
              <input
                id="mid-rate"
                type="text"
                value={midMarketBdtInput}
                onChange={(e) => setMidMarketBdtInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="rail-fee-bps" className="block text-xs font-semibold text-slate-700 mb-1">
                Rail Fee (bps, 300 = 3.00%)
              </label>
              <input
                id="rail-fee-bps"
                type="number"
                value={railFeeBpsInput}
                onChange={(e) => setRailFeeBpsInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="fx-spread-bps" className="block text-xs font-semibold text-slate-700 mb-1">
                FX Spread (bps, 250 = 2.50%)
              </label>
              <input
                id="fx-spread-bps"
                type="number"
                value={fxSpreadBpsInput}
                onChange={(e) => setFxSpreadBpsInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="flat-wire" className="block text-xs font-semibold text-slate-700 mb-1">
                Flat Wire Fee (USD)
              </label>
              <input
                id="flat-wire"
                type="text"
                value={flatWireUsdInput}
                onChange={(e) => setFlatWireUsdInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleCalculate}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            <Calculator className="w-4 h-4" />
            Calculate Net BDT
          </button>

          <p className="text-[11px] text-slate-500">
            Worked Example: Gross US$2,400.00, Payoneer 300 bps, flat US$0, mid-market BDT 120.00/USD, FX spread 250 bps &rarr; Net BDT 272,376.00 (FX spread loss BDT 6,984.00; total leakage BDT 15,624.00 / 5.43%).
          </p>
        </section>

        {/* Results */}
        <section className="lg:col-span-7 min-w-0 space-y-4">
          {calcResult && !calcResult.ok ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-[#DC2626]">Calculation Rejected</p>
                <p className="text-sm text-red-800 mt-1">{calcResult.error}</p>
                <div className="mt-2">
                  {calcResult.rule_ids.map((id) => (
                    <RuleTag key={id} id={id} />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            calcResult && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5">
                {calcResult.fxCapExceeded ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold flex items-center gap-2">
                        FX Leakage Warning <RuleTag id="R-03" />
                      </p>
                      <p>{calcResult.warnings[0]}</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2 text-xs text-[#059669]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Within admin FX cap ({formatBps(state.policy.fxCapBps)})
                      {!r03Enabled && ' — R-03 rule is currently toggled OFF in /admin.'}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <p className="text-[11px] text-slate-500">Gross Invoice</p>
                    <p className="text-base font-bold tabular-nums text-[#0F172A] mt-0.5">
                      {formatUsdCents(calcResult.gross_usd_cents)}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <p className="text-[11px] text-slate-500">Rail Fee</p>
                    <p className="text-base font-bold tabular-nums text-[#D97706] mt-0.5">
                      {formatUsdCents(calcResult.rail_fee_cents)}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <p className="text-[11px] text-slate-500">Net USD Sent</p>
                    <p className="text-base font-bold tabular-nums text-[#0F172A] mt-0.5">
                      {formatUsdCents(calcResult.net_usd_cents)}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <p className="text-[11px] text-slate-500">Effective FX Rate</p>
                    <p className="text-base font-bold tabular-nums text-[#0F172A] mt-0.5">
                      {formatRatePaisa(calcResult.effective_rate_paisa)}
                    </p>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                    <p className="text-[11px] text-red-700">FX Spread Loss</p>
                    <p className="text-base font-bold tabular-nums text-[#DC2626] mt-0.5">
                      {formatBdtPaisa(calcResult.fx_spread_loss_paisa)}
                    </p>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                    <p className="text-[11px] text-emerald-700">Net BDT Credit (Projection)</p>
                    <p className="text-base font-bold tabular-nums text-[#059669] mt-0.5">
                      {formatBdtPaisa(calcResult.net_bdt_paisa)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs">
                  <span className="text-slate-600">
                    Mid-market Gross: <strong className="tabular-nums">{formatBdtPaisa(calcResult.gross_mid_market_bdt_paisa)}</strong> ·
                    Mid-market on Net USD: <strong className="tabular-nums">{formatBdtPaisa(calcResult.mid_market_bdt_paisa)}</strong>
                  </span>
                  <span className="font-bold text-[#DC2626] tabular-nums">
                    Total Leakage: {formatBdtPaisa(calcResult.total_leakage_paisa)} ({formatBps(calcResult.total_leakage_bps)})
                  </span>
                </div>

                {/* Payout Leakage Breakdown Bar */}
                {(() => {
                  const gross = calcResult.gross_mid_market_bdt_paisa || 1;
                  const railFeeBdtPaisa = calcResult.gross_mid_market_bdt_paisa - calcResult.mid_market_bdt_paisa;
                  const keptPct = Math.max(0, Math.round((calcResult.net_bdt_paisa * 10000) / gross) / 100);
                  const feePct = Math.max(0, Math.round((railFeeBdtPaisa * 10000) / gross) / 100);
                  const fxPct = Math.max(0, Math.round((calcResult.fx_spread_loss_paisa * 10000) / gross) / 100);
                  return (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
                        <span>Payout Leakage Breakdown (share of gross mid-market BDT)</span>
                        <span className="tabular-nums font-semibold text-[#0F172A]">
                          {keptPct.toFixed(2)}% retained
                        </span>
                      </div>
                      <div
                        className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-100 border border-slate-200"
                        role="img"
                        aria-label={`Net BDT kept ${keptPct.toFixed(2)}%, Rail fee ${feePct.toFixed(2)}%, FX spread loss ${fxPct.toFixed(2)}%`}
                      >
                        <div style={{ width: `${keptPct}%` }} className="bg-[#059669] h-full" />
                        <div style={{ width: `${feePct}%` }} className="bg-[#D97706] h-full" />
                        <div style={{ width: `${fxPct}%` }} className="bg-[#DC2626] h-full" />
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#059669]" />
                          Net BDT Kept: <strong>{formatBdtPaisa(calcResult.net_bdt_paisa)}</strong> ({keptPct.toFixed(2)}%)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#D97706]" />
                          Rail + Wire Fee: <strong>{formatBdtPaisa(railFeeBdtPaisa)}</strong> ({feePct.toFixed(2)}%)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#DC2626]" />
                          FX Spread Loss: <strong>{formatBdtPaisa(calcResult.fx_spread_loss_paisa)}</strong> ({fxPct.toFixed(2)}%)
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )
          )}

          {/* Neutral Rail Comparison Table */}
          <div className="min-w-0 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-bold text-sm text-[#0F172A]">
                Neutral Rail Comparison (Payoneer vs. Wise vs. SWIFT)
              </h2>
              <Badge tone="slate">Sorted by Highest Net BDT</Badge>
            </div>
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Rail</th>
                  <th className="py-2 px-2 font-medium text-right">Fee / Flat</th>
                  <th className="py-2 px-2 font-medium text-right">FX Spread</th>
                  <th className="py-2 px-2 font-medium text-right">Net BDT Credit</th>
                  <th className="py-2 pl-2 font-medium text-right">Total Leakage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {comparison.map((row, idx) => (
                  <tr key={row.rail} className={idx === 0 ? 'bg-emerald-50/40' : ''}>
                    <td className="py-2.5 pr-3 font-semibold text-[#0F172A]">
                      {row.rail}
                      {idx === 0 && (
                        <Badge tone="emerald" className="ml-2">
                          Highest Net
                        </Badge>
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-right text-slate-600">
                      {row.flat_wire_cents > 0
                        ? formatUsdCents(row.flat_wire_cents)
                        : formatBps(row.rail_fee_bps)}
                    </td>
                    <td className="py-2.5 px-2 text-right text-slate-600">
                      {formatBps(row.fx_spread_bps)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-bold text-[#0F172A]">
                      {formatBdtPaisa(row.result.net_bdt_paisa)}
                    </td>
                    <td className="py-2.5 pl-2 text-right text-[#DC2626] font-medium">
                      {formatBps(row.result.total_leakage_bps)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[11px] text-slate-500 mt-3">
              Projection using synthetic fee schedules and mid-market FX rate. Always confirm live bank/rail quotes before transfer.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
