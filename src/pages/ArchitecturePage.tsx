import { Badge, FallbackModeBadge } from '../components/Badge';

export function ArchitecturePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
          Real vs. Simulated Boundaries &amp; Agent Harness
        </h1>
        <p className="text-sm text-slate-600">
          Inline SVG diagram showing exactly what runs deterministically in the browser today versus planned production infrastructure.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge tone="ink">System Architecture</Badge>
          <FallbackModeBadge />
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs overflow-x-auto">
        <svg
          viewBox="0 0 920 380"
          className="w-full min-w-[700px] h-auto"
          role="img"
          aria-label="RemitDesk AI architecture diagram showing real deterministic browser modules and simulated future cloud boundaries"
        >
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
            </marker>
          </defs>

          {/* Outer Real Browser Boundary */}
          <rect x="16" y="16" width="600" height="348" rx="16" fill="#F8FAFC" stroke="#059669" strokeWidth="2" />
          <text x="34" y="42" fill="#059669" fontSize="13" fontWeight="700">
            REAL IN THIS DEMO — Client-Side Deterministic Runtime (Zero Secrets)
          </text>

          {/* Agent A */}
          <rect x="38" y="68" width="165" height="92" rx="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          <text x="120" y="94" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">Agent A: Intake</text>
          <text x="120" y="114" textAnchor="middle" fill="#475569" fontSize="10">src/ai/harness.ts</text>
          <text x="120" y="130" textAnchor="middle" fill="#D97706" fontSize="9.5">Fallback parser (no LLM key)</text>
          <text x="120" y="146" textAnchor="middle" fill="#64748B" fontSize="9.5">Read-only lookupRules</text>

          {/* Deterministic Validator */}
          <rect x="234" y="68" width="170" height="92" rx="12" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
          <text x="319" y="94" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">Deterministic Core</text>
          <text x="319" y="114" textAnchor="middle" fill="#065F46" fontSize="10">src/engine/ (int cents/paisa)</text>
          <text x="319" y="130" textAnchor="middle" fill="#065F46" fontSize="9.5">Rules R-01..R-12 &amp; Bounds</text>
          <text x="319" y="146" textAnchor="middle" fill="#065F46" fontSize="9.5">State Machine + Idempotency</text>

          {/* Human Gate */}
          <rect x="434" y="68" width="160" height="92" rx="12" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.5" />
          <text x="514" y="94" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">Human Approval Gate</text>
          <text x="514" y="114" textAnchor="middle" fill="#92400E" fontSize="10">Explicit UI Click (R-07)</text>
          <text x="514" y="130" textAnchor="middle" fill="#92400E" fontSize="9.5">Late fees &bull; COs &bull; Caps</text>
          <text x="514" y="146" textAnchor="middle" fill="#92400E" fontSize="9.5">Appends to /audit</text>

          {/* Agent B */}
          <rect x="38" y="210" width="260" height="84" rx="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          <text x="168" y="236" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">Agent B: Change Order &amp; Notice Drafter</text>
          <text x="168" y="256" textAnchor="middle" fill="#475569" fontSize="10">Read-only summary &bull; human_send_required: true</text>
          <text x="168" y="274" textAnchor="middle" fill="#DC2626" fontSize="9.5">Forbidden: auto-send, mutate state, alter math</text>

          {/* Storage & Eval */}
          <rect x="334" y="210" width="260" height="84" rx="12" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
          <text x="464" y="236" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">Local Storage + Eval Suite (E1–E10)</text>
          <text x="464" y="256" textAnchor="middle" fill="#475569" fontSize="10">src/lib/storage.ts (in-memory fallback)</text>
          <text x="464" y="274" textAnchor="middle" fill="#059669" fontSize="9.5">19 Synthetic Demo Records &bull; Vitest verified</text>

          {/* Arrows inside real boundary */}
          <line x1="203" y1="114" x2="232" y2="114" stroke="#475569" strokeWidth="1.8" markerEnd="url(#arrow)" />
          <line x1="404" y1="114" x2="432" y2="114" stroke="#475569" strokeWidth="1.8" markerEnd="url(#arrow)" />
          <line x1="514" y1="160" x2="514" y2="208" stroke="#475569" strokeWidth="1.8" markerEnd="url(#arrow)" />
          <line x1="334" y1="252" x2="300" y2="252" stroke="#475569" strokeWidth="1.8" markerEnd="url(#arrow)" />

          {/* Planned / Simulated Boundary */}
          <rect x="646" y="16" width="258" height="348" rx="16" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 5" />
          <text x="664" y="42" fill="#475569" fontSize="12" fontWeight="700">
            SIMULATED / FUTURE PROD
          </text>

          <rect x="668" y="68" width="214" height="68" rx="10" fill="#F1F5F9" stroke="#94A3B8" />
          <text x="775" y="96" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="600">Postgres + RLS (docs/schema.sql)</text>
          <text x="775" y="114" textAnchor="middle" fill="#475569" fontSize="9.5">Tenant-isolated by workspace_id</text>

          <rect x="668" y="156" width="214" height="68" rx="10" fill="#F1F5F9" stroke="#94A3B8" />
          <text x="775" y="184" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="600">Server-Side LLM Gateway</text>
          <text x="775" y="202" textAnchor="middle" fill="#475569" fontSize="9.5">Constrained JSON extraction</text>

          <rect x="668" y="244" width="214" height="68" rx="10" fill="#F1F5F9" stroke="#94A3B8" />
          <text x="775" y="272" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="600">Live FX &amp; AD Bank Feeds</text>
          <text x="775" y="290" textAnchor="middle" fill="#475569" fontSize="9.5">Real-time mid-market &amp; PRC APIs</text>

          <line x1="616" y1="252" x2="666" y2="102" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" markerEnd="url(#arrow)" />
        </svg>
      </section>

      <div className="grid md:grid-cols-2 gap-4 text-sm">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <h2 className="font-bold text-[#0F172A] mb-2">Real Today</h2>
          <p className="text-slate-600 text-xs leading-relaxed">
            Deterministic integer payout/FX/late-fee/deductible math (<code className="font-mono">src/engine/math.ts</code>), state machine &amp; immutable reconciled totals (<code className="font-mono">src/engine/stateMachine.ts</code>), idempotency/bounds guards (<code className="font-mono">R-05/R-06</code>), transparent fallback Agent A/B pipeline (<code className="font-mono">src/ai/harness.ts</code>), and runnable 10-case eval suite (<code className="font-mono">src/ai/evalSuite.ts</code>).
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <h2 className="font-bold text-[#0F172A] mb-2">Simulated / Blueprinted</h2>
          <p className="text-slate-600 text-xs leading-relaxed">
            Cloud database persistence (modeled in <code className="font-mono">docs/schema.sql</code>), multi-tenant OAuth authentication, live server-side LLM API calls, email sending (Agent B drafts only), and live Payoneer/Wise/SWIFT/AD Bank API integrations.
          </p>
        </div>
      </div>
    </div>
  );
}
