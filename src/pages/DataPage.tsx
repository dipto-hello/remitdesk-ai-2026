import { useState } from 'react';
import { Database, Download, RotateCcw, ShieldCheck } from 'lucide-react';
import schemaSql from '../../docs/schema.sql?raw';
import { Badge, SyntheticDemoBadge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import { exportSyntheticJson } from '../lib/storage';

const TABLES = [
  { name: 'contracts', countKey: 'contracts', cols: 'id, workspace_id, client_alias, client_region, title, currency, total_cents(>0), status, scope_items_json, created_at' },
  { name: 'milestones', countKey: 'milestones', cols: 'id, contract_id(FK), sequence_no, title, acceptance_artifact, amount_cents(>0), due_date, status, UNIQUE(contract_id,sequence_no)' },
  { name: 'invoices', countKey: 'invoices', cols: 'id, contract_id(FK), milestone_id(FK), idempotency_key(UNIQUE), amount_cents(>0), due_date, days_overdue, late_fee_cents, status, approval_required, approved_by_demo, created_at' },
  { name: 'remittance_payouts', countKey: 'remittance_payouts', cols: 'id, invoice_id(FK), rail, gross_usd_cents, rail_fee_bps, mid_market_paisa_per_usd, fx_spread_bps, net_bdt_paisa, ad_bank_alias, prc_ref, encashment_date' },
  { name: 'tax_expenses', countKey: 'tax_expenses', cols: 'id, fiscal_year, category, vendor_alias, amount_paisa(>0), business_use_bps, annual_claim_bps, has_proof, deductible_eligible, deductible_paisa' },
  { name: 'domain_rules', countKey: 'rules', cols: 'id(R-01..R-12), title, category, keywords[], condition, action, citation_text, enabled' },
  { name: 'audit_events', countKey: 'audit_events', cols: 'id, timestamp, actor_role, action, rule_ids[], input_summary, decision, outcome' },
] as const;

export function DataPage() {
  const { state, storageMeta, resetDemoData } = useApp();
  const [exportedMsg, setExportedMsg] = useState<string | null>(null);
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  const handleExport = () => {
    const json = exportSyntheticJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'remitdesk-ai-synthetic-demo-data.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setExportedMsg(`Downloaded remitdesk-ai-synthetic-demo-data.json (${json.length.toLocaleString()} bytes).`);
  };

  const handleReset = () => {
    resetDemoData();
    setResetMsg('All local demo state wiped and restored to the 19 baseline Synthetic Demo Data records.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Data Schema, Residency &amp; Synthetic Export
          </h1>
          <p className="text-sm text-slate-600">
            Inspect the 7-table domain schema, Postgres Row-Level Security (RLS) blueprint (<code className="font-mono text-xs">docs/schema.sql</code>), provenance, and 1-click JSON export / wipe controls.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">F10 · Data Governance</Badge>
            <SyntheticDemoBadge />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700"
          >
            <Download className="w-4 h-4" />
            Export Synthetic JSON
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-300 bg-white text-[#DC2626] text-sm font-semibold hover:bg-red-50"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </button>
        </div>
      </div>

      {exportedMsg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-[#059669]">
          {exportedMsg}
        </div>
      )}
      {resetMsg && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-900">
          {resetMsg}
        </div>
      )}

      {/* Provenance & Residency */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#059669]" />
            <h2 className="font-bold text-sm text-[#0F172A]">Data Provenance &amp; Runtime Storage</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Seeded with <strong>19 fictional records</strong> (4 contracts, 6 milestones/invoices, 4 remittance payouts with 2 missing PRCs, 5 tax expenses). Zero real customer data, NID, TIN, or bank account numbers exist anywhere in this app.
          </p>
          <p className="text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700">
            Active Browser Storage: {storageMeta.mode} ({storageMeta.byteSize} bytes)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#059669]" />
            <h2 className="font-bold text-sm text-[#0F172A]">Cloud Residency Note</h2>
          </div>
          <p className="text-sm font-semibold text-[#0F172A]">
            Configurable — Planned Bangladesh/Singapore Regional Deployment
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            This open hackathon demo does <strong>not</strong> connect to a live cloud database. Production multi-tenant isolation is modeled in <code className="font-mono">docs/schema.sql</code> using Postgres RLS keyed on <code className="font-mono">workspace_id</code>.
          </p>
        </div>
      </div>

      {/* Schema Table */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs overflow-x-auto">
        <h2 className="font-bold text-base text-[#0F172A] mb-3">7-Table Schema Mirror</h2>
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3 font-medium">Table</th>
              <th className="py-2 px-3 font-medium text-right">Rows</th>
              <th className="py-2 pl-3 font-medium">Columns &amp; Constraints</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {TABLES.map((t) => (
              <tr key={t.name}>
                <td className="py-2.5 pr-3 font-mono font-semibold text-[#0F172A]">{t.name}</td>
                <td className="py-2.5 px-3 text-right tabular-nums font-semibold">
                  {state[t.countKey].length}
                </td>
                <td className="py-2.5 pl-3 font-mono text-[11px] text-slate-600">{t.cols}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* SQL Blueprint viewer */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-base text-[#0F172A]">
            Postgres + RLS Blueprint (<code className="font-mono text-sm">docs/schema.sql</code>)
          </h2>
          <Badge tone="amber">Production Blueprint — Not Active Cloud DB</Badge>
        </div>
        <pre className="max-h-96 overflow-auto bg-[#0F172A] text-slate-100 rounded-xl p-4 text-xs font-mono leading-relaxed">
          {schemaSql}
        </pre>
      </section>
    </div>
  );
}
