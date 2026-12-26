import { Link } from 'react-router-dom';
import { ArrowRight, Presentation } from 'lucide-react';
import { Badge, ProjectionBadge, SyntheticDemoBadge } from '../components/Badge';

const SLIDES = [
  {
    n: '01',
    title: 'Problem: Hidden FX Leakage & Tax Chaos',
    points: [
      'Bangladeshi US/EU freelancers & 2–5 person studios start deals in messy WhatsApp/Slack/email threads.',
      'Illustrative estimate: unpriced scope creep eats 15%–25% of sprint hours; FX spreads cost BDT 12k–30k/mo on US$3,000 billings.',
      'Missing AD Bank PRCs and uncategorized receipts cause 10+ hours of tax stress.',
    ],
    cta: { label: 'Open Landing Overview', to: '/' },
  },
  {
    n: '02',
    title: 'Live Product: Intake -> Scope Lock -> Net BDT',
    points: [
      'F1 extracts milestone cards with verbatim quotes, null alerts, and R-01/R-02 citations.',
      'F2 computes exact integer-unit Payoneer payout: US$2,400 -> BDT 272,376.00 net (BDT 6,984.00 spread loss; 5.43% leakage).',
      'F3 blocks "free iOS + dark mode" scope creep citing R-04 and drafts a priced Change Order.',
    ],
    cta: { label: 'Launch F1–F3 Workspace', to: '/app' },
  },
  {
    n: '03',
    title: 'Trust, Approval Gates & Self-Evaluation',
    points: [
      'F4 gates INV-2026-004 (US$4,800, 35d overdue) late-fee notice (US$72.00) behind human approval + /audit log.',
      'F5 rejects duplicate idempotency keys (R-05) and negative amounts (R-06) with zero balance change.',
      'F8 executes E1–E10 live evaluation suite including prompt-injection override defense (R-11).',
    ],
    cta: { label: 'Run E1–E10 Suite', to: '/audit' },
  },
  {
    n: '04',
    title: 'US$100M 5-Year Projection & Global Path',
    points: [
      'Projection: Y1 US$414K -> Y2 US$3.4M -> Y3 US$18M -> Y4 US$51M -> Y5 US$100M.',
      '~88% SaaS gross margin (~78% blended); Solo Pro cost-to-serve US$28.80/yr.',
      'Expansion: Dhaka -> National Bangladesh -> Philippines, Pakistan, and Brazil.',
    ],
    cta: { label: 'Open /pitchdeck (F9)', to: '/pitchdeck' },
  },
];

export function PresentationPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Interactive Product Walkthrough
          </h1>
          <p className="text-sm text-slate-600">
            4-slide live walkthrough linking directly into the working routes.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="ink">
              <Presentation className="w-3.5 h-3.5" />
              Live-Linked Walkthrough
            </Badge>
            <SyntheticDemoBadge />
            <ProjectionBadge />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {SLIDES.map((s) => (
          <article
            key={s.n}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4"
          >
            <div>
              <span className="text-xs font-mono font-bold text-[#059669]">SLIDE {s.n}</span>
              <h2 className="text-xl font-bold text-[#0F172A] mt-1">{s.title}</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 list-disc list-inside leading-relaxed">
                {s.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
            <div>
              <Link
                to={s.cta.to}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800"
              >
                {s.cta.label}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
