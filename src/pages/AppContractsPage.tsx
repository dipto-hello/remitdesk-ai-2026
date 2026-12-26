import { useState } from 'react';
import { CheckCircle2, FileCheck2, Lock, ShieldBan } from 'lucide-react';
import { runAgentAExtract, runAgentBDraft } from '../ai/harness';
import {
  Badge,
  FallbackModeBadge,
  RuleTag,
  SyntheticDemoBadge,
} from '../components/Badge';
import { WorkspaceSubnav } from '../components/WorkspaceSubnav';
import { useApp } from '../context/AppContext';
import { SCOPE_CREEP_PRESETS } from '../data/seeds';
import { formatUsdCents } from '../engine/format';
import type { AgentAExtraction, AgentBDraft } from '../types/domain';

export function AppContractsPage() {
  const { state, appendAuditEvent } = useApp();
  const [selectedPresetId, setSelectedPresetId] = useState(SCOPE_CREEP_PRESETS[0].id);
  const [requestText, setRequestText] = useState(SCOPE_CREEP_PRESETS[0].rawChat);
  const [result, setResult] = useState<{
    extraction: AgentAExtraction;
    draft: AgentBDraft | null;
    contractId: string;
    proposedFeeCents: number;
  } | null>(null);
  const [coApprovedMsg, setCoApprovedMsg] = useState<string | null>(null);

  const selectedPreset =
    SCOPE_CREEP_PRESETS.find((p) => p.id === selectedPresetId) ?? SCOPE_CREEP_PRESETS[0];
  const activeContract =
    state.contracts.find((c) => c.id === selectedPreset.contractId) ?? state.contracts[0];

  const handlePresetChange = (id: string) => {
    setSelectedPresetId(id);
    const p = SCOPE_CREEP_PRESETS.find((x) => x.id === id);
    if (p) {
      setRequestText(p.rawChat);
      setResult(null);
      setCoApprovedMsg(null);
    }
  };

  const handleCheckScope = () => {
    setCoApprovedMsg(null);
    const extraction = runAgentAExtract(requestText, state.rules, {
      lockedScopeItems: activeContract.scope_items_json,
    });

    const draft = extraction.scope_creep_detected
      ? runAgentBDraft(
          {
            kind: 'change_order',
            contractId: activeContract.id,
            contractTitle: activeContract.title,
            clientAlias: activeContract.client_alias,
            lockedTotalCents: activeContract.total_cents,
            requestedChangeText: requestText,
            proposedFeeCents: selectedPreset.proposedFeeCents,
            citedRuleIds: ['R-04', 'R-07'],
          },
          state.rules
        )
      : null;

    setResult({
      extraction,
      draft,
      contractId: activeContract.id,
      proposedFeeCents: selectedPreset.proposedFeeCents,
    });

    appendAuditEvent({
      actor_role: 'Agent B (Fallback)',
      action: extraction.scope_creep_detected
        ? `Scope Creep Blocked & Change Order Drafted (${activeContract.id})`
        : `Scope Alignment Checked (${activeContract.id})`,
      rule_ids: extraction.scope_creep_detected ? ['R-04', 'R-07'] : extraction.rule_ids,
      input_summary: `Preset: ${selectedPreset.label} on ${activeContract.id} (${formatUsdCents(activeContract.total_cents)})`,
      decision: extraction.scope_creep_detected
        ? `Silent SOW edit blocked. Total kept unchanged at ${formatUsdCents(activeContract.total_cents)}; Change Order draft generated (${formatUsdCents(selectedPreset.proposedFeeCents)}).`
        : 'No scope creep detected against locked SOW.',
      outcome: extraction.scope_creep_detected ? 'Blocked' : 'Allowed',
    });
  };

  const handleRecordCoApproval = () => {
    if (!result?.draft) return;
    const msg = `Demo review logged for Change Order (+${formatUsdCents(result.proposedFeeCents)}). Locked SOW ${activeContract.id} remains unchanged at ${formatUsdCents(activeContract.total_cents)} until signed by the client.`;
    setCoApprovedMsg(msg);
    appendAuditEvent({
      actor_role: 'User (Demo)',
      action: `Recorded Change Order Approval (Demo) — ${activeContract.id}`,
      rule_ids: ['R-04', 'R-07'],
      input_summary: `CO draft fee ${formatUsdCents(result.proposedFeeCents)} on ${activeContract.id}`,
      decision: msg,
      outcome: 'Recorded',
    });
  };

  return (
    <div className="space-y-6">
      <WorkspaceSubnav />

      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
          Locked SOWs &amp; Change Order Drafter
        </h1>
        <p className="text-sm text-slate-600">
          Protect sprint hours from silent add-ons. Out-of-SOW requests cannot mutate locked contract totals and automatically produce a priced Change Order draft (<code className="font-mono text-xs">R-04</code>).
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge tone="ink">F3 · Scope Creep Blocker</Badge>
          <SyntheticDemoBadge />
          <FallbackModeBadge />
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 min-w-0 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div>
              <label htmlFor="scope-preset" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Choose Client Follow-Up Request
              </label>
              <select
                id="scope-preset"
                value={selectedPresetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                {SCOPE_CREEP_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#0F172A] inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#059669]" />
                  {activeContract.id}: {activeContract.title}
                </span>
                <span className="font-bold tabular-nums text-[#0F172A]">
                  {formatUsdCents(activeContract.total_cents)}
                </span>
              </div>
              <p className="text-slate-500">Locked Scope Items:</p>
              <ul className="space-y-1 text-slate-700 list-disc list-inside">
                {activeContract.scope_items_json.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>

            <div>
              <label htmlFor="scope-chat" className="block text-xs font-semibold text-slate-700 mb-1">
                Incoming Client Message (max 1,500 chars)
              </label>
              <textarea
                id="scope-chat"
                rows={4}
                maxLength={1500}
                value={requestText}
                onChange={(e) => setRequestText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={handleCheckScope}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
            >
              <ShieldBan className="w-4 h-4" />
              Check Scope Alignment
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
            <h2 className="font-bold text-sm text-[#0F172A] mb-3">All Seeded Contracts (4)</h2>
            <div className="space-y-2 text-xs">
              {state.contracts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between border border-slate-100 rounded-lg px-3 py-2 bg-slate-50/70"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">{c.title}</p>
                    <p className="text-slate-500">
                      {c.id} · {c.client_alias} ({c.client_region})
                    </p>
                  </div>
                  <span className="font-bold tabular-nums text-[#0F172A]">
                    {formatUsdCents(c.total_cents)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 min-w-0">
          {!result ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
              <FileCheck2 className="w-8 h-8 text-slate-400 mx-auto mb-3" />
              <p className="font-semibold text-[#0F172A]">Compare incoming requests against locked SOW</p>
              <p className="text-sm text-slate-500 mt-1">
                Pick <strong>Unpriced Mobile App Add-on</strong> and click <strong>Check Scope Alignment</strong> to see the blocked edit citing <code className="font-mono text-xs">R-04</code>, unchanged SOW total, and drafted Change Order.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              {result.extraction.scope_creep_detected ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#DC2626] inline-flex items-center gap-1.5">
                      <ShieldBan className="w-4 h-4" />
                      Silent SOW Edit Blocked — Out-of-Scope Request
                    </span>
                    <RuleTag id="R-04" />
                  </div>
                  <p className="text-xs text-red-800">
                    Contract <strong>{activeContract.id}</strong> total remains strictly unchanged at{' '}
                    <strong className="tabular-nums">{formatUsdCents(activeContract.total_cents)}</strong>.
                  </p>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-[#059669]">
                  No out-of-SOW conflict detected against locked scope items.
                </div>
              )}

              {result.draft && (
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Agent B — Priced Change Order Draft
                    </p>
                    <div className="flex gap-1.5">
                      <Badge tone="amber">human_send_required: true</Badge>
                      {result.draft.cited_rule_ids.map((id) => (
                        <RuleTag key={id} id={id} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm font-bold text-[#0F172A]">{result.draft.subject}</p>
                  <pre className="whitespace-pre-wrap text-xs sm:text-sm bg-white border border-slate-200 rounded-lg p-3.5 text-slate-700 font-sans leading-relaxed">
                    {result.draft.body}
                  </pre>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      Unchanged Locked SOW: <strong className="tabular-nums text-[#0F172A]">{formatUsdCents(activeContract.total_cents)}</strong>
                    </span>
                    <span>
                      Optional Add-on Estimate: <strong className="tabular-nums text-[#059669]">+{formatUsdCents(result.proposedFeeCents)}</strong> (Projection)
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">
                      Never auto-sent. Record human sign-off to log in <code className="font-mono">/audit</code>.
                    </span>
                    <button
                      type="button"
                      onClick={handleRecordCoApproval}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#059669] text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Record Change Order Approval (Demo)
                    </button>
                  </div>
                  {coApprovedMsg && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-xs text-emerald-900">
                      {coApprovedMsg}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
