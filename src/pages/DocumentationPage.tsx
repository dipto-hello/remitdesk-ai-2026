import { Badge } from '../components/Badge';

const ROUTE_LIST = [
  '/', '/app', '/app/payout', '/app/contracts', '/app/invoices', '/app/tax',
  '/features', '/demo-user', '/demo-admin', '/admin', '/data', '/security',
  '/architecture', '/presentation', '/pitchdeck', '/audit', '/documentation', '/prompt',
];

export function DocumentationPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
          RemitDesk AI Setup, Formulas &amp; Routes
        </h1>
        <p className="text-sm text-slate-600">
          Reference guide for developers and users inspecting the deterministic engine and public routes.
        </p>
        <div className="pt-1">
          <Badge tone="ink">Technical Documentation</Badge>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <h2 className="font-bold text-base text-[#0F172A]">Local Setup &amp; Test Commands</h2>
          <pre className="bg-[#0F172A] text-slate-100 rounded-xl p-4 text-xs font-mono leading-relaxed overflow-x-auto">
{`npm install
npm run dev
npm test        # vitest run
npm run build   # tsc --noEmit && vite build`}
          </pre>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <h2 className="font-bold text-base text-[#0F172A]">Deterministic Integer Formulas</h2>
          <ul className="space-y-2 text-xs text-slate-700 font-mono">
            <li>rail_fee_cents = round(gross * rail_fee_bps / 10000)</li>
            <li>net_usd_cents = gross - rail_fee_cents - flat_wire_cents</li>
            <li>effective_rate_paisa = round(mid_paisa * (10000 - fx_spread_bps) / 10000)</li>
            <li>net_bdt_paisa = round(net_usd_cents * effective_rate_paisa / 100)</li>
            <li>late_fee = min(round(inv * rate_bps * months / 10000), round(inv * cap_bps / 10000))</li>
            <li>deductible = eligible &amp;&amp; proof ? round(amt * biz_bps * claim_bps / 1e8) : 0</li>
          </ul>
        </section>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
        <h2 className="font-bold text-base text-[#0F172A]">Public SPA Routes ({ROUTE_LIST.length})</h2>
        <div className="flex flex-wrap gap-2">
          {ROUTE_LIST.map((r) => (
            <code
              key={r}
              className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-mono text-[#0F172A]"
            >
              {r}
            </code>
          ))}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-2 text-sm text-slate-600">
        <h2 className="font-bold text-base text-[#0F172A]">Scope Limits</h2>
        <p>
          Open browser demo with Synthetic Demo Data only. Regulatory notes reference Bangladesh Income Tax Act 2023 and Bangladesh Bank FERA 1947 PRC/ERQ practices as design alignment targets — not legal, CA, or tax advice.
        </p>
      </section>
    </div>
  );
}
