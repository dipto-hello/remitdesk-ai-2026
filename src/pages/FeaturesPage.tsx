import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Badge, SyntheticDemoBadge } from '../components/Badge';
import { FEATURE_CLAIMS } from '../data/seeds';

export function FeaturesPage() {
  const builtCount = FEATURE_CLAIMS.filter((f) => f.status === 'Built').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Feature Claims Matrix (F1–F10)
          </h1>
          <p className="text-sm text-slate-600">
            Every feature claim is directly testable logged-out in under 20 seconds. Zero login walls, zero dead links.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="emerald">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {builtCount}/{FEATURE_CLAIMS.length} Built
            </Badge>
            <SyntheticDemoBadge />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[760px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <th className="py-3 px-4 font-semibold">Feature</th>
              <th className="py-3 px-3 font-semibold">Where</th>
              <th className="py-3 px-3 font-semibold">Do</th>
              <th className="py-3 px-3 font-semibold">See</th>
              <th className="py-3 px-3 font-semibold text-center">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {FEATURE_CLAIMS.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50/70">
                <td className="py-3.5 px-4">
                  <span className="font-mono text-xs font-bold text-[#059669] mr-1.5">{f.id}.</span>
                  <span className="font-semibold text-[#0F172A]">{f.title}</span>
                </td>
                <td className="py-3.5 px-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                  {f.where}
                </td>
                <td className="py-3.5 px-3 text-slate-700 max-w-xs">{f.doAction}</td>
                <td className="py-3.5 px-3 text-slate-600 max-w-xs">{f.seeOutcome}</td>
                <td className="py-3.5 px-3 text-center">
                  <Badge tone={f.status === 'Built' ? 'emerald' : 'red'}>{f.status}</Badge>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <Link
                    to={f.where}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                  >
                    Run / Open {f.id}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
