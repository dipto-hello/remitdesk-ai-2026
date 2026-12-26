import { useState } from 'react';
import { Globe2, MapPin, TrendingUp } from 'lucide-react';
import { Badge, ProjectionBadge } from '../components/Badge';
import { LaunchKitCard } from '../components/LaunchKitCard';

type TabKey = '5yr' | 'local' | 'national' | 'global';

const YEARS = [
  {
    year: 'Year 1',
    scope: 'Dhaka',
    solo: '1,500 × US$180 = US$270K',
    agency: '120 × US$1,200 = US$144K',
    tax: '—',
    total: 'US$414K',
    totalNum: 0.414,
  },
  {
    year: 'Year 2',
    scope: 'Bangladesh',
    solo: '10,000 × US$180 = US$1.8M',
    agency: '1,000 × US$1,200 = US$1.2M',
    tax: '5,000 × US$80 = US$400K',
    total: 'US$3.4M',
    totalNum: 3.4,
  },
  {
    year: 'Year 3',
    scope: 'South/SE Asia',
    solo: '45,000 × US$200 = US$9M',
    agency: '4,500 × US$1,200 = US$5.4M',
    tax: '30,000 × US$120 = US$3.6M',
    total: 'US$18M',
    totalNum: 18,
  },
  {
    year: 'Year 4',
    scope: 'Multi-Region',
    solo: '120,000 × US$220 = US$26.4M',
    agency: '12,000 × US$1,400 = US$16.8M',
    tax: '60,000 × US$130 = US$7.8M',
    total: 'US$51M',
    totalNum: 51,
  },
  {
    year: 'Year 5',
    scope: 'Global',
    solo: '200,000 × US$240 = US$48M',
    agency: '20,000 × US$1,600 = US$32M',
    tax: '100,000 × US$200 = US$20M',
    total: 'US$100M',
    totalNum: 100,
  },
];

const GLOBAL_COUNTRIES = [
  {
    country: 'Philippines',
    ui: 'English / Tagalog UI',
    currency: 'PHP',
    taxCompliance: 'BIR 8% Optional Flat Tax & official-receipt tracking',
    privacy: 'Data Privacy Act (RA 10173)',
    residency: 'Singapore cloud residency',
  },
  {
    country: 'Pakistan',
    ui: 'English / Urdu UI',
    currency: 'PKR',
    taxCompliance: 'FBR / PSEB IT-export PRC & reduced withholding tax docs',
    privacy: 'PECA governance',
    residency: 'Singapore / MENA cloud residency',
  },
  {
    country: 'Brazil',
    ui: 'Portuguese (pt-BR) UI',
    currency: 'BRL',
    taxCompliance: 'Receita Federal MEI / Simples Nacional Nota Fiscal & FX spread tracking',
    privacy: 'LGPD compliance',
    residency: 'Sao Paulo cloud residency',
  },
];

export function PitchDeckPage() {
  const [tab, setTab] = useState<TabKey>('5yr');

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: '5yr', label: '5-Year Projection' },
    { key: 'local', label: 'Local (Dhaka)' },
    { key: 'national', label: 'National (Bangladesh)' },
    { key: 'global', label: 'Global (3 Countries)' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            US$100M 5-Year Projection &amp; Global Roadmap
          </h1>
          <p className="text-sm text-slate-600">
            Every revenue, subscriber, margin, and market figure below is labeled <strong>Projection</strong> — not historical traction or guaranteed outcome.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">F9 · Business &amp; Expansion</Badge>
            <ProjectionBadge />
          </div>
        </div>
      </div>

      {/* Tab buttons */}
      <div className="inline-flex flex-wrap bg-white border border-slate-200 rounded-xl p-1 gap-1 shadow-xs">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              tab === t.key
                ? 'bg-[#0F172A] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === '5yr' && (
        <div className="space-y-6">
          {/* Unit Economics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Solo Pro Annual</span>
                <ProjectionBadge />
              </div>
              <p className="text-xl font-bold tabular-nums text-[#0F172A] mt-1">US$180 &rarr; $240</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Agency Studio (2–15 seats)</span>
                <ProjectionBadge />
              </div>
              <p className="text-xl font-bold tabular-nums text-[#0F172A] mt-1">US$1,200 &rarr; $1,600</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Cost-to-Serve (Solo)</span>
                <ProjectionBadge />
              </div>
              <p className="text-xl font-bold tabular-nums text-[#0F172A] mt-1">US$28.80/yr</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Gross Margin</span>
                <ProjectionBadge />
              </div>
              <p className="text-xl font-bold tabular-nums text-[#059669] mt-1">~88% SaaS / ~78% Mix</p>
            </div>
          </div>

          {/* Revenue Table + SVG Bar Chart */}
          <div className="grid lg:grid-cols-12 gap-6">
            <section className="lg:col-span-8 min-w-0 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs overflow-x-auto">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-base text-[#0F172A] inline-flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#059669]" />
                  5-Year ARR Breakdown (Projection)
                </h2>
                <ProjectionBadge />
              </div>
              <table className="w-full text-left text-xs sm:text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-2 font-medium">Year (Scope)</th>
                    <th className="py-2 px-2 font-medium">Solo Pro</th>
                    <th className="py-2 px-2 font-medium">Agency Studio</th>
                    <th className="py-2 px-2 font-medium">Tax / FX Packs</th>
                    <th className="py-2 pl-2 font-medium text-right">Total (Projection)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {YEARS.map((y) => (
                    <tr key={y.year} className={y.year === 'Year 5' ? 'bg-emerald-50/50 font-semibold' : ''}>
                      <td className="py-3 pr-2 text-[#0F172A]">
                        {y.year} <span className="text-xs text-slate-500 font-normal">({y.scope})</span>
                      </td>
                      <td className="py-3 px-2 text-slate-700">{y.solo}</td>
                      <td className="py-3 px-2 text-slate-700">{y.agency}</td>
                      <td className="py-3 px-2 text-slate-700">{y.tax}</td>
                      <td className="py-3 pl-2 text-right font-bold text-[#059669]">{y.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] text-slate-500 mt-3">
                Year 5 Projection Sum check: US$48M + US$32M + US$20M = <strong>US$100M</strong>. Key risks: churn, tax-law edits, FX fee compression, and CAC.
              </p>
            </section>

            <section className="lg:col-span-4 min-w-0 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-bold text-sm text-[#0F172A]">ARR Growth Curve</h2>
                <ProjectionBadge />
              </div>
              <svg viewBox="0 0 360 240" className="w-full h-auto" role="img" aria-label="5-year ARR projection bar chart from US$0.414M to US$100M">
                {[0, 25, 50, 75, 100].map((tick) => {
                  const yPos = 190 - Math.round((tick / 100) * 150);
                  return (
                    <g key={tick}>
                      <line
                        x1="44"
                        y1={yPos}
                        x2="346"
                        y2={yPos}
                        stroke={tick === 0 ? '#CBD5E1' : '#E2E8F0'}
                        strokeWidth={tick === 0 ? 1.5 : 1}
                        strokeDasharray={tick === 0 ? undefined : '4 4'}
                      />
                      <text x="38" y={yPos + 3.5} textAnchor="end" fill="#64748B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                        ${tick}M
                      </text>
                    </g>
                  );
                })}
                {YEARS.map((y, idx) => {
                  const maxH = 150;
                  const h = Math.max(4, Math.round((y.totalNum / 100) * maxH));
                  const x = 56 + idx * 58;
                  const topY = 190 - h;
                  return (
                    <g key={y.year}>
                      <rect x={x} y={topY} width="38" height={h} rx="5" fill={idx === 4 ? '#059669' : '#0F172A'} />
                      <text x={x + 19} y={topY - 6} textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        {y.total}
                      </text>
                      <text x={x + 19} y="208" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="600">
                        Y{idx + 1}
                      </text>
                    </g>
                  );
                })}
                <text x="195" y="229" textAnchor="middle" fill="#64748B" fontSize="9.5">
                  Projection horizon (Dhaka &rarr; Global)
                </text>
              </svg>
              <p className="text-[11px] text-slate-500 text-center">Projection — illustrative 5-year scaling trajectory.</p>
            </section>
          </div>
        </div>
      )}

      {tab === 'local' && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#059669]" />
            <h2 className="text-xl font-bold text-[#0F172A]">Local Launch — Dhaka (Year 1 Projection)</h2>
            <ProjectionBadge />
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700 list-disc list-inside leading-relaxed">
            <li>First 50 pilots across <strong>Dhanmondi, Mirpur, Banani, and Uttara</strong> freelance studios.</li>
            <li>Bilingual English + Bangla UI labels tailored to everyday Banglish client messaging.</li>
            <li>Mobile-first Android UX engineered for intermittent 4G connectivity.</li>
            <li>AD Bank PRC &amp; Bangladesh Income Tax Act 2023 recordkeeping templates (alignment target, not legal/CA advice).</li>
          </ul>
        </section>
      )}

      {tab === 'national' && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#059669]" />
            <h2 className="text-xl font-bold text-[#0F172A]">National Rollout — Bangladesh (Year 2 Projection)</h2>
            <ProjectionBadge />
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700 list-disc list-inside leading-relaxed">
            <li>Expand beyond Dhaka into <strong>Chattogram, Sylhet, Rajshahi, and Khulna</strong> IT export hubs.</li>
            <li>Local BDT subscription billing via <strong>bKash, SSLCommerz, and local debit/credit cards</strong>.</li>
            <li>Partner co-distribution with Chartered Accountant (CA) firms and BASIS freelance communities.</li>
            <li>NBR annual return documentation packet templates built around PRC verification and Sixth Schedule proof rules.</li>
          </ul>
        </section>
      )}

      {tab === 'global' && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-[#059669]" />
            <h2 className="text-xl font-bold text-[#0F172A]">Global Expansion Specs — 3 Countries (Projection)</h2>
            <ProjectionBadge />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {GLOBAL_COUNTRIES.map((c) => (
              <article key={c.country} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-[#0F172A]">{c.country}</h3>
                  <Badge tone="emerald">{c.currency}</Badge>
                </div>
                <dl className="space-y-2 text-xs text-slate-700">
                  <div>
                    <dt className="font-semibold text-slate-500 uppercase tracking-wide text-[10px]">Localization</dt>
                    <dd>{c.ui}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500 uppercase tracking-wide text-[10px]">Tax &amp; Export Compliance</dt>
                    <dd>{c.taxCompliance}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500 uppercase tracking-wide text-[10px]">Privacy Law</dt>
                    <dd>{c.privacy}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500 uppercase tracking-wide text-[10px]">Data Residency</dt>
                    <dd>{c.residency}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      )}

      <LaunchKitCard />
    </div>
  );
}
