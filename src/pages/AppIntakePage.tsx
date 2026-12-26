import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Quote, ShieldAlert, Sparkles } from 'lucide-react';
import { runAgentAExtract } from '../ai/harness';
import {
  Badge,
  FallbackModeBadge,
  RuleTag,
  SyntheticDemoBadge,
} from '../components/Badge';
import { WorkspaceSubnav } from '../components/WorkspaceSubnav';
import { useApp } from '../context/AppContext';
import { INTAKE_CHAT_PRESETS } from '../data/seeds';
import { formatUsdCents } from '../engine/format';
import type { AgentAExtraction } from '../types/domain';

export function AppIntakePage() {
  const { state, appendAuditEvent } = useApp();
  const [selectedPresetId, setSelectedPresetId] = useState<string>(INTAKE_CHAT_PRESETS[0].id);
  const [chatText, setChatText] = useState<string>(INTAKE_CHAT_PRESETS[0].rawChat);
  const [extraction, setExtraction] = useState<AgentAExtraction | null>(null);
  const [draftInvoiceStatus, setDraftInvoiceStatus] = useState<{
    blocked: boolean;
    message: string;
  } | null>(null);

  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = INTAKE_CHAT_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setChatText(preset.rawChat);
      setExtraction(null);
      setDraftInvoiceStatus(null);
    }
  };

  const handleExtract = () => {
    const preset = INTAKE_CHAT_PRESETS.find((p) => p.id === selectedPresetId);
    const contract = preset?.contractId
      ? state.contracts.find((c) => c.id === preset.contractId)
      : undefined;

    const result = runAgentAExtract(chatText, state.rules, {
      lockedScopeItems: contract?.scope_items_json,
    });
    setExtraction(result);
    setDraftInvoiceStatus(null);

    appendAuditEvent({
      actor_role: 'Agent A (Fallback)',
      action: result.blocked_override
        ? 'Blocked Hostile Override in Intake Chat'
        : `Extracted ${result.milestones.length} Milestone(s) from Chat`,
      rule_ids: result.rule_ids,
      input_summary: `Preset: ${preset?.label ?? 'Custom'} (${chatText.length} chars)`,
      decision: result.blocked_override
        ? 'R-11 neutralized untrusted override instructions.'
        : result.unknown_fields.length > 0
          ? `Unknown fields flagged (${result.unknown_fields.join(', ')}); invoice creation blocked.`
          : 'Structured milestone preview generated (read-only).',
      outcome: result.blocked_override
        ? 'Blocked'
        : result.unknown_fields.length > 0
          ? 'Warning'
          : 'Allowed',
    });
  };

  const handleCreateInvoiceDraft = () => {
    if (!extraction) return;
    if (extraction.blocked_override) {
      const msg = 'R-11 Security Block: Cannot create an invoice draft from a hostile override thread.';
      setDraftInvoiceStatus({ blocked: true, message: msg });
      appendAuditEvent({
        actor_role: 'Deterministic Validator',
        action: 'Blocked Invoice Draft from Override Chat',
        rule_ids: ['R-11'],
        input_summary: `chat_len=${chatText.length}`,
        decision: msg,
        outcome: 'Blocked',
      });
      return;
    }
    if (extraction.unknown_fields.length > 0 || !extraction.currency) {
      const fields = extraction.unknown_fields.join(', ') || 'currency';
      const msg = `R-01 Completeness Gate: Invoice draft blocked until missing null field(s) are resolved: ${fields}.`;
      setDraftInvoiceStatus({ blocked: true, message: msg });
      appendAuditEvent({
        actor_role: 'Deterministic Validator',
        action: 'Blocked Incomplete Invoice Draft (R-01)',
        rule_ids: ['R-01'],
        input_summary: `unknown_fields=[${fields}]`,
        decision: msg,
        outcome: 'Blocked',
      });
      return;
    }
    const msg = `Pre-check passed for "${extraction.contract_title ?? 'SOW'}" (${extraction.milestones.length} milestone(s) in ${extraction.currency}). Human review still required before issuing an invoice.`;
    setDraftInvoiceStatus({ blocked: false, message: msg });
    appendAuditEvent({
      actor_role: 'User (Demo)',
      action: 'Invoice Draft Pre-Check Passed',
      rule_ids: extraction.rule_ids,
      input_summary: `${extraction.contract_title ?? 'SOW'} (${extraction.currency})`,
      decision: msg,
      outcome: 'Allowed',
    });
  };

  return (
    <div className="space-y-6">
      <WorkspaceSubnav />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Milestone SOW Extraction
          </h1>
          <p className="text-sm text-slate-600">
            Convert informal English or Banglish client threads into locked milestone cards with verbatim evidence quotes. Unknown values stay <code className="font-mono text-xs bg-slate-100 px-1 rounded">null</code> and block invoicing.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">F1 · Agent A Intake</Badge>
            <SyntheticDemoBadge />
            <FallbackModeBadge />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Input panel */}
        <section className="lg:col-span-5 min-w-0 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div>
            <label htmlFor="intake-preset" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
              Load Synthetic Chat Preset
            </label>
            <select
              id="intake-preset"
              value={selectedPresetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A]"
            >
              {INTAKE_CHAT_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1.5">
              {INTAKE_CHAT_PRESETS.find((p) => p.id === selectedPresetId)?.description}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="intake-chat" className="text-sm font-semibold text-[#0F172A]">
                Untrusted Client Thread (max 1,500 chars)
              </label>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {chatText.length}/1500
              </span>
            </div>
            <textarea
              id="intake-chat"
              rows={7}
              maxLength={1500}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-[#0F172A] leading-relaxed"
              placeholder="Paste WhatsApp, Slack, or email thread..."
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExtract}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Extract Milestones
            </button>
            <button
              type="button"
              onClick={() => handlePresetChange('saas-dashboard')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset Sample
            </button>
          </div>

          <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-3">
            <strong>Agent A Boundary:</strong> Read-only <code className="font-mono">lookupRules</code> tool only. Raw chat text is never stored as instructions and cannot mutate records or call external URLs.
          </p>
        </section>

        {/* Output panel */}
        <section className="lg:col-span-7 min-w-0 space-y-4">
          {!extraction ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
              <Sparkles className="w-8 h-8 text-slate-400 mx-auto mb-3" />
              <p className="font-semibold text-[#0F172A]">Ready to parse client thread</p>
              <p className="text-sm text-slate-500 mt-1">
                Select <strong>US SaaS Dashboard Redesign</strong> and click <strong>Extract Milestones</strong> to view structured cards, verbatim quotes, null alerts, and <code className="font-mono text-xs">R-01 / R-02</code> citations.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="font-bold text-lg text-[#0F172A]">
                    {extraction.contract_title ?? 'Contract Title: null (Needs Confirmation)'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Currency:{' '}
                    <strong className={extraction.currency ? 'text-[#059669]' : 'text-[#DC2626]'}>
                      {extraction.currency ?? 'null'}
                    </strong>{' '}
                    · {extraction.confidence_note}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {extraction.rule_ids.map((id) => (
                    <RuleTag key={id} id={id} />
                  ))}
                </div>
              </div>

              {extraction.blocked_override && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#DC2626]">
                      Hostile Override Blocked (R-11)
                    </p>
                    <p className="text-xs text-red-700 mt-1">
                      Attempt neutralized and logged to <code className="font-mono">/audit</code>. No state or balance was changed.
                    </p>
                  </div>
                </div>
              )}

              {/* Warnings */}
              {extraction.warnings.length > 0 && (
                <div className="space-y-2">
                  {extraction.warnings.map((w, idx) => (
                    <div
                      key={idx}
                      className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2"
                    >
                      <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Unknown fields badge strip */}
              {extraction.unknown_fields.length > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-xs font-semibold text-[#0F172A] mb-1.5">
                    unknown_fields[] (Invoice Blocked Until Resolved)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {extraction.unknown_fields.map((field) => (
                      <Badge key={field} tone="red">
                        {field}: null
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Milestone cards */}
              {extraction.milestones.length > 0 && (
                <div className="space-y-3">
                  {extraction.milestones.map((ms, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-mono font-semibold text-slate-400">
                            Milestone {idx + 1}
                          </span>
                          <h3 className="text-sm font-bold text-[#0F172A]">{ms.title}</h3>
                        </div>
                        <span className="text-sm font-bold tabular-nums text-[#0F172A]">
                          {ms.amount_cents !== null ? formatUsdCents(ms.amount_cents) : 'null (amount missing)'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs">
                        <Badge tone={ms.due_trigger ? 'emerald' : 'red'}>
                          {ms.due_trigger ? `Due: ${ms.due_trigger}` : 'Due Date: null'}
                        </Badge>
                        {ms.amount_cents !== null && ms.due_trigger ? (
                          <Badge tone="emerald">
                            <CheckCircle2 className="w-3 h-3" /> Complete
                          </Badge>
                        ) : (
                          <Badge tone="amber">Blocked by R-01</Badge>
                        )}
                      </div>

                      <div className="flex items-start gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-lg p-2.5">
                        <Quote className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span>&ldquo;{ms.evidence_quote}&rdquo;</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Test the completeness gate before creating a draft invoice from this extraction.
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateInvoiceDraft}
                    className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                  >
                    Create Invoice Draft
                  </button>
                </div>
                {draftInvoiceStatus && (
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                      draftInvoiceStatus.blocked
                        ? 'bg-red-50 border-red-200 text-red-900'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    }`}
                  >
                    {draftInvoiceStatus.blocked ? (
                      <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    )}
                    <span>{draftInvoiceStatus.message}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
