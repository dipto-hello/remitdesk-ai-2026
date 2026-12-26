import { Badge, FallbackModeBadge } from '../components/Badge';

export function PromptPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
          Prompt &amp; Agent Harness Summary
        </h1>
        <p className="text-sm text-slate-600">
          Transparent summary of the RemitDesk AI agent boundaries and system design (no fabricated chat transcripts).
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge tone="ink">Architecture Summary</Badge>
          <FallbackModeBadge />
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 text-sm text-slate-700 leading-relaxed">
        <div>
          <h2 className="font-bold text-base text-[#0F172A] mb-1">Core Design Contract</h2>
          <p>
            RemitDesk AI splits work cleanly between unstructured parsing/drafting and deterministic integer-unit TypeScript math. Neither Agent A nor Agent B is allowed to compute totals, alter balances, store raw chat text as instructions, or call external URLs.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
            <h3 className="font-bold text-[#0F172A]">Agent A — Extractor</h3>
            <p className="text-xs text-slate-600">
              Parses pasted threads (&le;1,500 chars) into strict JSON containing <code className="font-mono">contract_title</code>, <code className="font-mono">currency</code>, <code className="font-mono">milestones[]</code> with verbatim quotes, <code className="font-mono">scope_creep_detected</code>, <code className="font-mono">unknown_fields[]</code>, and <code className="font-mono">rule_ids[]</code>. Unknowns remain <code className="font-mono">null</code>. Tool: read-only <code className="font-mono">lookupRules</code>.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
            <h3 className="font-bold text-[#0F172A]">Agent B — Drafter</h3>
            <p className="text-xs text-slate-600">
              Produces Change Order drafts (<code className="font-mono">R-04</code>) and overdue reminder drafts (<code className="font-mono">R-07/R-10</code>) from validated state. Always returns <code className="font-mono">human_send_required: true</code> and never auto-sends or modifies numbers.
            </p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900">
          <strong>Runtime Disclosure:</strong> With zero client-side LLM keys, the app executes the transparent local parser inside <code className="font-mono">src/ai/harness.ts</code> and explicitly displays <em>&ldquo;AI Unavailable — Deterministic Fallback Mode&rdquo;</em>.
        </div>
      </section>
    </div>
  );
}
