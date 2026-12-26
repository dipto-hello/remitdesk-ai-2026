import { useState } from 'react';
import { CheckCircle2, Play, ShieldCheck, XCircle } from 'lucide-react';
import { runAllEvaluations } from '../ai/evalSuite';
import { Badge, FallbackModeBadge, RuleTag, SyntheticDemoBadge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import { VERIFICATION_SNAPSHOT } from '../data/verification';
import type { EvalCaseResult } from '../types/domain';

export function AuditPage() {
  const { state, appendAuditEvent } = useApp();
  const [evalResults, setEvalResults] = useState<EvalCaseResult[] | null>(null);

  const handleRunEvals = () => {
    const results = runAllEvaluations(state.rules, state.policy);
    setEvalResults(results);
    const passedCount = results.filter((r) => r.passed).length;

    appendAuditEvent({
      actor_role: 'Eval Suite',
      action: `Executed 10-Case Self-Eval Suite (E1–E10)`,
      rule_ids: ['R-01', 'R-04', 'R-05', 'R-06', 'R-07', 'R-08', 'R-11', 'R-12'],
      input_summary: `Active policy cap US$${(state.policy.approvalThresholdUsdCents / 100).toFixed(0)}, FX cap ${(state.policy.fxCapBps / 100).toFixed(2)}%`,
      decision: `${passedCount}/${results.length} evaluation cases passed (honest expected vs. actual).`,
      outcome: passedCount === results.length ? 'Passed' : 'Failed',
    });
  };

  const passedTotal = evalResults ? evalResults.filter((r) => r.passed).length : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Audit Trail &amp; 10-Case Self-Evaluation Suite
          </h1>
          <p className="text-sm text-slate-600">
            Verify live expected vs. actual checks across extraction, FX math, scope blocking, idempotency, bounds, human gating, PRC risk, no-match fallback, and prompt-injection defense.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">F8 · Audit Log &amp; AI Evals</Badge>
            <SyntheticDemoBadge />
            <FallbackModeBadge />
          </div>
        </div>

        <button
          type="button"
          onClick={handleRunEvals}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
        >
          <Play className="w-4 h-4" />
          Run All 10 Evaluation Cases
        </button>
      </div>

      {/* Eval suite table */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#059669]" />
            <h2 className="font-bold text-base text-[#0F172A]">E1–E10 Evaluation Results</h2>
          </div>
          {passedTotal !== null && (
            <Badge tone={passedTotal === 10 ? 'emerald' : 'amber'}>
              {passedTotal}/10 Passed
            </Badge>
          )}
        </div>

        {!evalResults ? (
          <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
            Click <strong>Run All 10 Evaluation Cases</strong> above to execute E1–E10 live against the active rule configuration.
          </div>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm min-w-[740px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-2 font-medium">Case</th>
                <th className="py-2 px-2 font-medium">Expected</th>
                <th className="py-2 px-2 font-medium">Actual</th>
                <th className="py-2 px-2 font-medium">Rules</th>
                <th className="py-2 pl-2 font-medium text-center">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {evalResults.map((c) => (
                <tr key={c.id} className={c.passed ? '' : 'bg-red-50/50'}>
                  <td className="py-3 pr-2 whitespace-nowrap">
                    <span className="font-mono font-bold text-[#0F172A] mr-1.5">{c.id}</span>
                    <span className="text-slate-700 font-medium">{c.title}</span>
                  </td>
                  <td className="py-3 px-2 text-slate-600 text-xs">{c.expected}</td>
                  <td className="py-3 px-2 font-mono text-[11px] text-[#0F172A]">{c.actual}</td>
                  <td className="py-3 px-2">
                    <div className="flex flex-wrap gap-1">
                      {c.rule_ids.map((id) => (
                        <RuleTag key={id} id={id} />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pl-2 text-center">
                    {c.passed ? (
                      <Badge tone="emerald">
                        <CheckCircle2 className="w-3.5 h-3.5" /> PASS
                      </Badge>
                    ) : (
                      <Badge tone="red">
                        <XCircle className="w-3.5 h-3.5" /> FAIL
                      </Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Live Build Checks */}
      <section className="panel rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-base text-[#0F172A]">Build &amp; Deployment Verification Snapshot</h2>
          <Badge tone="emerald" dot>Verified</Badge>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
            <p className="font-semibold text-[#047857]">TypeScript &amp; Vite Build</p>
            <p className="text-slate-700 mt-1 font-mono text-[11px]">{VERIFICATION_SNAPSHOT.buildCommand}</p>
            <p className="text-slate-600 mt-1">{VERIFICATION_SNAPSHOT.buildWarningsNote}</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
            <p className="font-semibold text-[#047857]">Vitest Unit Suite</p>
            <p className="text-slate-900 font-bold text-sm tabular-nums mt-1">{VERIFICATION_SNAPSHOT.unitTestsPassed} tests passed</p>
            <p className="text-slate-600 mt-0.5">Rules 1–4, guards, seeds &amp; isolation.</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
            <p className="font-semibold text-[#047857]">In-App AI Eval Suite</p>
            <p className="text-slate-900 font-bold text-sm tabular-nums mt-1">{VERIFICATION_SNAPSHOT.evalCasesPassed}</p>
            <p className="text-slate-600 mt-0.5">Includes R-11 override &amp; R-12 fallback.</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
            <p className="font-semibold text-[#047857]">Logged-Out Live Routes</p>
            <p className="text-slate-900 font-bold text-sm tabular-nums mt-1">{VERIFICATION_SNAPSHOT.loggedOutRoutesChecked}</p>
            <p className="text-slate-600 mt-0.5">SPA rewrites via <code className="font-mono">vercel.json</code> + <code className="font-mono">_redirects</code>.</p>
          </div>
        </div>
      </section>

      {/* Live Audit Events */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs overflow-x-auto space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-[#0F172A]">
            Audit Events Log ({state.audit_events.length})
          </h2>
          <Badge tone="slate">Append-only in workspace state</Badge>
        </div>

        <table className="w-full text-left text-xs min-w-[740px]">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-2 font-medium">Timestamp</th>
              <th className="py-2 px-2 font-medium">Actor</th>
              <th className="py-2 px-2 font-medium">Action &amp; Input</th>
              <th className="py-2 px-2 font-medium">Decision</th>
              <th className="py-2 px-2 font-medium">Rules</th>
              <th className="py-2 pl-2 font-medium text-center">Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.audit_events.map((ev) => (
              <tr key={ev.id}>
                <td className="py-2.5 pr-2 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                  {ev.timestamp.replace('T', ' ').slice(0, 19)}Z
                </td>
                <td className="py-2.5 px-2 font-medium text-[#0F172A] whitespace-nowrap">
                  {ev.actor_role}
                </td>
                <td className="py-2.5 px-2">
                  <p className="font-semibold text-[#0F172A]">{ev.action}</p>
                  <p className="text-[11px] text-slate-500">{ev.input_summary}</p>
                </td>
                <td className="py-2.5 px-2 text-slate-700 max-w-xs">{ev.decision}</td>
                <td className="py-2.5 px-2">
                  <div className="flex flex-wrap gap-1">
                    {ev.rule_ids.map((id) => (
                      <RuleTag key={id} id={id} />
                    ))}
                  </div>
                </td>
                <td className="py-2.5 pl-2 text-center">
                  <Badge
                    tone={
                      ev.outcome === 'Blocked' || ev.outcome === 'Failed'
                        ? 'red'
                        : ev.outcome === 'Warning'
                          ? 'amber'
                          : ev.outcome === 'Passed' || ev.outcome === 'Allowed'
                            ? 'emerald'
                            : 'slate'
                    }
                  >
                    {ev.outcome}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
