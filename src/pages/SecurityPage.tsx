import { AlertTriangle, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { Badge, FallbackModeBadge } from '../components/Badge';

export function SecurityPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
          Security Posture &amp; Responsible AI Disclosure
        </h1>
        <p className="text-sm text-slate-600">
          Clear distinction between this open zero-login browser demo and planned multi-tenant production controls.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge tone="emerald">
            <ShieldCheck className="w-3.5 h-3.5" />
            Security, Privacy &amp; Responsible AI
          </Badge>
          <FallbackModeBadge />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#059669]" />
            <h2 className="font-bold text-base text-[#0F172A]">Demo vs. Production Boundaries</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-700">
            <li><strong>Open Browser Demo:</strong> No login walls, no shared passwords, no API keys in the client bundle, local storage with automatic in-memory fallback.</li>
            <li><strong>Planned Production Auth:</strong> Tenant-scoped OAuth/OIDC sessions paired with Postgres Row-Level Security (RLS) keyed on <code className="font-mono text-xs">workspace_id</code> (<code className="font-mono text-xs">docs/schema.sql</code>).</li>
            <li><strong>Hosting Residency:</strong> Configurable — Planned Bangladesh/Singapore Regional Deployment.</li>
          </ul>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#059669]" />
            <h2 className="font-bold text-base text-[#0F172A]">Input Bounds, XSS &amp; Prompt Defense</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-700">
            <li><strong>Numeric Bounds (R-06):</strong> Strict integer validation rejects <code className="font-mono text-xs">amount &lt;= 0</code>, <code className="font-mono text-xs">FX &lt;= 0</code>, fees &ge; 50%, and flat wire &ge; net USD.</li>
            <li><strong>Chat Cap &amp; XSS:</strong> 1,500-character limit on untrusted chats; pure React text rendering only (zero <code className="font-mono text-xs">dangerouslySetInnerHTML</code>).</li>
            <li><strong>Override Defense (R-11):</strong> Hostile phrases attempting to bypass rules or mark invoices paid at US$0 are blocked and logged to <code className="font-mono text-xs">/audit</code>.</li>
          </ul>
        </section>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-[#059669]" />
          <h2 className="font-bold text-lg text-[#0F172A]">Responsible AI Principles</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
            <h3 className="font-semibold text-[#0F172A]">Bias &amp; Fairness Risks</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Informal Banglish phrasing may extract at lower confidence than formal US/EU English SOWs. All missing fields default safely to <code className="font-mono">null</code> rather than hallucinating values. Payment rail comparisons are ranked neutrally by deterministic Net BDT credit.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
            <h3 className="font-semibold text-[#0F172A]">Explainability</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every extraction cites verbatim client quotes, matching <code className="font-mono">R-xx</code> rules, and explicit integer math steps (cents, paisa, bps). Zero black-box LLM arithmetic.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
            <h3 className="font-semibold text-[#0F172A]">Human Override &amp; Audit</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Invoices &ge; admin threshold, late-fee notices, Change Orders, and write-offs require explicit human clicks and append an entry to <code className="font-mono">/audit</code>. Agent B never auto-sends emails.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-950 space-y-1">
          <p className="font-bold">Known Limitations</p>
          <p>
            1) Runs in transparent <strong>AI Unavailable — Deterministic Fallback Mode</strong> with zero server LLM keys.
            2) FX rates and rail fee schedules are synthetic demo snapshots.
            3) Bangladesh Income Tax Act 2023 and Bangladesh Bank FERA 1947 PRC/ERQ references are design alignment targets — <strong>NOT legal, CA, or tax advice</strong>.
          </p>
        </div>
      </section>
    </div>
  );
}
