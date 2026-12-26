import { useState } from 'react';
import { Check, Copy, Megaphone, Target, Users } from 'lucide-react';
import { Badge } from './Badge';

const LAUNCH_POST_TEXT = `Bangladeshi freelancers billing US/EU clients lose 5%+ every month to hidden FX spreads, wire fees, and unpriced scope creep — plus 10+ hours of tax chaos when AD Bank PRCs go missing.

We built RemitDesk AI (Challenge C) so freelancers and 2–5 person studios can:
• Turn messy WhatsApp/Slack/email threads into locked milestone SOWs (Banglish-aware fallback, null alerts)
• Block silent scope creep with priced Change Orders
• Calculate exact integer-unit Net BDT after Payoneer, Wise & SWIFT FX spreads
• Gate overdue late-fee notices behind explicit human approval + audit trail
• Track missing PRCs and deductible expenses with Sixth Schedule proof rules

Try the free public Net-BDT & SOW calculator (zero login, Synthetic Demo Data):
https://remitdesk-ai-2026.vercel.app

#BangladeshTech #Freelancing #FinTech #Remittance #ITExports`;

export function LaunchKitCard() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(LAUNCH_POST_TEXT);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Megaphone className="w-5 h-5 text-[#059669]" />
          <h2 className="text-xl font-bold text-[#0F172A]">Launch &amp; Marketing Kit</h2>
        </div>
        <Badge tone="slate">Plan Only — Zero Fake Testimonials</Badge>
      </div>

      <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#059669] mb-1">
          Positioning Statement
        </p>
        <p className="text-sm font-medium text-[#0F172A]">
          Turn messy client chats into locked milestones, expose hidden FX fee leakage to the exact paisa, and stay PRC-ready for tax season.
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-[#0F172A]">
            Copyable LinkedIn / Facebook Developer-Community Launch Post
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-[#0F172A] hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Launch Post
              </>
            )}
          </button>
        </div>
        <pre className="whitespace-pre-wrap text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-800 leading-relaxed font-sans">
          {LAUNCH_POST_TEXT}
        </pre>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-[#059669]" />
            <h3 className="text-sm font-semibold text-[#0F172A]">3-Channel Distribution Plan</h3>
          </div>
          <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
            <li>
              <strong>Viral FX Comparator:</strong> Free Net BDT &amp; FX Spread Calculator shared in Bangladeshi developer, Upwork, and Payoneer Facebook/Discord communities.
            </li>
            <li>
              <strong>CA Firm Co-Branding:</strong> Co-branded AD Bank PRC checklists with Dhaka and Chattogram freelance Chartered Accountant firms.
            </li>
            <li>
              <strong>Open-Source Templates:</strong> Public GitHub &amp; LinkedIn SOW and Change-Order templates linking directly back to the zero-login workspace.
            </li>
          </ol>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-[#059669]" />
            <h3 className="text-sm font-semibold text-[#0F172A]">First-100-Customers Plan</h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700">
            <li>
              <strong>Weeks 1–2:</strong> Recruit 20 Dhaka pilot freelancers free for 30 days (Dhanmondi, Mirpur, Banani, Uttara).
            </li>
            <li>
              <strong>Weeks 3–4:</strong> Convert pilots and host 3 live community webinars (target: 40 paid Solo Pro subscribers).
            </li>
            <li>
              <strong>Weeks 5–8:</strong> Onboard 5 boutique agencies and 2 CA partner cohorts (40 seats) to reach 100 paying customers.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
