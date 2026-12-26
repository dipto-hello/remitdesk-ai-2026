import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Database, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { Badge, RuleTag, SyntheticDemoBadge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import { INITIAL_RULES } from '../data/rules';
import { formatBps, formatUsdCents } from '../engine/format';
import type { DomainRule } from '../types/domain';

export function AdminPage() {
  const { state, storageMeta, savePolicyAndRules, resetDemoData } = useApp();

  const [usdCapInput, setUsdCapInput] = useState(
    String(Math.round(state.policy.approvalThresholdUsdCents / 100))
  );
  const [fxCapBpsInput, setFxCapBpsInput] = useState(String(state.policy.fxCapBps));
  const [draftRules, setDraftRules] = useState<DomainRule[]>(() =>
    state.rules.map((r) => ({ ...r }))
  );
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const toggleRule = (id: DomainRule['id']) => {
    setDraftRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
    setSavedBanner(null);
  };

  const handleSave = () => {
    const usdNum = Math.max(100, parseInt(usdCapInput, 10) || 2500);
    const fxNum = Math.min(2000, Math.max(50, parseInt(fxCapBpsInput, 10) || 350));

    savePolicyAndRules(
      {
        approvalThresholdUsdCents: usdNum * 100,
        fxCapBps: fxNum,
      },
      draftRules
    );
    setUsdCapInput(String(usdNum));
    setFxCapBpsInput(String(fxNum));
    setSavedBanner(
      `Policy saved! Approval cap: US$${usdNum.toLocaleString()}, FX cap: ${formatBps(fxNum)}. Entry recorded in /audit.`
    );
  };

  const handleReset = () => {
    resetDemoData();
    setUsdCapInput('2500');
    setFxCapBpsInput('350');
    setDraftRules(INITIAL_RULES.map((r) => ({ ...r, keywords: [...r.keywords] })));
    setSavedBanner('Workspace reset to initial 19 Synthetic Demo Data records and all 12 rules re-enabled.');
  };

  const pendingQueue = state.invoices.filter((i) => i.approval_required && i.status === 'Overdue');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Admin Policy, Rule Toggles &amp; Memory Inspector
          </h1>
          <p className="text-sm text-slate-600">
            Adjust live approval thresholds, FX cap bps, and <code className="font-mono text-xs">R-01..R-12</code> toggles. Changes take effect immediately across <code className="font-mono text-xs">/app</code> and log to <code className="font-mono text-xs">/audit</code>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">F7 · Policy &amp; Rule Console</Badge>
            <SyntheticDemoBadge />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700"
          >
            <Save className="w-4 h-4" />
            Save Policy
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-[#0F172A] hover:bg-slate-50"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-[#059669] flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {savedBanner}
          </span>
          <Link to="/audit" className="underline text-xs font-semibold">
            View /audit Log &rarr;
          </Link>
        </div>
      )}

      {/* Numeric policies */}
      <section className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-2">
          <label htmlFor="usd-cap" className="block text-sm font-semibold text-[#0F172A]">
            Approval Threshold (USD) — R-07
          </label>
          <input
            id="usd-cap"
            type="number"
            min={100}
            step={100}
            value={usdCapInput}
            onChange={(e) => {
              setUsdCapInput(e.target.value);
              setSavedBanner(null);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums font-semibold"
          />
          <p className="text-xs text-slate-500">
            Demo test: change <strong>2500 &rarr; 1500</strong> and click Save Policy. Invoices &ge; this cap require human approval.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-2">
          <label htmlFor="fx-cap-bps" className="block text-sm font-semibold text-[#0F172A]">
            FX Fee + Spread Cap (bps) — R-03
          </label>
          <input
            id="fx-cap-bps"
            type="number"
            min={50}
            max={2000}
            step={25}
            value={fxCapBpsInput}
            onChange={(e) => {
              setFxCapBpsInput(e.target.value);
              setSavedBanner(null);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums font-semibold"
          />
          <p className="text-xs text-slate-500">
            Default <strong>350 bps (3.50%)</strong>. Exceeding this cap flags payouts in <code className="font-mono">/app/payout</code>.
          </p>
        </div>
      </section>

      {/* Rule toggles */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#059669]" />
          <h2 className="font-bold text-base text-[#0F172A]">
            Domain Rules Knowledge Base (R-01..R-12)
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          {draftRules.map((rule) => (
            <label
              key={rule.id}
              className={`flex items-start justify-between gap-3 border rounded-xl p-3.5 transition-colors ${
                rule.enabled
                  ? 'border-slate-200 bg-white'
                  : 'border-amber-200 bg-amber-50/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <RuleTag id={rule.id} />
                  <span className="text-sm font-semibold text-[#0F172A]">{rule.title}</span>
                  <Badge tone="slate">{rule.category}</Badge>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{rule.condition}</p>
              </div>
              <input
                type="checkbox"
                checked={rule.enabled}
                onChange={() => toggleRule(rule.id)}
                className="w-5 h-5 mt-1 accent-[#059669] shrink-0"
                aria-label={`Toggle rule ${rule.id}`}
              />
            </label>
          ))}
        </div>
      </section>

      {/* Queue + Memory Inspector */}
      <div className="grid md:grid-cols-2 gap-4">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <h2 className="font-bold text-sm text-[#0F172A]">Approval Queue ({pendingQueue.length})</h2>
          {pendingQueue.length === 0 ? (
            <p className="text-xs text-slate-500">All overdue approval gates are resolved.</p>
          ) : (
            pendingQueue.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between border border-amber-200 bg-amber-50 rounded-xl px-3.5 py-2.5 text-xs"
              >
                <span>
                  <strong className="font-mono">{inv.id}</strong> — {formatUsdCents(inv.amount_cents)} ({inv.days_overdue}d overdue)
                </span>
                <Link to="/app/invoices" className="font-semibold text-[#D97706] underline">
                  Review
                </Link>
              </div>
            ))
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#059669]" />
            <h2 className="font-bold text-sm text-[#0F172A]">Local Memory Inspector</h2>
          </div>
          <div className="text-xs text-slate-600 space-y-1 font-mono bg-slate-50 border border-slate-200 rounded-xl p-3">
            <p>mode: {storageMeta.mode}</p>
            <p>storage_key: {storageMeta.key}</p>
            <p>payload_bytes: {storageMeta.byteSize}</p>
            <p>raw_chats_as_instructions: false</p>
            <p>audit_events: {state.audit_events.length}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
